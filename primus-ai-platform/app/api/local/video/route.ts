import { NextRequest, NextResponse } from 'next/server';

// Local Video Generation server (runs on port 5052)
const LOCAL_VIDEO_URL = process.env.LOCAL_VIDEO_URL || 'http://localhost:5052';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      prompt,
      image, // Base64 encoded image (required for SVD)
      num_frames = 25,
      num_inference_steps = 25,
      motion_bucket_id = 127,
      fps = 7,
      seed,
    } = body;

    if (!image && !prompt) {
      return NextResponse.json({ 
        error: 'Either image or prompt is required',
        hint: 'Stable Video Diffusion requires an input image. Generate an image first, then convert to video.',
      }, { status: 400 });
    }

    console.log(`[LOCAL VIDEO] Generating: ${num_frames} frames, ${fps} fps`);

    // Call local video generation server
    const response = await fetch(`${LOCAL_VIDEO_URL}/api/video/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        image,
        num_frames,
        num_inference_steps: Math.min(num_inference_steps, 50),
        motion_bucket_id,
        fps,
        seed,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Local video server error' }));
      return NextResponse.json({
        error: error.error || 'Local video generation failed',
        details: error.details,
        hint: error.hint || 'Make sure local-video-server.py is running on port 5052',
        suggestion: error.suggestion,
      }, { status: response.status });
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      video: data.video,
      num_frames: data.num_frames,
      fps: data.fps,
      duration: data.duration,
      local: true,
      device: data.device,
    });

  } catch (error: any) {
    console.error('[LOCAL VIDEO] Error:', error.message);
    return NextResponse.json({
      error: 'Failed to generate video locally',
      message: error.message,
      hint: 'Make sure local-video-server.py is running: python scripts/local-video-server.py',
    }, { status: 500 });
  }
}

// Health check endpoint
export async function GET() {
  try {
    const response = await fetch(`${LOCAL_VIDEO_URL}/health`);
    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data);
    }
    return NextResponse.json({
      status: 'error',
      model_loaded: false,
      hint: 'Local video server not running',
    }, { status: 503 });
  } catch {
    return NextResponse.json({
      status: 'error',
      model_loaded: false,
      hint: 'Local video server not accessible',
    }, { status: 503 });
  }
}

















