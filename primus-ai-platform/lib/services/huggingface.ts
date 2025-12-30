// Hugging Face Inference API Integration for Real AI Generation
// This uses the free Hugging Face Inference API

const HF_INFERENCE_URL = 'https://router.huggingface.co/models';

// Free models that work without API key (rate limited but functional)
export const HF_MODELS = {
  // Image Generation Models (free tier)
  IMAGE_GENERATION: [
    'stabilityai/stable-diffusion-xl-base-1.0',
    'runwayml/stable-diffusion-v1-5',
    'CompVis/stable-diffusion-v1-4',
    'prompthero/openjourney',
  ],
  
  // Text-to-Speech Models
  TTS: [
    'facebook/mms-tts-eng',
    'microsoft/speecht5_tts',
    'suno/bark-small',
  ],
  
  // Video Generation (experimental)
  VIDEO: [
    'ali-vilab/text-to-video-ms-1.7b',
    'damo-vilab/text-to-video-ms-1.7b',
  ],
};

export interface HFGenerationOptions {
  model?: string;
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  numInferenceSteps?: number;
  guidanceScale?: number;
}

export interface HFTTSOptions {
  model?: string;
  text: string;
}

// Generate image using Hugging Face Inference API
export async function generateImageHF(options: HFGenerationOptions): Promise<Blob | null> {
  const model = options.model || HF_MODELS.IMAGE_GENERATION[0];
  const url = `${HF_INFERENCE_URL}/${model}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // API key is optional for free tier (rate limited)
        ...(process.env.HF_API_KEY && { 
          'Authorization': `Bearer ${process.env.HF_API_KEY}` 
        }),
      },
      body: JSON.stringify({
        inputs: options.prompt,
        parameters: {
          negative_prompt: options.negativePrompt || 'blurry, bad quality, distorted',
          width: options.width || 512,
          height: options.height || 512,
          num_inference_steps: options.numInferenceSteps || 30,
          guidance_scale: options.guidanceScale || 7.5,
        },
        options: {
          wait_for_model: true,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HF API Error: ${response.status}`);
    }

    return await response.blob();
  } catch (error) {
    console.error('HF Image Generation Error:', error);
    throw error;
  }
}

// Generate speech using Hugging Face TTS
export async function generateSpeechHF(options: HFTTSOptions): Promise<Blob | null> {
  const model = options.model || HF_MODELS.TTS[0];
  const url = `${HF_INFERENCE_URL}/${model}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.HF_API_KEY && { 
          'Authorization': `Bearer ${process.env.HF_API_KEY}` 
        }),
      },
      body: JSON.stringify({
        inputs: options.text,
        options: {
          wait_for_model: true,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HF TTS Error: ${response.status}`);
    }

    return await response.blob();
  } catch (error) {
    console.error('HF TTS Error:', error);
    throw error;
  }
}

// Check model availability
export async function checkModelStatus(model: string): Promise<{ loaded: boolean; estimatedTime?: number }> {
  const url = `${HF_INFERENCE_URL}/${model}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: 'test',
        options: { use_cache: false },
      }),
    });

    if (response.status === 503) {
      const data = await response.json();
      return { loaded: false, estimatedTime: data.estimated_time };
    }
    
    return { loaded: true };
  } catch {
    return { loaded: false };
  }
}




