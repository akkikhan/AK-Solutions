import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/services/ai-provider';

// Local Stable Diffusion server URL
const LOCAL_SD_URL = process.env.LOCAL_SD_URL || 'http://localhost:5051';

interface ImageGenerationRequest {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  style?: string;
  quality?: 'standard' | 'hd';
  steps?: number;
  guidance?: number;
  seed?: number;
  n?: number;
  preferredProvider?: string;
}

interface LocalSDResult {
  success: boolean;
  images: { url: string; base64?: string }[];
  provider: string;
  model: string;
  latency: number;
  isMock: boolean;
  error?: string;
}

// Check if local SD server is available
async function checkLocalSD(): Promise<boolean> {
  try {
    const response = await fetch(`${LOCAL_SD_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Generate image using local Stable Diffusion
async function generateLocalImage(
  prompt: string,
  options: {
    negativePrompt?: string;
    width?: number;
    height?: number;
    steps?: number;
    guidance?: number;
    seed?: number;
  }
): Promise<LocalSDResult> {
  const startTime = Date.now();

  try {
    const response = await fetch(`${LOCAL_SD_URL}/api/sd/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        negative_prompt: options.negativePrompt || 'blurry, bad quality, distorted',
        width: Math.min(options.width || 512, 1024),
        height: Math.min(options.height || 512, 1024),
        steps: options.steps || 25,
        guidance: options.guidance || 7.5,
        seed: options.seed,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Local SD generation failed' }));
      throw new Error(error.error || 'Local SD generation failed');
    }

    const data = await response.json();

    return {
      success: true,
      images: [{ url: data.image, base64: data.image }],
      provider: 'local-sd',
      model: 'stable-diffusion-v1.5',
      latency: Date.now() - startTime,
      isMock: false,
    };
  } catch (error: any) {
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ImageGenerationRequest = await request.json();
    const {
      prompt,
      negativePrompt,
      width,
      height,
      style,
      quality,
      steps,
      guidance,
      seed,
      n,
      preferredProvider
    } = body;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Try local SD first if available
    const localAvailable = await checkLocalSD();

    if (localAvailable && preferredProvider !== 'mock') {
      try {
        const result = await generateLocalImage(prompt, {
          negativePrompt,
          width,
          height,
          steps,
          guidance,
          seed,
        });

        return NextResponse.json({
          success: true,
          data: {
            images: result.images,
            provider: result.provider,
            model: result.model,
            latency: result.latency,
            isMock: result.isMock,
          },
        });
      } catch (error: any) {
        console.warn('Local SD failed, falling back to provider:', error.message);
        // Fall through to use the abstraction layer
      }
    }

    // Fall back to AI provider abstraction (which includes mock)
    const result = await generateImage(prompt, {
      width: width || 1024,
      height: height || 1024,
      style,
      quality,
      n: n || 1,
      preferredProvider: preferredProvider as any,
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
        images: result.images,
        provider: result.provider,
        model: result.model,
        latency: result.latency,
        isMock: result.isMock,
      },
      hint: result.isMock
        ? 'Using mock provider. Start local SD server for real images: python scripts/local-sd-server.py'
        : undefined,
    });
  } catch (error: any) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Image generation failed' },
      { status: 500 }
    );
  }
}

// GET endpoint to check image generation status
export async function GET() {
  const localAvailable = await checkLocalSD();

  const styles = [
    { id: 'photorealistic', name: 'Photorealistic', description: 'Photo-like quality' },
    { id: 'artistic', name: 'Artistic', description: 'Painterly style' },
    { id: 'anime', name: 'Anime', description: 'Japanese anime style' },
    { id: 'fantasy', name: 'Fantasy', description: 'Fantasy art style' },
    { id: '3d', name: '3D Render', description: '3D rendered style' },
  ];

  const models = localAvailable
    ? ['sd-1.5', 'sd-2.1', 'dreamlike', 'openjourney', 'anything-v5']
    : ['mock'];

  return NextResponse.json({
    success: true,
    available: true,
    localSD: localAvailable,
    provider: localAvailable ? 'local-sd' : 'mock',
    models,
    styles,
    maxWidth: 1024,
    maxHeight: 1024,
    hint: localAvailable
      ? 'Local Stable Diffusion server is running'
      : 'Using mock provider. For real images, start: python scripts/local-sd-server.py',
  });
}
