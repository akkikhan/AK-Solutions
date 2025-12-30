import { NextRequest, NextResponse } from 'next/server';

// Local Stable Diffusion server
const LOCAL_SD_URL = process.env.LOCAL_SD_URL || 'http://localhost:5051';

interface Frame {
  image: string;
  prompt: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      prompt, 
      duration = 4, // seconds
      fps = 2, // frames per second (2-4 for efficiency)
      width = 512,
      height = 512,
      style = '',
    } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const numFrames = Math.min(duration * fps, 4); // Max 4 frames for faster generation
    const fullPrompt = prompt + (style ? `, ${style}` : '');
    
    console.log(`[Animated Video] Generating ${numFrames} frames for: ${prompt.slice(0, 50)}...`);

    // Check if local SD server is available
    try {
      const healthCheck = await fetch(`${LOCAL_SD_URL}/health`);
      if (!healthCheck.ok) {
        throw new Error('Local SD server not responding');
      }
    } catch {
      return NextResponse.json({
        error: 'Local Stable Diffusion server not running',
        hint: 'Start the server with: python scripts/local-sd-server.py',
      }, { status: 503 });
    }

    // Generate frames with slight prompt variations for animation effect
    const frames: Frame[] = [];
    const variations = [
      '', 
      ', slight motion blur',
      ', dynamic movement',
      ', action shot',
      ', in motion',
      ', flowing movement',
      ', animated',
      ', subtle motion',
    ];

    for (let i = 0; i < numFrames; i++) {
      const variation = variations[i % variations.length];
      const framePrompt = fullPrompt + variation;
      
      console.log(`[Animated Video] Generating frame ${i + 1}/${numFrames}`);
      
      const response = await fetch(`${LOCAL_SD_URL}/api/sd/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: framePrompt,
          negative_prompt: 'blurry, bad quality, distorted, ugly, deformed, static',
          width: Math.min(width, 512),
          height: Math.min(height, 512),
          steps: 15, // Faster generation
          guidance: 7.0,
          seed: 42 + i * 100, // Consistent but varied seeds
        }),
      });

      if (!response.ok) {
        console.error(`[Animated Video] Frame ${i + 1} failed`);
        continue;
      }

      const data = await response.json();
      if (data.success && data.image) {
        frames.push({
          image: data.image,
          prompt: framePrompt,
        });
      }
    }

    if (frames.length === 0) {
      return NextResponse.json({
        error: 'Failed to generate any frames',
        hint: 'Check if local SD server is working properly',
      }, { status: 500 });
    }

    // Create animated GIF from frames (client-side will handle this)
    // For now, return the frames as a video-like response
    return NextResponse.json({
      success: true,
      type: 'frames',
      frames: frames.map(f => f.image),
      frameCount: frames.length,
      fps,
      duration: frames.length / fps,
      prompt,
      hint: 'Use these frames to create an animated video',
    });

  } catch (error: any) {
    console.error('[Animated Video] Error:', error);
    return NextResponse.json({
      error: 'Failed to generate animated video',
      message: error.message,
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'Animated Video Generator',
    description: 'Generates video frames using local Stable Diffusion',
    note: 'Returns multiple frames that can be assembled into an animation',
  });
}

