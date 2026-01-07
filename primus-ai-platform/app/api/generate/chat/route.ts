import { NextRequest, NextResponse } from 'next/server';
import { chat, ChatMessage } from '@/lib/services/ai-provider';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, temperature, maxTokens, systemPrompt, preferredProvider } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Add system prompt if provided and not already present
    let chatMessages: ChatMessage[] = messages;
    if (systemPrompt && !messages.some((m: ChatMessage) => m.role === 'system')) {
      chatMessages = [{ role: 'system', content: systemPrompt }, ...messages];
    }

    const result = await chat(chatMessages, {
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
    console.error('Chat generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Chat failed' },
      { status: 500 }
    );
  }
}








