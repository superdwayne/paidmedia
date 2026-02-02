import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy-key-will-fail-validation',
  maxRetries: 3,
  timeout: 60000,
});

interface CopyConstraints {
  maxHeadlineWords: number;
  maxSubheadWords: number;
  maxCharsPerWord: number;
  maxCtaWords: number;
}

interface BannerCopy {
  headline: string;
  subhead: string;
  cta: string;
}

function validateAndFixCopy(
  copy: BannerCopy,
  constraints: CopyConstraints
): { copy: BannerCopy; wasFixed: boolean; issues: string[] } {
  const issues: string[] = [];
  let wasFixed = false;
  const fixedCopy = { ...copy };

  // Validate and fix headline
  const headlineWords = fixedCopy.headline.split(' ');
  if (headlineWords.length > constraints.maxHeadlineWords) {
    fixedCopy.headline = headlineWords.slice(0, constraints.maxHeadlineWords).join(' ');
    issues.push(`Headline truncated from ${headlineWords.length} to ${constraints.maxHeadlineWords} words`);
    wasFixed = true;
  }
  
  // Check for words that are too long
  const longHeadlineWords = headlineWords.filter(w => w.length > constraints.maxCharsPerWord);
  if (longHeadlineWords.length > 0) {
    issues.push(`Headline contains words exceeding ${constraints.maxCharsPerWord} chars: ${longHeadlineWords.join(', ')}`);
    // Replace long words with shorter alternatives
    fixedCopy.headline = headlineWords
      .map(w => w.length > constraints.maxCharsPerWord ? w.slice(0, constraints.maxCharsPerWord) : w)
      .slice(0, constraints.maxHeadlineWords)
      .join(' ');
    wasFixed = true;
  }

  // Validate and fix subhead
  if (constraints.maxSubheadWords > 0 && fixedCopy.subhead) {
    const subheadWords = fixedCopy.subhead.split(' ');
    if (subheadWords.length > constraints.maxSubheadWords) {
      fixedCopy.subhead = subheadWords.slice(0, constraints.maxSubheadWords).join(' ');
      issues.push(`Subhead truncated from ${subheadWords.length} to ${constraints.maxSubheadWords} words`);
      wasFixed = true;
    }
    
    const longSubheadWords = subheadWords.filter(w => w.length > constraints.maxCharsPerWord);
    if (longSubheadWords.length > 0) {
      issues.push(`Subhead contains words exceeding ${constraints.maxCharsPerWord} chars: ${longSubheadWords.join(', ')}`);
      fixedCopy.subhead = subheadWords
        .map(w => w.length > constraints.maxCharsPerWord ? w.slice(0, constraints.maxCharsPerWord) : w)
        .slice(0, constraints.maxSubheadWords)
        .join(' ');
      wasFixed = true;
    }
  } else if (constraints.maxSubheadWords === 0) {
    fixedCopy.subhead = '';
  }

  // Validate and fix CTA
  const ctaWords = fixedCopy.cta.split(' ');
  if (ctaWords.length > constraints.maxCtaWords) {
    fixedCopy.cta = ctaWords.slice(0, constraints.maxCtaWords).join(' ');
    issues.push(`CTA truncated from ${ctaWords.length} to ${constraints.maxCtaWords} words`);
    wasFixed = true;
  }

  return { copy: fixedCopy, wasFixed, issues };
}

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`[OpenAI] Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms delay. Error: ${lastError.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError || new Error('Max retries exceeded');
}


function getOpenAISizeForBanner(width: number, height: number): '1024x1024' | '1024x1792' | '1792x1024' {
  const ratio = width / height;
  
  // DALL-E-3 supports: 1024x1024 (square), 1792x1024 (landscape), 1024x1792 (portrait)
  if (ratio > 1.2) return '1792x1024';     // Wide/landscape
  if (ratio < 0.83) return '1024x1792';    // Tall/portrait  
  return '1024x1024';                       // Square-ish
}

export async function generateBannerWithGPT(
  prompt: string,
  size: { width: number; height: number },
  logoUrl?: string
): Promise<string> {
  const aspectRatio = size.width / size.height;
  const aspectDescription = aspectRatio > 1.5 ? 'wide horizontal' 
    : aspectRatio < 0.67 ? 'tall vertical/portrait' 
    : aspectRatio > 1.1 ? 'landscape' 
    : aspectRatio < 0.9 ? 'portrait'
    : 'square';
  
  // Enhance prompt with logo reference if provided
  let enhancedPrompt = prompt;
  if (logoUrl) {
    enhancedPrompt += `\n\nIMPORTANT: The brand has a specific logo design. Incorporate visual elements and design style that would complement this logo. Use design elements, colors, and style that would work harmoniously with the brand's logo aesthetic.`;
  }
  
  // Add style anchors and negative prompts for better quality
  const styleAnchors = `

STYLE REQUIREMENTS:
- Professional advertising photography quality
- Clean, modern design aesthetic  
- High production value
- Crisp, sharp text rendering
- Balanced composition with clear visual hierarchy

AVOID:
- Blurry or distorted text
- Cluttered or busy compositions
- Stock photo clichés
- Watermarks or artifacts
- Low contrast text that's hard to read
- Elements cut off at edges
- Generic or template-looking designs`;

  try {
    const response = await retryWithBackoff(async () => {
      return await openai.images.generate({
        model: 'dall-e-3',
        prompt: `${enhancedPrompt}\n\nCRITICAL: This is a ${aspectDescription} banner with exact aspect ratio ${size.width}:${size.height}. The image MUST fill the entire ${aspectDescription} canvas with NO empty borders or margins. Design the layout to work perfectly in this ${aspectDescription} format.${styleAnchors}`,
        n: 1,
        size: getOpenAISizeForBanner(size.width, size.height),
        quality: 'hd',
        style: 'vivid',
      });
    });

    if (!response.data || response.data.length === 0) {
      throw new Error('No image generated by OpenAI');
    }
    
    const imageData = response.data[0];
    if (imageData?.b64_json) {
      return `data:image/png;base64,${imageData.b64_json}`;
    }
    if (imageData?.url) {
      // Fetch the image and convert to base64 to avoid CORS issues
      console.log('[OpenAI] Fetching image from URL:', imageData.url);
      const imageResponse = await fetch(imageData.url);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch image from URL: ${imageResponse.status}`);
      }
      const arrayBuffer = await imageResponse.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      console.log('[OpenAI] Image converted to base64, length:', base64.length);
      return `data:image/png;base64,${base64}`;
    }
    
    throw new Error('No image data in OpenAI response');
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      const statusCode = error.status;
      const errorMessage = error.message;
      
      if (statusCode === 401) {
        throw new Error('OpenAI API authentication failed. Please check your API key.');
      } else if (statusCode === 429) {
        throw new Error('OpenAI rate limit exceeded. Please try again later.');
      } else if (statusCode === 500 || statusCode === 503) {
        throw new Error('OpenAI service is temporarily unavailable. Please try again.');
      } else {
        throw new Error(`OpenAI API error (${statusCode}): ${errorMessage}`);
      }
    }
    throw error;
  }
}

function getLayoutInstructions(adSize: { name: string; width: number; height: number }): string {
  const aspectRatio = adSize.width / adSize.height;
  const sizeKey = `${adSize.width}x${adSize.height}`;
  
  // Leaderboard (728x90) - extremely wide
  if (sizeKey === '728x90' || aspectRatio > 5) {
    return `
LAYOUT FOR WIDE HORIZONTAL BANNER:
- CRITICAL: This is an extremely wide, short banner. Text must be SHORT and fit in a SINGLE LINE.
- Arrange elements HORIZONTALLY from left to right: Logo | Headline | CTA Button
- Headline: Maximum 4-5 words, large bold text, vertically centered
- NO subheadline - there is no vertical space for it
- CTA: Compact button on the right side
- Logo: Small, on the left edge
- Background: Simple gradient or subtle pattern, no complex imagery
- All text must be clearly readable at small sizes`;
  }
  
  // Wide Skyscraper (160x600) - extremely tall and narrow
  if (sizeKey === '160x600' || aspectRatio < 0.35) {
    return `
LAYOUT FOR EXTREMELY NARROW VERTICAL BANNER (only ${adSize.width}px wide):
- CRITICAL: Banner is only ${adSize.width} pixels wide. Each word must fit on ONE LINE.
- Use ONLY short words (max 5-6 characters each): "Feel", "Love", "Save", "Free", "New", "Joy", "Now"
- NEVER use long words like "Connect", "Experience", "Discover", "Transform" - they will be cut off!
- Stack ONE word per line vertically
- Arrange VERTICALLY: Logo (top) → Headline words (stacked) → Subhead (stacked) → CTA (bottom)
- Headline: 3-4 SHORT words, each on its own line
- Subheadline: 4-6 SHORT words, stacked
- CTA: Compact button, short text like "Go" or "Try"
- Use generous vertical spacing
- Simple background, no busy imagery`;
  }
  
  // Mobile Banner (320x50) - small and wide
  if (sizeKey === '320x50' || (aspectRatio > 4 && adSize.height <= 100)) {
    return `
LAYOUT FOR MOBILE BANNER:
- CRITICAL: Very small banner. Minimal text only.
- Headline: Maximum 3-4 words, single line
- NO subheadline
- CTA: Small button or text link on right
- Logo: Tiny, on left
- Simple, clean background`;
  }
  
  // Half Page (300x600) - tall rectangle
  if (sizeKey === '300x600' || (aspectRatio < 0.6 && aspectRatio >= 0.35)) {
    return `
LAYOUT FOR TALL RECTANGLE:
- Vertical storytelling layout with clear sections
- Top: Logo area
- Upper-middle: Headline (can be 2-3 lines)
- Middle: Subheadline and supporting imagery
- Bottom: CTA button with padding
- Good space for imagery in background`;
  }
  
  // Medium/Large Rectangle (300x250, 336x280) - standard
  if (aspectRatio >= 0.8 && aspectRatio <= 1.4) {
    return `
LAYOUT FOR RECTANGLE BANNER:
- Balanced layout with centered content
- Headline: Prominent, centered, 1-2 lines
- Subheadline: Below headline, smaller text
- CTA: Centered button at bottom
- Logo: Corner placement (top-left or bottom-right)
- Background imagery can be more prominent`;
  }
  
  // Billboard (970x250) - wide but not extreme
  if (sizeKey === '970x250' || (aspectRatio > 2.5 && aspectRatio <= 5)) {
    return `
LAYOUT FOR BILLBOARD:
- Horizontal layout with room for imagery
- Left side: Imagery or visual element
- Center: Headline (1-2 lines) and subheadline
- Right side: CTA button
- Logo: Top-left corner
- More space for creative visuals`;
  }
  
  // Social/Square formats
  if (aspectRatio >= 0.9 && aspectRatio <= 1.1) {
    return `
LAYOUT FOR SQUARE FORMAT:
- Centered, balanced composition
- Headline: Bold, centered, 1-2 lines
- Subheadline: Centered below
- CTA: Centered button
- Logo: Top center or corner
- Strong visual background`;
  }
  
  // Default for other sizes
  return `
LAYOUT GUIDELINES:
- Adapt text length to fit the ${adSize.width}x${adSize.height} dimensions
- Ensure all text is readable and not cut off
- Maintain clear visual hierarchy
- Leave appropriate margins around all elements`;
}

export async function extractBrandElementsWithGPT(
  imageBase64: string,
  textContent?: string
): Promise<{
  colors: Array<{ name: string; hex_value: string; type: string }>;
  typography: Array<{ font_family: string; font_weight: string; type: string }>;
  imagery_style: string;
  tone: { style: string; key_phrases: string[]; cta_examples: string[] };
}> {
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    {
      role: 'system',
      content: `You are a brand identity expert. Analyze the provided brand guidelines and extract key brand elements. Return a JSON object with the following structure:
{
  "colors": [{ "name": "Color Name", "hex_value": "#XXXXXX", "type": "primary|secondary|accent|background" }],
  "typography": [{ "font_family": "Font Name", "font_weight": "400|500|600|700", "type": "heading|body|accent" }],
  "imagery_style": "Description of photography/illustration style, mood, and visual direction",
  "tone": {
    "style": "Description of brand voice (e.g., professional, friendly, bold)",
    "key_phrases": ["phrase1", "phrase2"],
    "cta_examples": ["Shop Now", "Learn More"]
  }
}
Only return valid JSON, no markdown or explanations.`,
    },
  ];

  if (imageBase64) {
    messages.push({
      role: 'user',
      content: [
        {
          type: 'image_url',
          image_url: {
            url: `data:image/png;base64,${imageBase64}`,
          },
        },
        {
          type: 'text',
          text: textContent
            ? `Analyze this brand guidelines document. Additional text content: ${textContent}`
            : 'Analyze this brand guidelines document and extract the brand elements.',
        },
      ],
    });
  } else if (textContent) {
    messages.push({
      role: 'user',
      content: `Analyze this brand guidelines text and extract the brand elements:\n\n${textContent}`,
    });
  }

  try {
    const response = await retryWithBackoff(async () => {
      return await openai.chat.completions.create({
        model: 'gpt-4o',
        messages,
        max_completion_tokens: 2000,
        temperature: 0.2, // Low temperature for deterministic brand extraction
        response_format: { type: 'json_object' },
      });
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from GPT-4o');
    }

    return JSON.parse(content);
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      throw new Error(`OpenAI API error: ${error.message}`);
    }
    throw error;
  }
}

function getBrandPersonalityDescription(style: string): string {
  const styleDescriptions: Record<string, string> = {
    'professional': `
- Tone: Confident, authoritative, trustworthy
- Language: Clear, precise, no fluff
- Feel: Polished, credible, expert
- Avoid: Slang, overly casual language, hype`,
    'playful': `
- Tone: Fun, energetic, lighthearted
- Language: Witty, clever, conversational
- Feel: Approachable, joyful, memorable
- Use: Puns, wordplay, exclamation points`,
    'bold': `
- Tone: Confident, daring, unapologetic
- Language: Strong verbs, short punchy sentences
- Feel: Powerful, impactful, attention-grabbing
- Use: Commands, challenges, provocative statements`,
    'sophisticated': `
- Tone: Elegant, refined, understated
- Language: Elevated vocabulary, graceful phrasing
- Feel: Luxurious, exclusive, aspirational
- Avoid: Common phrases, aggressive selling`,
    'friendly': `
- Tone: Warm, welcoming, conversational
- Language: Simple, relatable, inclusive
- Feel: Like talking to a trusted friend
- Use: "You", questions, empathetic statements`,
    'innovative': `
- Tone: Forward-thinking, cutting-edge, visionary
- Language: Tech-savvy, modern, dynamic
- Feel: Exciting, revolutionary, smart
- Use: Future-focused language, breakthrough terminology`,
    'authentic': `
- Tone: Genuine, honest, transparent
- Language: Real, unpolished, human
- Feel: Trustworthy, relatable, down-to-earth
- Avoid: Marketing jargon, exaggeration`,
    'inspiring': `
- Tone: Motivational, uplifting, empowering
- Language: Aspirational, emotional, purposeful
- Feel: Moving, meaningful, transformative
- Use: Vision statements, possibility language`,
    'minimalist': `
- Tone: Clean, direct, essential
- Language: Fewer words, maximum impact
- Feel: Modern, uncluttered, focused
- Use: Short sentences, white space, simplicity`,
    'luxurious': `
- Tone: Premium, exclusive, refined
- Language: Sensory words, quality descriptors
- Feel: Aspirational, indulgent, special
- Use: Words like "exquisite", "crafted", "bespoke"`,
  };

  const lowerStyle = style.toLowerCase();
  
  // Check for exact match first
  if (styleDescriptions[lowerStyle]) {
    return styleDescriptions[lowerStyle];
  }
  
  // Check for partial matches
  for (const [key, description] of Object.entries(styleDescriptions)) {
    if (lowerStyle.includes(key) || key.includes(lowerStyle)) {
      return description;
    }
  }
  
  // Default fallback with the provided style
  return `
- Tone: ${style}
- Language: Match the "${style}" personality in every word
- Feel: Authentic to the brand's unique voice
- Every word should sound like the brand speaking`;
}

export async function generateBannerCopy(
  brandConfig: {
    colors: Array<{ name: string; hex_value: string; type: string }>;
    typography: Array<{ font_family: string; type: string }>;
    tone: { style: string; key_phrases: string[]; cta_examples: string[] } | null;
    imagery_style?: string;
  },
  adSize: { name: string; width: number; height: number },
  campaignContext?: string
): Promise<{ headline: string; subhead: string; cta: string }> {
  const toneDescription = brandConfig.tone
    ? `Brand voice: ${brandConfig.tone.style}. Key phrases to incorporate: ${brandConfig.tone.key_phrases.join(', ')}`
    : 'Professional and engaging';

  const ctaExamples = brandConfig.tone?.cta_examples?.length 
    ? brandConfig.tone.cta_examples.join(', ')
    : 'Learn More, Shop Now, Get Started';

  const aspectRatio = adSize.width / adSize.height;
  let maxHeadlineWords = 8;
  let maxSubheadWords = 12;
  let maxCharsPerWord = 15;
  let isNarrowFormat = false;
  
  // Extremely wide banners (leaderboard, mobile banner)
  if (aspectRatio > 5 || adSize.height <= 90) {
    maxHeadlineWords = 5;
    maxSubheadWords = 0;
  } 
  // Extremely narrow/tall banners (skyscraper 160x600)
  else if (aspectRatio < 0.35) {
    maxHeadlineWords = 4;
    maxSubheadWords = 6;
    maxCharsPerWord = 5; // CRITICAL: Very short words only!
    isNarrowFormat = true;
  }
  // Tall but not extreme (half page 300x600)
  else if (aspectRatio < 0.6) {
    maxHeadlineWords = 5;
    maxSubheadWords = 8;
    maxCharsPerWord = 8;
  }
  // Very small banners
  else if (adSize.height <= 50) {
    maxHeadlineWords = 4;
    maxSubheadWords = 0;
  }

  const narrowFormatInstructions = isNarrowFormat ? `
CRITICAL FOR NARROW FORMAT:
- This is an extremely narrow banner (only ${adSize.width}px wide)
- Each word must be MAX ${maxCharsPerWord} characters (e.g., "Save", "Feel", "Joy", "Now")
- Use simple, short words that fit on one line
- Stack words vertically, one word per line
- Examples of good short words: "Feel", "Love", "Save", "Free", "New", "Best", "Joy", "Now"
- AVOID long words like "Experience", "Discover", "Transform", "Connection"` : '';

  // Build rich brand voice context
  const brandStyle = brandConfig.tone?.style || 'professional';
  const keyPhrases = brandConfig.tone?.key_phrases || [];
  const ctaStyles = brandConfig.tone?.cta_examples || [];
  
  const brandPersonality = getBrandPersonalityDescription(brandStyle);
  
  try {
    console.log('[OpenAI] Calling GPT-4o for copy generation...');
    const response = await retryWithBackoff(async () => {
      return await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an elite advertising copywriter who PERFECTLY captures brand voice and personality. You write copy that sounds EXACTLY like the brand would speak - not generic marketing speak. Every word must drip with the brand's unique personality and tone. Return ONLY valid JSON.`,
          },
          {
            role: 'user',
            content: `Generate advertising copy for a ${adSize.name} banner (${adSize.width}x${adSize.height}px).

🎭 BRAND VOICE & PERSONALITY (CRITICAL - COPY MUST EMBODY THIS):
Style: "${brandStyle}"
${brandPersonality}

${keyPhrases.length > 0 ? `📝 BRAND KEY PHRASES (Use these exact phrases or variations):
${keyPhrases.map(p => `• "${p}"`).join('\n')}
- These phrases represent how the brand speaks
- Incorporate them naturally into the copy
- Match the rhythm and energy of these phrases` : ''}

${ctaStyles.length > 0 ? `🔘 BRAND CTA STYLE (Match this energy):
${ctaStyles.map(c => `• "${c}"`).join('\n')}
- CTAs should feel like these examples
- Match the action-orientation and tone` : ''}

${campaignContext ? `📢 CAMPAIGN CONTEXT:\n${campaignContext}` : ''}
${narrowFormatInstructions}

⚠️ CRITICAL TONE REQUIREMENTS:
- Copy MUST sound like the brand, not generic marketing
- Use language patterns that match the brand's personality
- The headline should immediately evoke the brand's feel
- Every word choice should reflect the brand voice
- If the brand is playful, be playful. If bold, be bold. If sophisticated, be sophisticated.

📏 FORMAT CONSTRAINTS:
- Headline: Maximum ${maxHeadlineWords} words, each word MAX ${maxCharsPerWord} characters
${maxSubheadWords > 0 ? `- Subheadline: Maximum ${maxSubheadWords} words, each word MAX ${maxCharsPerWord} characters` : '- NO subheadline (format too small)'}
- CTA: 2-3 words, action-oriented, matching brand CTA style

Return JSON:
{
  "headline": "Your headline here",
  "subhead": "${maxSubheadWords > 0 ? 'Your subheadline here' : ''}",
  "cta": "CTA text"
}`,
          },
        ],
        max_completion_tokens: 200,
        temperature: 0.7, // Slightly creative for copy generation
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'banner_copy',
            strict: true,
            schema: {
              type: 'object',
              properties: {
                headline: { type: 'string' },
                subhead: { type: 'string' },
                cta: { type: 'string' }
              },
              required: ['headline', 'subhead', 'cta'],
              additionalProperties: false
            }
          }
        },
      });
    });

    console.log('[OpenAI] Response received:', JSON.stringify({
      id: response.id,
      model: response.model,
      choices: response.choices?.length,
      hasContent: !!response.choices?.[0]?.message?.content,
      finishReason: response.choices?.[0]?.finish_reason
    }));

    const content = response.choices[0]?.message?.content;
    if (!content) {
      console.error('[OpenAI] Empty response from GPT-4o. Full response:', JSON.stringify(response, null, 2));
      throw new Error('No response from GPT-4o for copy generation');
    }

    console.log('[OpenAI] Copy generated successfully');
    const rawCopy = JSON.parse(content) as BannerCopy;
    
    // Validate and fix copy to prevent overflow
    const constraints: CopyConstraints = {
      maxHeadlineWords,
      maxSubheadWords,
      maxCharsPerWord,
      maxCtaWords: 3,
    };
    
    const { copy: validatedCopy, wasFixed, issues } = validateAndFixCopy(rawCopy, constraints);
    
    if (wasFixed) {
      console.log('[OpenAI] Copy validation fixed issues:', issues);
    }
    
    return validatedCopy;
  } catch (error) {
    console.error('[OpenAI] Copy generation error:', error);
    if (error instanceof OpenAI.APIError) {
      throw new Error(`OpenAI API error during copy generation: ${error.message}`);
    }
    throw error;
  }
}

