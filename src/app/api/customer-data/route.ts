import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const text = await file.text();
    let data;

    if (file.name.endsWith('.json')) {
      data = JSON.parse(text);
    } else if (file.name.endsWith('.csv')) {
      const lines = text.split('\n').filter((line) => line.trim());
      const headers = lines[0].split(',').map((h) => h.trim());
      data = lines.slice(1).map((line) => {
        const values = line.split(',').map((v) => v.trim());
        const row: Record<string, string> = {};
        headers.forEach((header, i) => {
          row[header] = values[i] || '';
        });
        return row;
      });
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Use CSV or JSON.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${Array.isArray(data) ? data.length : 1} record(s)`,
      data,
    });
  } catch (error) {
    console.error('Customer data upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process customer data' },
      { status: 500 }
    );
  }
}
