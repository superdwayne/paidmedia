import { NextRequest, NextResponse } from 'next/server';
import { generateBannerWithGPT, generateBannerPrompt, generateBannerCopy } from '@/lib/ai/openai';
import { generateBannerWithGemini, generateBannerPromptWithGemini } from '@/lib/ai/gemini';
import { AD_SIZES, LAYOUT_TEMPLATES } from '@/lib/constants';

export const maxDuration = 60;

function validateApiKeys(provider: string): { valid: boolean; error?: string } {
  if (provider === 'gpt-5') {
    if (!process.env.OPENAI_API_KEY) {
      return { valid: false, error: 'OpenAI API key is not configured. Please add OPENAI_API_KEY to your .env.local file.' };
    }
    if (process.env.OPENAI_API_KEY.length < 20) {
      return { valid: false, error: 'OpenAI API key appears to be invalid or incomplete.' };
    }
  } else if (provider === 'gemini-pro') {
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return { valid: false, error: 'Google Gemini API key is not configured. Please add GOOGLE_GEMINI_API_KEY to your .env.local file.' };
    }
    if (process.env.GOOGLE_GEMINI_API_KEY.length < 20) {
      return { valid: false, error: 'Google Gemini API key appears to be invalid or incomplete.' };
    }
  }
  return { valid: true };
}

