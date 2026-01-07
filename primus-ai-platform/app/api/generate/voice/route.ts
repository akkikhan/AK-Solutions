import { NextRequest, NextResponse } from 'next/server';

// Local TTS server URL
const LOCAL_TTS_URL = process.env.LOCAL_TTS_URL || 'http://localhost:5050';

interface VoiceGenerationRequest {
  text: string;
  voice?: string;
  speed?: number;
  format?: 'mp3' | 'wav' | 'ogg';
}

interface VoiceGenerationResult {
  success: boolean;
  audioUrl?: string;
  audioBase64?: string;
  provider: string;
  duration?: number;
  latency: number;
  error?: string;
  isMock?: boolean;
}

// Check if local TTS server is available
async function checkLocalTTS(): Promise<boolean> {
  try {
    const response = await fetch(`${LOCAL_TTS_URL}/api/tts/voices`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Generate voice using local TTS
async function generateLocalVoice(
  text: string,
  voice?: string,
  rate?: number
): Promise<VoiceGenerationResult> {
  const startTime = Date.now();
  
  try {
    const response = await fetch(`${LOCAL_TTS_URL}/api/tts/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text.slice(0, 1000),
        voice,
        rate: rate || 150,
      }),
    });

    if (!response.ok) {
      throw new Error('Local TTS generation failed');
    }

    const audioBlob = await response.blob();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    return {
      success: true,
      audioBase64: `data:audio/wav;base64,${base64}`,
      provider: 'local-tts',
      latency: Date.now() - startTime,
      isMock: false,
    };
  } catch (error) {
    throw error;
  }
}

// Generate mock voice (fallback)
async function generateMockVoice(
  text: string,
  voice?: string
): Promise<VoiceGenerationResult> {
  const startTime = Date.now();
  
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));
  
  // Estimate duration based on text length (roughly 150 words per minute)
  const wordCount = text.split(/\s+/).length;
  const estimatedDuration = (wordCount / 150) * 60;
  
  return {
    success: true,
    audioUrl: '/audio/mock-speech.mp3',
    provider: 'mock',
    duration: estimatedDuration,
    latency: Date.now() - startTime,
    isMock: true,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: VoiceGenerationRequest = await request.json();
    const { text, voice, speed } = body;

    if (!text) {
      return NextResponse.json(
        { success: false, error: 'Text is required' },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        { success: false, error: 'Text is too long. Maximum 5000 characters.' },
        { status: 400 }
      );
    }

    let result: VoiceGenerationResult;

    // Try local TTS first
    const localAvailable = await checkLocalTTS();
    
    if (localAvailable) {
      try {
        result = await generateLocalVoice(text, voice, speed);
      } catch {
        // Fall back to mock if local fails
        result = await generateMockVoice(text, voice);
      }
    } else {
      // Use mock provider
      result = await generateMockVoice(text, voice);
    }

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        audioUrl: result.audioUrl,
        audioBase64: result.audioBase64,
        provider: result.provider,
        duration: result.duration,
        latency: result.latency,
        isMock: result.isMock,
      },
      hint: result.isMock 
        ? 'Using mock provider. Start local TTS server for real voice generation: python scripts/local-tts-server.py'
        : undefined,
    });
  } catch (error: any) {
    console.error('Voice generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Voice generation failed' },
      { status: 500 }
    );
  }
}

// GET endpoint to check voice generation status
export async function GET() {
  const localAvailable = await checkLocalTTS();
  
  const voices = [
    { id: 'alloy', name: 'Alloy', gender: 'neutral' },
    { id: 'echo', name: 'Echo', gender: 'male' },
    { id: 'fable', name: 'Fable', gender: 'female' },
    { id: 'onyx', name: 'Onyx', gender: 'male' },
    { id: 'nova', name: 'Nova', gender: 'female' },
    { id: 'shimmer', name: 'Shimmer', gender: 'female' },
  ];
  
  return NextResponse.json({
    success: true,
    available: true,
    localTTS: localAvailable,
    provider: localAvailable ? 'local-tts' : 'mock',
    voices,
    formats: ['mp3', 'wav', 'ogg'],
    maxLength: 5000,
    hint: localAvailable 
      ? 'Local TTS server is running'
      : 'Using mock provider. For real voice generation, start: python scripts/local-tts-server.py',
  });
}
