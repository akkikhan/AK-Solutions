import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/services/ai-provider';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, width, height, style, quality, n, preferredProvider } = body;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const result = await generateImage(prompt, {
      width: width || 1024,
      height: height || 1024,
      style,
      quality,
      n: n || 1,
      preferredProvider,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        images: result.images,
        provider: result.provider,
        model: result.model,
        latency: result.latency,
        isMock: result.isMock,
      },
    });
  } catch (error: any) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Image generation failed' },
      { status: 500 }
    );
  }
}
