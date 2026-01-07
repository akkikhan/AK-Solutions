import { NextRequest, NextResponse } from 'next/server';

// Local video generation server URL
const LOCAL_VIDEO_URL = process.env.LOCAL_VIDEO_URL || 'http://localhost:5052';

interface VideoGenerationRequest {
  prompt: string;
  image?: string; // Base64 encoded image for image-to-video
  duration?: number; // in seconds
  fps?: number;
  width?: number;
  height?: number;
  style?: string;
}

interface VideoGenerationResult {
  success: boolean;
  videoUrl?: string;
  videoBase64?: string;
  thumbnailUrl?: string;
  provider: string;
  duration?: number;
  fps?: number;
  latency: number;
  error?: string;
  isMock?: boolean;
}

// Check if local video server is available
async function checkLocalVideo(): Promise<boolean> {
  try {
    const response = await fetch(`${LOCAL_VIDEO_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Generate video using local server (Stable Video Diffusion)
async function generateLocalVideo(
  prompt: string,
  image?: string,
  duration?: number,
  fps?: number
): Promise<VideoGenerationResult> {
  const startTime = Date.now();
  
  try {
    const numFrames = Math.min((duration || 3) * (fps || 7), 50);
    
    const response = await fetch(`${LOCAL_VIDEO_URL}/api/video/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        image,
        num_frames: numFrames,
        num_inference_steps: 25,
        motion_bucket_id: 127,
        fps: fps || 7,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Local video generation failed' }));
      throw new Error(error.error || 'Local video generation failed');
    }

    const data = await response.json();

    return {
      success: true,
      videoBase64: data.video,
      provider: 'local-svd',
      duration: data.duration,
      fps: data.fps,
      latency: Date.now() - startTime,
      isMock: false,
    };
  } catch (error) {
    throw error;
  }
}

// Generate mock video (fallback)
async function generateMockVideo(
  prompt: string,
  duration?: number,
  width?: number,
  height?: number
): Promise<VideoGenerationResult> {
  const startTime = Date.now();
  
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  const w = width || 512;
  const h = height || 512;
  const dur = duration || 3;
  
  // Generate a placeholder video URL
  const thumbnailUrl = `https://placehold.co/${w}x${h}/1a1a2e/eee?text=${encodeURIComponent(prompt.substring(0, 20))}`;
  
  return {
    success: true,
    videoUrl: '/video/mock-video.mp4',
    thumbnailUrl,
    provider: 'mock',
    duration: dur,
    fps: 24,
    latency: Date.now() - startTime,
    isMock: true,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: VideoGenerationRequest = await request.json();
    const { prompt, image, duration, fps, width, height, style } = body;

    if (!prompt && !image) {
      return NextResponse.json(
        { success: false, error: 'Prompt or image is required' },
        { status: 400 }
      );
    }

    if (duration && (duration < 1 || duration > 10)) {
      return NextResponse.json(
        { success: false, error: 'Duration must be between 1 and 10 seconds' },
        { status: 400 }
      );
    }

    let result: VideoGenerationResult;

    // Try local video server first
    const localAvailable = await checkLocalVideo();
    
    if (localAvailable) {
      try {
        result = await generateLocalVideo(prompt || '', image, duration, fps);
      } catch (error: any) {
        console.warn('Local video generation failed:', error.message);
        // Fall back to mock if local fails
        result = await generateMockVideo(prompt || 'Video', duration, width, height);
      }
    } else {
      // Use mock provider
      result = await generateMockVideo(prompt || 'Video', duration, width, height);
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
        videoUrl: result.videoUrl,
        videoBase64: result.videoBase64,
        thumbnailUrl: result.thumbnailUrl,
        provider: result.provider,
        duration: result.duration,
        fps: result.fps,
        latency: result.latency,
        isMock: result.isMock,
      },
      hint: result.isMock 
        ? 'Using mock provider. Start local video server for real generation: python scripts/local-video-server.py'
        : undefined,
    });
  } catch (error: any) {
    console.error('Video generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Video generation failed' },
      { status: 500 }
    );
  }
}

// GET endpoint to check video generation status
export async function GET() {
  const localAvailable = await checkLocalVideo();
  
  const styles = [
    { id: 'cinematic', name: 'Cinematic', description: 'Film-like quality' },
    { id: 'animation', name: 'Animation', description: 'Cartoon style' },
    { id: 'realistic', name: 'Realistic', description: 'Photo-realistic' },
    { id: 'abstract', name: 'Abstract', description: 'Artistic and abstract' },
  ];
  
  const resolutions = [
    { id: '512x512', width: 512, height: 512, label: 'Square (512x512)' },
    { id: '768x432', width: 768, height: 432, label: 'Widescreen (768x432)' },
    { id: '432x768', width: 432, height: 768, label: 'Portrait (432x768)' },
    { id: '1024x576', width: 1024, height: 576, label: 'HD (1024x576)' },
  ];
  
  return NextResponse.json({
    success: true,
    available: true,
    localServer: localAvailable,
    provider: localAvailable ? 'local-svd' : 'mock',
    styles,
    resolutions,
    maxDuration: 10,
    defaultFps: 24,
    hint: localAvailable 
      ? 'Local Stable Video Diffusion server is running'
      : 'Using mock provider. For real video generation, start: python scripts/local-video-server.py',
  });
}
