// API Route for Ollama Models List
// Server-side proxy to avoid CORS issues

import { NextResponse } from 'next/server';

const OLLAMA_BASE_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

export async function GET() {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch models from Ollama' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching Ollama models:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to connect to Ollama. Make sure Ollama is running on localhost:11434' },
      { status: 500 }
    );
  }
}













