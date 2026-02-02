import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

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
        console.log(`[Anthropic] Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms delay. Error: ${lastError.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError || new Error('Max retries exceeded');
}

export async function extractBrandElementsWithClaude(
  imageBase64: string,
  textContent?: string
): Promise<{
  colors: Array<{ name: string; hex_value: string; type: string }>;
  typography: Array<{ font_family: string; font_weight: string; type: string }>;
  imagery_style: string;
  tone: { style: string; key_phrases: string[]; cta_examples: string[] };
}> {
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

  const content: Anthropic.Messages.ContentBlockParam[] = [];

  if (imageBase64) {
    content.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: 'image/png',
        data: imageBase64,
      },
    });
  }

  if (imageBase64) {
    content.push({
      type: 'text',
      text: textContent
        ? `Analyze this brand guidelines document. Additional text content: ${textContent}`
        : 'Analyze this brand guidelines document and extract the brand elements.',
    });
  } else if (textContent) {
    content.push({
      type: 'text',
      text: `Analyze this brand guidelines text and extract the brand elements:\n\n${textContent}`,
    });
  } else {
    throw new Error('No image or text content provided for extraction');
  }

  const response = await retryWithBackoff(async () => {
    return await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      temperature: 0.2, // Low temperature for deterministic brand extraction
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content,
        },
      ],
    });
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No valid JSON in Claude response');
  }

  return JSON.parse(jsonMatch[0]);
}

export async function analyzeBrandGuidelinesWithClaude(
  textContent: string
): Promise<{
  colors: Array<{ name: string; hex_value: string; type: string }>;
  typography: Array<{ font_family: string; font_weight: string; type: string }>;
  imagery_style: string;
  tone: { style: string; key_phrases: string[]; cta_examples: string[] };
}> {
  const response = await retryWithBackoff(async () => {
    return await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      temperature: 0.2, // Low temperature for deterministic brand extraction
      system: `You are a brand identity expert. Analyze the provided brand guidelines text and extract key brand elements. Return a JSON object with the following structure:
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
      messages: [
        {
          role: 'user',
          content: `Analyze this brand guidelines text and extract the brand elements:\n\n${textContent}`,
        },
      ],
    });
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No valid JSON in Claude response');
  }

  return JSON.parse(jsonMatch[0]);
}
