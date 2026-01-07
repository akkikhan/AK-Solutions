import { NextRequest, NextResponse } from 'next/server';

// Local TTS server (runs on port 5050)
const LOCAL_TTS_URL = process.env.LOCAL_TTS_URL || 'http://localhost:5050';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      text, 
      voice,
      rate = 150, // Words per minute
    } = body;

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    console.log(`[LOCAL TTS] Generating speech for: ${text.slice(0, 50)}...`);

    // Call local TTS server
    const response = await fetch(`${LOCAL_TTS_URL}/api/tts/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text.slice(0, 1000), // Limit text length
        voice,
        rate,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Local TTS server error' }));
      return NextResponse.json({
        error: error.error || 'Local TTS generation failed',
        hint: 'Make sure local-tts-server.py is running on port 5050',
        fallback: 'browser', // Signal to use browser TTS as fallback
      }, { status: response.status });
    }

    // Get audio as blob
    const audioBlob = await response.blob();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    return NextResponse.json({
      success: true,
      audio: `data:audio/wav;base64,${base64}`,
      local: true,
      engine: 'pyttsx3',
    });

  } catch (error: any) {
    console.error('[LOCAL TTS] Error:', error.message);
    
    // Check if local server is running
    if (error.code === 'ECONNREFUSED') {
      return NextResponse.json({
        error: 'Local TTS server not running',
        hint: 'Start the server with: python scripts/local-tts-server.py',
        fallback: 'browser', // Use browser Web Speech API as fallback
        local: true,
      }, { status: 503 });
    }
    
    return NextResponse.json({
      error: 'Failed to generate speech locally',
      message: error.message,
      fallback: 'browser',
      local: true,
    }, { status: 500 });
  }
}

// List available local voices
export async function GET() {
  try {
    const response = await fetch(`${LOCAL_TTS_URL}/api/tts/voices`);
    
    if (response.ok) {
      const data = await response.json();
      return NextResponse.json({
        available: true,
        ...data,
      });
    }
    
    return NextResponse.json({
      available: false,
      fallback: 'browser',
      hint: 'Local TTS not running. Browser Web Speech API will be used.',
    });
  } catch {
    return NextResponse.json({
      available: false,
      fallback: 'browser',
      hint: 'Local TTS server not running. Browser Web Speech API will be used as fallback.',
    });
  }
}




















