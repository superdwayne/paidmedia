import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleGenAI } from '@google/genai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || 'dummy-key-will-fail-validation');
const genAINew = new GoogleGenAI({ apiKey: process.env.GOOGLE_GEMINI_API_KEY || 'dummy-key-will-fail-validation' });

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
        console.log(`[Gemini] Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms delay. Error: ${lastError.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError || new Error('Max retries exceeded');
}

export async function extractBrandElementsWithGemini(
  imageBase64: string,
  textContent?: string
): Promise<{
  colors: Array<{ name: string; hex_value: string; type: string }>;
  typography: Array<{ font_family: string; font_weight: string; type: string }>;
  imagery_style: string;
  tone: { style: string; key_phrases: string[]; cta_examples: string[] };
}> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.2, // Low temperature for deterministic brand extraction
    }
  });

  const systemPrompt = `You are a brand identity expert. Analyze the provided brand guidelines and extract key brand elements. Return a JSON object with the following structure:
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
Only return valid JSON, no markdown or explanations.`;

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: 'image/png',
        data: imageBase64,
      },
    });
  }

  if (imageBase64) {
    parts.push({
      text: textContent
        ? `${systemPrompt}\n\nAnalyze this brand guidelines document. Additional text content: ${textContent}`
        : `${systemPrompt}\n\nAnalyze this brand guidelines document and extract the brand elements.`,
    });
  } else if (textContent) {
    parts.push({
      text: `${systemPrompt}\n\nAnalyze this brand guidelines text and extract the brand elements:\n\n${textContent}`,
    });
  } else {
    throw new Error('No image or text content provided for extraction');
  }

  try {
    const result = await retryWithBackoff(async () => {
      return await model.generateContent(parts);
    });
    
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON in Gemini response');
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Gemini] Brand extraction error:', errorMsg);
    throw new Error(`Gemini brand extraction failed: ${errorMsg}`);
  }
}

function getAspectRatioForSize(width: number, height: number): string {
  const ratio = width / height;
  
  // Map to Gemini's supported aspect ratios: 1:1, 3:4, 4:3, 9:16, 16:9
  if (ratio > 1.5) return '16:9';      // Wide banners (leaderboard, billboard)
  if (ratio < 0.67) return '9:16';     // Tall banners (skyscraper, stories)
  if (ratio >= 0.95 && ratio <= 1.05) return '1:1';  // Square
  if (ratio > 1.05 && ratio <= 1.5) return '4:3';    // Slightly wide
  if (ratio >= 0.67 && ratio < 0.95) return '3:4';   // Slightly tall
  
  return '1:1'; // Default fallback
}

function getBrandPersonalityDescription(style: string): string {
  const styleDescriptions: Record<string, string> = {
    'professional': `
- Tone: Confident, authoritative, trustworthy
- Language: Clear, precise, no fluff
- Feel: Polished, credible, expert`,
    'playful': `
- Tone: Fun, energetic, lighthearted
- Language: Witty, clever, conversational
- Feel: Approachable, joyful, memorable`,
    'bold': `
- Tone: Confident, daring, unapologetic
- Language: Strong verbs, short punchy sentences
- Feel: Powerful, impactful, attention-grabbing`,
    'sophisticated': `
- Tone: Elegant, refined, understated
- Language: Elevated vocabulary, graceful phrasing
- Feel: Luxurious, exclusive, aspirational`,
    'friendly': `
- Tone: Warm, welcoming, conversational
- Language: Simple, relatable, inclusive
- Feel: Like talking to a trusted friend`,
    'innovative': `
- Tone: Forward-thinking, cutting-edge, visionary
- Language: Tech-savvy, modern, dynamic
- Feel: Exciting, revolutionary, smart`,
    'authentic': `
- Tone: Genuine, honest, transparent
- Language: Real, unpolished, human
- Feel: Trustworthy, relatable, down-to-earth`,
    'inspiring': `
- Tone: Motivational, uplifting, empowering
- Language: Aspirational, emotional, purposeful
- Feel: Moving, meaningful, transformative`,
    'minimalist': `
- Tone: Clean, direct, essential
- Language: Fewer words, maximum impact
- Feel: Modern, uncluttered, focused`,
    'luxurious': `
- Tone: Premium, exclusive, refined
- Language: Sensory words, quality descriptors
- Feel: Aspirational, indulgent, special`,
  };

  const lowerStyle = style.toLowerCase();
  if (styleDescriptions[lowerStyle]) return styleDescriptions[lowerStyle];
  for (const [key, description] of Object.entries(styleDescriptions)) {
    if (lowerStyle.includes(key) || key.includes(lowerStyle)) return description;
  }
  return `
- Tone: ${style}
- Feel: Authentic to the brand's unique voice`;
}

