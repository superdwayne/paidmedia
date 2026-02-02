import { NextRequest, NextResponse } from 'next/server';
import { validateApiKey, saveCustomerProfile } from '@/lib/supabase/queries';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get('x-api-key');
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing API key. Include x-api-key header.' },
        { status: 401 }
      );
    }

    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    const { valid, brandId } = await validateApiKey(keyHash);

    if (!valid || !brandId) {
      return NextResponse.json(
        { error: 'Invalid API key' },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (!body.segments || !Array.isArray(body.segments)) {
      return NextResponse.json(
        { error: 'Invalid payload. Expected { segments: [...] }' },
        { status: 400 }
      );
    }

    const savedProfiles = [];

    for (const segment of body.segments) {
      if (!segment.segment_name) {
        continue;
      }

      const profile = await saveCustomerProfile({
        brand_id: brandId,
        segment_name: segment.segment_name,
        demographics: segment.demographics || {},
        behaviors: segment.behaviors || {},
        preferences: segment.preferences || {},
        source: 'api',
      });

      if (profile) {
        savedProfiles.push(profile);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Saved ${savedProfiles.length} customer profile(s)`,
      profiles: savedProfiles,
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Failed to process customer data' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Customer Data Webhook API',
    usage: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'your-api-key',
      },
      body: {
        segments: [
          {
            segment_name: 'Segment Name',
            demographics: { age_range: '25-34', income: '$50k-$100k' },
            behaviors: { online_shopping: 'High' },
            preferences: { communication: 'Email' },
          },
        ],
      },
    },
  });
}
