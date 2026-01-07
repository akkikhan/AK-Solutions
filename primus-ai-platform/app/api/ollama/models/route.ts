import { NextResponse } from 'next/server';
import { AIFactory } from '@/lib/ai/factory';

export async function GET() {
  try {
    const factory = AIFactory.getInstance();
    const provider = factory.getProvider('ollama');

    if (!provider) {
      // Fallback or error? For now error to be explicit
      return NextResponse.json(
        { error: 'Ollama provider not configured' },
        { status: 503 }
      );
    }

    const models = await provider.getModels();

    // Transform back to what frontend expects (Ollama raw format mostly, or our unified format?)
    // Frontend expects: `data.models` array.
    // Our provider returns `Model[]`.
    // Frontend line 88: `data.models?.map((m: any) => m.name)`
    // So we should return: { models: models }

    return NextResponse.json({ models });

  } catch (error: unknown) {
    console.error('Error fetching Ollama models:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to connect to Ollama. Make sure Ollama is running on localhost:11434';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}




