export interface BrandAlignmentScore {
  overallScore: number; // 0-100
  colorCompliance: number; // 0-100
  typographyCompliance: number; // 0-100
  toneAlignment: number; // 0-100
  layoutQuality: number; // 0-100
  feedback: string[];
  suggestions: string[];
}

export async function scoreBrandAlignment(
  imageBase64: string,
  brandConfig: {
    colors: Array<{ name: string; hex_value: string; type: string }>;
    typography: Array<{ font_family: string; type: string }>;
    tone: { style: string; key_phrases: string[]; cta_examples: string[] } | null;
    imagery_style?: string;
  }
): Promise<BrandAlignmentScore> {
  const colorPalette = brandConfig.colors
    .map((c) => `${c.name}: ${c.hex_value} (${c.type})`)
    .join(', ');

  const fonts = brandConfig.typography
    .map((t) => `${t.type}: ${t.font_family}`)
    .join(', ');

  const toneDescription = brandConfig.tone
    ? `Brand voice: ${brandConfig.tone.style}. Key phrases: ${brandConfig.tone.key_phrases.join(', ')}`
    : 'Professional and engaging';

  try {
    const response = await retryWithBackoff(async () => {
      return await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a brand compliance expert who evaluates advertising banners against brand guidelines. Analyze the provided banner image and score its alignment with the brand specifications. Be critical but fair. Return ONLY valid JSON.`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/png;base64,${imageBase64}`,
                },
              },
              {
                type: 'text',
                text: `Evaluate this banner against these brand guidelines:

🎨 COLOR PALETTE:
${colorPalette}

✍️ TYPOGRAPHY:
${fonts}

🎭 BRAND TONE:
${toneDescription}

${brandConfig.imagery_style ? `📸 IMAGERY STYLE:\n${brandConfig.imagery_style}` : ''}

Score each category from 0-100:
1. colorCompliance: How well does the banner use the specified brand colors?
2. typographyCompliance: Does the typography style match the brand fonts?
3. toneAlignment: Does the visual feel match the brand's tone/personality?
4. layoutQuality: Is the layout professional, readable, and well-composed?

Return JSON:
{
  "overallScore": <weighted average>,
  "colorCompliance": <0-100>,
  "typographyCompliance": <0-100>,
  "toneAlignment": <0-100>,
  "layoutQuality": <0-100>,
  "feedback": ["specific observation 1", "specific observation 2"],
  "suggestions": ["improvement suggestion 1", "improvement suggestion 2"]
}`,
              },
            ],
          },
        ],
        max_completion_tokens: 500,
        temperature: 0.3, // Low temperature for consistent scoring
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'brand_alignment_score',
            strict: true,
            schema: {
              type: 'object',
              properties: {
                overallScore: { type: 'number' },
                colorCompliance: { type: 'number' },
                typographyCompliance: { type: 'number' },
                toneAlignment: { type: 'number' },
                layoutQuality: { type: 'number' },
                feedback: { type: 'array', items: { type: 'string' } },
                suggestions: { type: 'array', items: { type: 'string' } }
              },
              required: ['overallScore', 'colorCompliance', 'typographyCompliance', 'toneAlignment', 'layoutQuality', 'feedback', 'suggestions'],
              additionalProperties: false
            }
          }
        },
      });
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from GPT-4o for brand scoring');
    }

    console.log('[OpenAI] Brand alignment score generated');
    return JSON.parse(content) as BrandAlignmentScore;
  } catch (error) {
    console.error('[OpenAI] Brand scoring error:', error);
    // Return a default score if scoring fails
    return {
      overallScore: 0,
      colorCompliance: 0,
      typographyCompliance: 0,
      toneAlignment: 0,
      layoutQuality: 0,
      feedback: ['Unable to score banner - scoring service unavailable'],
      suggestions: ['Please try regenerating the banner'],
    };
  }
}

