import { NextRequest, NextResponse } from 'next/server';
import { generateText } from '@/lib/services/ai-provider';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, temperature, maxTokens, preferredProvider } = body;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const result = await generateText(prompt, {
      temperature,
      maxTokens,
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
        content: result.content,
        provider: result.provider,
        model: result.model,
        latency: result.latency,
        isMock: result.isMock,
      },
    });
  } catch (error: any) {
    console.error('Text generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Generation failed' },
      { status: 500 }
    );
  }
}