export async function POST(request: NextRequest) {
  console.log('=== [generate-banner] POST handler called ===');
  console.log('Request URL:', request.url);
  console.log('Request method:', request.method);
  
  let body: any = {};
  
  // Parse request body
  try {
    body = await request.json();
    console.log('[generate-banner] Request body parsed successfully');
  } catch (e) {
    const parseError = e instanceof Error ? e.message : 'Unknown parsing error';
    console.error('[generate-banner] JSON parse error:', parseError);
    return new NextResponse(
      JSON.stringify({ error: 'Invalid JSON in request body', details: parseError }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Main handler wrapped in try-catch
  try {
    const {
      provider,
      sizes, // Now accepting array of sizes
      brandConfig,
      headline: userHeadline,
      subhead: userSubhead,
      campaignContext,
      logoUrl, // Logo to use as reference image
    } = body;
    
    console.log(`[generate-banner] Starting generation for ${sizes?.length || 0} sizes with provider ${provider}`);
    console.log(`[generate-banner] Sizes:`, sizes);
    console.log(`[generate-banner] Brand config:`, JSON.stringify({
      colorsCount: brandConfig?.colors?.length || 0,
      typographyCount: brandConfig?.typography?.length || 0,
      hasTone: !!brandConfig?.tone,
      hasImageryStyle: !!brandConfig?.imagery_style
    }));

    if (!provider || !sizes || !Array.isArray(sizes) || sizes.length === 0 || !brandConfig) {
      const missingFields = [];
      if (!provider) missingFields.push('provider');
      if (!sizes || !Array.isArray(sizes) || sizes.length === 0) missingFields.push('sizes (array)');
      if (!brandConfig) missingFields.push('brandConfig');
      console.error('[generate-banner] Missing required fields:', missingFields);
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    const apiKeyValidation = validateApiKeys(provider);
    if (!apiKeyValidation.valid) {
      console.error('[generate-banner] API key validation failed:', apiKeyValidation.error);
      return NextResponse.json(
        { error: apiKeyValidation.error },
        { status: 500 }
      );
    }

    // Validate all sizes
    const adSizes = sizes.map(size => {
      const adSize = AD_SIZES.find((s) => `${s.width}x${s.height}` === size);
      if (!adSize) {
        throw new Error(`Invalid ad size: ${size}. Available sizes: ${AD_SIZES.map(s => `${s.width}x${s.height}`).join(', ')}`);
      }
      return { size, adSize };
    });

    // Generate copy ONCE for all banners (consistent creative)
    let headline = userHeadline;
    let subhead = userSubhead;
    
    if (!headline) {
      console.log(`[generate-banner] Generating copy once for all sizes...`);
      try {
        // Use the first size as reference for copy generation
        const generatedCopy = await generateBannerCopy(
          {
            colors: brandConfig.colors || [],
            typography: brandConfig.typography || [],
            tone: brandConfig.tone || null,
            imagery_style: brandConfig.imagery_style,
          },
          adSizes[0].adSize,
          campaignContext
        );
        headline = generatedCopy.headline;
        subhead = generatedCopy.subhead;
        console.log(`[generate-banner] Generated copy: "${headline}" / "${subhead}"`);
      } catch (copyError) {
        const errorMsg = copyError instanceof Error ? copyError.message : 'Unknown error';
        console.error(`[generate-banner] Copy generation failed:`, errorMsg);
        throw new Error(`Failed to generate ad copy: ${errorMsg}`);
      }
    }

    // Generate banners for each size with the SAME creative concept
    const banners = [];
    
    for (const { size, adSize } of adSizes) {
      console.log(`[generate-banner] Generating ${size} with consistent creative...`);
      const layoutTemplate = LAYOUT_TEMPLATES[size];
      let prompt: string;
      let imageUrl: string;

      if (provider === 'gpt-5') {
        console.log(`[generate-banner] Using GPT-5 for ${size}`);
        try {
          prompt = await generateBannerPrompt(
            {
              colors: brandConfig.colors || [],
              typography: brandConfig.typography || [],
              tone: brandConfig.tone || null,
              imagery_style: brandConfig.imagery_style,
            },
            adSize,
            headline,
            subhead
          );

          if (layoutTemplate) {
            prompt += `\n\nLAYOUT GUIDELINES:\n${layoutTemplate.guidelines.join('\n')}`;
          }

          console.log(`[generate-banner] Calling GPT-5 image generation for ${size}...`);
          imageUrl = await generateBannerWithGPT(prompt, {
            width: adSize.width,
            height: adSize.height,
          }, logoUrl);
          console.log(`[generate-banner] GPT-5 image generated successfully for ${size}`);
        } catch (gptError) {
          const errorMsg = gptError instanceof Error ? gptError.message : 'Unknown error';
          console.error(`[generate-banner] GPT-5 generation failed for ${size}:`, errorMsg);
          throw new Error(`OpenAI GPT-5 generation failed: ${errorMsg}. Check your API key and quota.`);
        }
      } else if (provider === 'gemini-pro') {
        console.log(`[generate-banner] Using Gemini Pro for ${size}`);
        try {
          prompt = await generateBannerPromptWithGemini(
            {
              colors: brandConfig.colors || [],
              typography: brandConfig.typography || [],
              tone: brandConfig.tone || null,
              imagery_style: brandConfig.imagery_style,
            },
            adSize,
            headline,
            subhead
          );

          if (layoutTemplate) {
            prompt += `\n\nLAYOUT GUIDELINES:\n${layoutTemplate.guidelines.join('\n')}`;
          }

          console.log(`[generate-banner] Calling Gemini image generation for ${size}...`);
          imageUrl = await generateBannerWithGemini(prompt, {
            width: adSize.width,
            height: adSize.height,
          }, logoUrl);
          console.log(`[generate-banner] Gemini image generated successfully for ${size}`);
        } catch (geminiError) {
          const errorMsg = geminiError instanceof Error ? geminiError.message : 'Unknown error';
          console.error(`[generate-banner] Gemini generation failed for ${size}:`, errorMsg);
          throw new Error(`Google Gemini generation failed: ${errorMsg}. Check your API key and quota.`);
        }
      } else {
        console.error(`[generate-banner] Invalid provider: ${provider}`);
        return NextResponse.json(
          { error: `Invalid provider: ${provider}. Use gpt-5 or gemini-pro` },
          { status: 400 }
        );
      }

      console.log(`[generate-banner] Successfully generated ${size}, image length: ${imageUrl.length}`);
      
      banners.push({
        size,
        imageUrl,
        prompt,
      });
    }
    
    return new NextResponse(
      JSON.stringify({
        banners,
        provider,
        headline,
        subhead,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate banner';
    const errorStack = error instanceof Error ? error.stack : undefined;
    const errorName = error instanceof Error ? error.constructor.name : 'UnknownError';
    
    console.error('=== Banner Generation Error ===' );
    console.error('Error Type:', errorName);
    console.error('Error Message:', errorMessage);
    console.error('Error Stack:', errorStack);
    console.error('Request Body:', JSON.stringify(body, null, 2));
    console.error('==============================');
    
    let statusCode = 500;
    let userFriendlyMessage = errorMessage;
    
    if (errorMessage.includes('API key') || errorMessage.includes('authentication')) {
      statusCode = 500;
      userFriendlyMessage = `API Authentication Error: ${errorMessage}`;
    } else if (errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
      statusCode = 429;
      userFriendlyMessage = `Rate Limit Exceeded: ${errorMessage}. Please try again in a few moments.`;
    } else if (errorMessage.includes('timeout')) {
      statusCode = 504;
      userFriendlyMessage = `Request Timeout: ${errorMessage}. The AI service took too long to respond.`;
    } else if (errorMessage.includes('Invalid') || errorMessage.includes('validation')) {
      statusCode = 400;
      userFriendlyMessage = errorMessage;
    }
    
    return new NextResponse(
      JSON.stringify({ 
        error: userFriendlyMessage,
        errorType: errorName,
        timestamp: new Date().toISOString()
      }),
      { 
        status: statusCode,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