export async function generateBannerPrompt(
  brandConfig: {
    colors: Array<{ name: string; hex_value: string; type: string }>;
    typography: Array<{ font_family: string; type: string }>;
    tone: { style: string; key_phrases: string[]; cta_examples: string[] } | null;
    imagery_style?: string;
  },
  adSize: { name: string; width: number; height: number },
  headline?: string,
  subhead?: string
): Promise<string> {
  const colorPalette = brandConfig.colors
    .map((c) => `${c.name}: ${c.hex_value}`)
    .join(', ');

  const fonts = brandConfig.typography
    .map((t) => `${t.type}: ${t.font_family}`)
    .join(', ');

  const brandStyle = brandConfig.tone?.style || 'professional';
  const brandPersonality = getBrandPersonalityDescription(brandStyle);
  const keyPhrases = brandConfig.tone?.key_phrases || [];
  
  const toneDescription = brandConfig.tone
    ? `Brand voice: ${brandConfig.tone.style}. Key phrases: ${brandConfig.tone.key_phrases.join(', ')}`
    : 'Professional and engaging';

  const ctaExample = brandConfig.tone?.cta_examples[0] || 'Learn More';
  
  const layoutInstructions = getLayoutInstructions(adSize);
  
  // Truncate headline/subhead based on size constraints
  const aspectRatio = adSize.width / adSize.height;
  let maxHeadlineWords = 8;
  let includeSubhead = true;
  
  if (aspectRatio > 5 || adSize.height <= 90) {
    maxHeadlineWords = 5;
    includeSubhead = false;
  } else if (aspectRatio < 0.35) {
    maxHeadlineWords = 6;
  } else if (adSize.height <= 50) {
    maxHeadlineWords = 4;
    includeSubhead = false;
  }
  
  const truncatedHeadline = headline 
    ? headline.split(' ').slice(0, maxHeadlineWords).join(' ')
    : 'Compelling headline';

  // Extract primary colors for emphasis
  const primaryColor = brandConfig.colors.find(c => c.type === 'primary')?.hex_value || brandConfig.colors[0]?.hex_value;
  const secondaryColor = brandConfig.colors.find(c => c.type === 'secondary')?.hex_value;
  const accentColor = brandConfig.colors.find(c => c.type === 'accent')?.hex_value;

  const prompt = `Create a ${adSize.name} advertising banner (${adSize.width}x${adSize.height}px) with STRICT ADHERENCE to these brand specifications:

🎨 MANDATORY COLOR PALETTE (USE THESE EXACT COLORS):
${colorPalette}
${primaryColor ? `- PRIMARY COLOR (${primaryColor}) MUST be the dominant color in the design` : ''}
${secondaryColor ? `- SECONDARY COLOR (${secondaryColor}) must be used for supporting elements` : ''}
${accentColor ? `- ACCENT COLOR (${accentColor}) must be used for CTAs and highlights` : ''}
- DO NOT use colors outside this palette
- Ensure colors match the brand's visual identity exactly

✍️ TYPOGRAPHY REQUIREMENTS (STRICT):
${fonts}
- Typography style MUST reflect these font families in the visual design
- Text hierarchy must be clear and follow brand guidelines
- Font weights and styles should match the brand's typography system

🎭 BRAND PERSONALITY & FEEL (CRITICAL - THIS DEFINES THE VISUAL MOOD):
Brand Style: "${brandStyle}"
${brandPersonality}

${keyPhrases.length > 0 ? `Key Brand Phrases (design should evoke these):
${keyPhrases.map(p => `• "${p}"`).join('\n')}` : ''}

- The ENTIRE visual design MUST embody this personality
- Every design choice (composition, imagery, mood) should reflect the brand feel
- The banner should FEEL like the brand at first glance
- Visual energy and mood must match the brand voice exactly

🗣️ BRAND VOICE IN VISUALS:
${toneDescription}
- Design elements should visually communicate this tone
- Imagery style, composition, and visual weight must align with brand voice
${brandConfig.imagery_style ? `\n📸 IMAGERY STYLE (CRITICAL):\n${brandConfig.imagery_style}\n- Visual style MUST strictly follow this imagery guideline\n- Photography/illustration style must match brand aesthetic` : ''}

${layoutInstructions}

📝 CONTENT (EXACT TEXT):
- Headline: "${truncatedHeadline}"${includeSubhead ? `\n- Subheadline: "${subhead || 'Supporting message'}"` : ''}
- CTA Button: "${ctaExample}"

⚠️ CRITICAL BRAND COMPLIANCE REQUIREMENTS:
- ONLY use colors from the specified brand palette - no exceptions
- Visual style MUST align with the brand's imagery guidelines
- Design must feel cohesive with the brand identity
- ALL TEXT MUST FIT WITHIN THE BANNER - no text should be cut off or overflow
- Text must be clearly readable at the banner's actual size
- Maintain proper margins (at least 10px from edges)
- High contrast between text and background for readability
- Professional advertising layout that represents the brand accurately

This banner must look like it was created by the brand's official design team following their exact brand guidelines.`;

  return prompt;
}
