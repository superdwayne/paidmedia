import { extractBrandElementsWithGPT } from './openai';
import { extractBrandElementsWithGemini } from './gemini';
import { extractBrandElementsWithClaude } from './anthropic';
import { ExtractedBrandElements } from '../types';

export type ExtractionProvider = 'gpt-5' | 'gemini-pro' | 'claude';

export async function extractBrandElements(
  provider: ExtractionProvider,
  imageBase64: string,
  textContent?: string
): Promise<ExtractedBrandElements> {
  let result;

  switch (provider) {
    case 'gpt-5':
      result = await extractBrandElementsWithGPT(imageBase64, textContent);
      break;
    case 'gemini-pro':
      result = await extractBrandElementsWithGemini(imageBase64, textContent);
      break;
    case 'claude':
      result = await extractBrandElementsWithClaude(imageBase64, textContent);
      break;
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }

  return {
    colors: result.colors.map((c) => ({
      name: c.name,
      hex_value: c.hex_value,
      type: c.type as 'primary' | 'secondary' | 'accent' | 'background',
    })),
    typography: result.typography.map((t) => ({
      font_family: t.font_family,
      font_weight: t.font_weight,
      type: t.type as 'heading' | 'body' | 'accent',
    })),
    imagery_style: result.imagery_style,
    tone: result.tone,
  };
}

export async function extractTextFromPDF(pdfBuffer: Buffer): Promise<string> {
  // Use unpdf which works well with Next.js server environment
  const { extractText } = await import('unpdf');
  const uint8Array = new Uint8Array(pdfBuffer);
  const result = await extractText(uint8Array);
  // text is an array of strings (one per page), join them
  return Array.isArray(result.text) ? result.text.join('\n') : result.text;
}

export async function convertImageToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return buffer.toString('base64');
}

export async function convertPDFPageToImage(pdfBuffer: Buffer): Promise<string> {
  return pdfBuffer.toString('base64');
}
