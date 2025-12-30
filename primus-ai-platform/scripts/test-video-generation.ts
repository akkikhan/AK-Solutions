/**
 * Test script to verify all 3 video models work correctly
 * Tests: ZeroScope v2, ModelScope, AnimateDiff
 */

const BASE_URL = 'http://localhost:33389';
const samplePrompts = [
  "A rocket launching into space with dramatic lighting and smoke",
  "Ocean waves crashing on a tropical beach at sunset, golden hour",
  "A futuristic city with flying cars and neon lights at night",
];

const models = ['zeroscope', 'modelscope', 'animatediff'];

async function testVideoGeneration(model: string, prompt: string) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing Model: ${model.toUpperCase()}`);
  console.log(`Prompt: ${prompt}`);
  console.log(`${'='.repeat(60)}`);

  try {
    const startTime = Date.now();
    
    const response = await fetch(`${BASE_URL}/api/generate/video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt + ', cinematic, movie quality, dramatic lighting',
        model: model,
        duration: 4,
        fps: 8,
        width: 576,
        height: 320,
      }),
    });

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`Response Status: ${response.status} (took ${elapsed}s)`);

    if (response.status === 202) {
      const data = await response.json();
      console.log('⚠️  Model is loading...');
      console.log(`Estimated time: ${data.estimatedTime || 120} seconds`);
      console.log(`Message: ${data.message}`);
      return { success: false, status: 'loading', model, prompt };
    }

    if (!response.ok) {
      const error = await response.json();
      console.error('❌ Error:', error.error || error.message);
      console.error('Details:', JSON.stringify(error, null, 2));
      return { success: false, status: 'error', model, prompt, error };
    }

    const data = await response.json();
    
    if (data.success && data.video) {
      const videoSize = (data.size || 0) / 1024; // KB
      console.log('✅ Video generated successfully!');
      console.log(`   Size: ${videoSize.toFixed(2)} KB`);
      console.log(`   Duration: ${data.duration}s`);
      console.log(`   FPS: ${data.fps}`);
      console.log(`   Resolution: ${data.width}x${data.height}`);
      console.log(`   Video data length: ${data.video.length} chars`);
      
      // Verify it's a valid base64 video
      if (data.video.startsWith('data:video/')) {
        console.log('✅ Valid video data format');
        return { success: true, model, prompt, data };
      } else {
        console.error('❌ Invalid video format');
        return { success: false, model, prompt, error: 'Invalid format' };
      }
    } else {
      console.error('❌ No video in response');
      console.error('Response:', JSON.stringify(data, null, 2));
      return { success: false, model, prompt, error: 'No video data' };
    }
  } catch (error: any) {
    console.error('❌ Exception:', error.message);
    return { success: false, model, prompt, error: error.message };
  }
}

async function testLocalVideoGeneration(prompt: string) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing LOCAL Video Generation (SVD)`);
  console.log(`Prompt: ${prompt}`);
  console.log(`${'='.repeat(60)}`);

  try {
    // Step 1: Generate image
    console.log('\nStep 1: Generating base image...');
    const imageResponse = await fetch(`${BASE_URL}/api/local/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt + ', cinematic, movie quality, dramatic lighting',
        negativePrompt: 'blurry, bad quality, distorted, ugly, deformed',
        width: 512,
        height: 512,
        steps: 20,
        guidance: 7.5,
      }),
    });

    if (!imageResponse.ok) {
      const error = await imageResponse.json();
      console.error('❌ Image generation failed:', error.error || error.message);
      return { success: false, error: 'Image generation failed' };
    }

    const imageData = await imageResponse.json();
    if (!imageData.success || !imageData.image) {
      console.error('❌ No image data received');
      return { success: false, error: 'No image data' };
    }

    console.log('✅ Image generated successfully');
    console.log(`   Image data length: ${imageData.image.length} chars`);

    // Step 2: Generate video from image
    console.log('\nStep 2: Converting image to video...');
    const videoResponse = await fetch(`${BASE_URL}/api/local/video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt,
        image: imageData.image,
        num_frames: 28, // 4 seconds at 7fps
        num_inference_steps: 25,
        motion_bucket_id: 127,
        fps: 7,
        seed: Date.now(),
      }),
    });

    if (!videoResponse.ok) {
      const error = await videoResponse.json();
      console.error('❌ Video generation failed:', error.error || error.message);
      return { success: false, error: 'Video generation failed' };
    }

    const videoData = await videoResponse.json();
    if (videoData.success && videoData.video) {
      console.log('✅ Video generated successfully!');
      console.log(`   Duration: ${videoData.duration}s`);
      console.log(`   FPS: ${videoData.fps}`);
      console.log(`   Frames: ${videoData.num_frames}`);
      console.log(`   Video data length: ${videoData.video.length} chars`);
      
      if (videoData.video.startsWith('data:video/')) {
        console.log('✅ Valid video data format');
        return { success: true, data: videoData };
      }
    }

    return { success: false, error: 'Invalid response' };
  } catch (error: any) {
    console.error('❌ Exception:', error.message);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('\n🎬 VIDEO GENERATION TEST SUITE');
  console.log('Testing all 3 cloud models + local SVD');
  console.log('='.repeat(60));

  const results: any[] = [];

  // Test cloud models
  for (const model of models) {
    const prompt = samplePrompts[0]; // Use first sample prompt
    const result = await testVideoGeneration(model, prompt);
    results.push(result);
    
    // Wait a bit between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Test local video generation
  const localResult = await testLocalVideoGeneration(samplePrompts[1]);
  results.push({ ...localResult, model: 'local-svd', prompt: samplePrompts[1] });

  // Summary
  console.log(`\n${'='.repeat(60)}`);
  console.log('📊 TEST SUMMARY');
  console.log(`${'='.repeat(60)}`);
  
  results.forEach((result, index) => {
    const status = result.success ? '✅ PASS' : '❌ FAIL';
    const model = result.model || 'unknown';
    console.log(`${index + 1}. ${model}: ${status}`);
    if (!result.success && result.error) {
      console.log(`   Error: ${result.error}`);
    }
  });

  const passed = results.filter(r => r.success).length;
  const total = results.length;
  console.log(`\nTotal: ${passed}/${total} tests passed`);
}

// Run tests
runTests().catch(console.error);






