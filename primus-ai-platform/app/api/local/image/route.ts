import { NextRequest, NextResponse } from 'next/server';

// Local Stable Diffusion server (runs on port 5051)
const LOCAL_SD_URL = process.env.LOCAL_SD_URL || 'http://localhost:5051';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      prompt, 
      negativePrompt = 'blurry, bad quality, distorted, ugly, deformed',
      width = 512,
      height = 512,
      steps = 25,
      guidance = 7.5,
      seed,
    } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    console.log(`[LOCAL SD] Generating: ${prompt.slice(0, 50)}...`);

    // Call local Stable Diffusion server
    const response = await fetch(`${LOCAL_SD_URL}/api/sd/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        negative_prompt: negativePrompt,
        width: Math.min(width, 1024),
        height: Math.min(height, 1024),
        steps: Math.min(steps, 50),
        guidance,
        seed,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Local SD server error' }));
      return NextResponse.json({
        error: error.error || 'Local SD generation failed',
        hint: 'Make sure local-sd-server.py is running on port 5051',
      }, { status: response.status });
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      image: data.image,
      width: data.width,
      height: data.height,
      local: true,
      device: data.device,
    });

  } catch (error: any) {
    console.error('[LOCAL SD] Error:', error.message);
    
    // Check if local server is running
    if (error.code === 'ECONNREFUSED') {
      return NextResponse.json({
        error: 'Local Stable Diffusion server not running',
        hint: 'Start the server with: python scripts/local-sd-server.py',
        local: true,
      }, { status: 503 });
    }
    
    return NextResponse.json({
      error: 'Failed to generate image locally',
      message: error.message,
      local: true,
    }, { status: 500 });
  }
}

// Check local SD server status
export async function GET() {
  try {
    const response = await fetch(`${LOCAL_SD_URL}/health`);
    
    if (response.ok) {
      const data = await response.json();
      return NextResponse.json({
        available: true,
        ...data,
      });
    }
    
    return NextResponse.json({
      available: false,
      hint: 'Start local-sd-server.py',
    });
  } catch {
    return NextResponse.json({
      available: false,
      hint: 'Local Stable Diffusion server not running. Start with: python scripts/local-sd-server.py',
    });
  }
}




