export async function generateBannerWithGemini(
  prompt: string,
  size: { width: number; height: number },
  logoUrl?: string
): Promise<string> {
  const aspectRatio = getAspectRatioForSize(size.width, size.height);
  
  // Enhance prompt with logo reference if provided
  let logoInstruction = '';
  if (logoUrl) {
    logoInstruction = `\n\nIMPORTANT: The brand has a specific logo design. Incorporate visual elements and design style that would complement this logo. Use design elements, colors, and style that would work harmoniously with the brand's logo aesthetic.`;
  }
  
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

  const fullPrompt = `Generate an advertising banner image with these specifications:
${prompt}${logoInstruction}

Target dimensions: ${size.width}x${size.height} pixels (aspect ratio: ${aspectRatio}).

IMPORTANT: Generate an actual banner IMAGE, not a description. The image must be a complete, professional advertising banner ready for use. Fill the entire canvas - no empty space or borders.${styleAnchors}`;

  try {
    console.log('[Gemini] Starting image generation...');
    console.log('[Gemini] Model: gemini-2.5-flash-image');
    console.log('[Gemini] Aspect ratio:', aspectRatio);
    console.log('[Gemini] Target size:', `${size.width}x${size.height}`);
    
    const response = await retryWithBackoff(async () => {
      return await genAINew.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: fullPrompt,
        config: {
          temperature: 0.8, // Slightly creative for image generation
          imageConfig: {
            aspectRatio: aspectRatio,
          },
        },
      });
    });

    console.log('[Gemini] Response received');
    console.log('[Gemini] Has candidates:', !!response.candidates);
    console.log('[Gemini] Candidates count:', response.candidates?.length || 0);

    if (response.candidates && response.candidates[0]?.content?.parts) {
      console.log('[Gemini] Parts count:', response.candidates[0].content.parts.length);
      
      for (const part of response.candidates[0].content.parts) {
        console.log('[Gemini] Part type:', part.inlineData ? 'inlineData' : 'text');
        if (part.inlineData?.data) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          const dataLength = part.inlineData.data.length;
          console.log('[Gemini] Image found! MIME type:', mimeType, 'Data length:', dataLength);
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    console.error('[Gemini] No image data found in response');
    console.error('[Gemini] Full response:', JSON.stringify(response, null, 2));
    throw new Error('No image generated in Gemini response');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Gemini] Image generation error:', errorMessage);
    
    if (errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('authentication')) {
      throw new Error('Gemini API authentication failed. Please check your API key.');
    } else if (errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('quota')) {
      throw new Error('Gemini quota exceeded. Please try again later.');
    } else if (errorMessage.includes('UNAVAILABLE') || errorMessage.includes('503')) {
      throw new Error('Gemini service is temporarily unavailable. Please try again.');
    } else {
      throw new Error(`Gemini image generation failed: ${errorMessage}`);
    }
  }
}

function getLayoutInstructionsForGemini(adSize: { name: string; width: number; height: number }): string {
  const aspectRatio = adSize.width / adSize.height;
  const sizeKey = `${adSize.width}x${adSize.height}`;
  
  if (sizeKey === '728x90' || aspectRatio > 5) {
    return `
LAYOUT FOR WIDE HORIZONTAL BANNER:
- CRITICAL: Extremely wide, short banner. Text must be SHORT and fit in a SINGLE LINE.
- Arrange HORIZONTALLY: Logo | Headline | CTA Button
- Headline: Maximum 4-5 words, large bold text, vertically centered
- NO subheadline
- CTA: Compact button on right
- Background: Simple gradient or subtle pattern`;
  }
  
  if (sizeKey === '160x600' || aspectRatio < 0.35) {
    return `
LAYOUT FOR EXTREMELY NARROW VERTICAL BANNER (only ${adSize.width}px wide):
- CRITICAL: Banner is only ${adSize.width} pixels wide. Each word must fit on ONE LINE.
- Use ONLY short words (max 5-6 characters): "Feel", "Love", "Save", "Free", "New", "Joy", "Now"
- NEVER use long words like "Connect", "Experience", "Discover" - they will be cut off!
- Stack ONE word per line vertically
- Arrange VERTICALLY: Logo (top) → Headline words (stacked) → Subhead (stacked) → CTA (bottom)
- Headline: 3-4 SHORT words, each on its own line
- Subheadline: 4-6 SHORT words, stacked
- CTA: Compact button, short text like "Go" or "Try"
- Use generous vertical spacing
- Simple background`;
  }
  
  if (sizeKey === '320x50' || (aspectRatio > 4 && adSize.height <= 100)) {
    return `
LAYOUT FOR MOBILE BANNER:
- CRITICAL: Very small banner. Minimal text only.
- Headline: Maximum 3-4 words, single line
- NO subheadline
- CTA: Small button on right`;
  }
  
  if (sizeKey === '300x600' || (aspectRatio < 0.6 && aspectRatio >= 0.35)) {
    return `
LAYOUT FOR TALL RECTANGLE:
- Vertical storytelling layout
- Top: Logo, Upper-middle: Headline (2-3 lines)
- Middle: Subheadline, Bottom: CTA button`;
  }
  
  return `
LAYOUT GUIDELINES:
- Adapt text length to fit ${adSize.width}x${adSize.height} dimensions
- Ensure all text is readable and not cut off
- Maintain clear visual hierarchy`;
}

export async function generateBannerPromptWithGemini(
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

  const toneDescription = brandConfig.tone
    ? `Brand voice: ${brandConfig.tone.style}. Key phrases: ${brandConfig.tone.key_phrases.join(', ')}`
    : 'Professional and engaging';

  const ctaExample = brandConfig.tone?.cta_examples[0] || 'Learn More';
  
  const layoutInstructions = getLayoutInstructionsForGemini(adSize);
  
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

  // Get brand personality
  const brandStyle = brandConfig.tone?.style || 'professional';
  const brandPersonality = getBrandPersonalityDescription(brandStyle);
  const keyPhrases = brandConfig.tone?.key_phrases || [];

  return `Create a ${adSize.name} advertising banner (${adSize.width}x${adSize.height}px) with STRICT ADHERENCE to these brand specifications:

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
}
