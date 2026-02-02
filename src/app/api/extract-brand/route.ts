import { NextRequest, NextResponse } from 'next/server';
import { extractBrandElements, extractTextFromPDF } from '@/lib/ai/extract';

export async function POST(request: NextRequest) {
  try {
    console.log('[extract-brand] Starting extraction...');
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const provider = (formData.get('provider') as string) || 'gpt-5';

    console.log(`[extract-brand] Received ${files.length} files, provider: ${provider}`);

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    let imageBase64 = '';
    let textContent = '';

    for (const file of files) {
      console.log(`[extract-brand] Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        console.log(`[extract-brand] Extracting text from PDF...`);
        try {
          textContent += await extractTextFromPDF(buffer);
          console.log(`[extract-brand] Extracted ${textContent.length} chars from PDF`);
        } catch (pdfError) {
          console.error('[extract-brand] PDF extraction error:', pdfError);
          throw pdfError;
        }
      } else if (file.type.startsWith('image/')) {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        imageBase64 = buffer.toString('base64');
        console.log(`[extract-brand] Converted image to base64, length: ${imageBase64.length}`);
      }
    }

    if (!imageBase64 && !textContent) {
      console.log('[extract-brand] No valid content found');
      return NextResponse.json(
        { error: 'No valid content to extract from' },
        { status: 400 }
      );
    }

    console.log(`[extract-brand] Calling AI extraction with provider: ${provider}`);
    const extractedElements = await extractBrandElements(
      provider as 'gpt-5' | 'gemini-pro' | 'claude',
      imageBase64,
      textContent
    );

    console.log('[extract-brand] Extraction successful');
    return NextResponse.json(extractedElements);
  } catch (error) {
    console.error('[extract-brand] Extraction error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to extract brand elements' },
      { status: 500 }
    );
  }
}
