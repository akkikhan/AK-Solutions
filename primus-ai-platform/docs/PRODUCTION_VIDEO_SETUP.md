# Production Video Generation Setup Guide

## Overview
This guide explains how to set up **Stable Video Diffusion (SVD)** for production-ready video generation. This is a local, GPU-accelerated solution that works completely offline after initial setup.

## Model: Stable Video Diffusion (SVD)

**Provider:** Stability AI  
**Type:** Image-to-Video (requires input image)  
**Model Size:** ~5GB  
**Quality:** Production-ready, high quality  
**License:** Open source (commercial use allowed)

## Architecture

The video generation works in two steps:
1. **Image Generation**: Uses local Stable Diffusion to generate a base image
2. **Video Generation**: Uses Stable Video Diffusion to animate the image into a video

This ensures high-quality, consistent results suitable for production.

## Installation

### 1. Install Python Dependencies

```powershell
pip install diffusers transformers accelerate torch torchvision pillow imageio-ffmpeg flask flask-cors
```

### 2. Verify GPU Support (Recommended)

```powershell
python -c "import torch; print('CUDA available:', torch.cuda.is_available())"
```

**Note:** Video generation works on CPU but is **much slower**. GPU (8GB+ VRAM recommended) is required for production use.

### 3. Start Video Generation Server

```powershell
cd scripts
python local-video-server.py
```

The server will:
- Download the model automatically on first run (~5GB, takes 10-15 minutes)
- Run on port 5052
- Use GPU if available, fallback to CPU

### 4. Start All Services (Recommended)

```powershell
.\scripts\start-local-services.ps1
```

This starts:
- Ollama (port 11434) - Text/Code generation
- TTS Server (port 5050) - Voice generation
- SD Server (port 5051) - Image generation
- Video Server (port 5052) - Video generation

## Usage

### Via Web Interface

1. Navigate to `/tools/video-generator`
2. Enter your prompt
3. Select style and duration
4. Click "Generate Video"

The system will:
1. Generate a base image using Stable Diffusion
2. Convert the image to video using Stable Video Diffusion
3. Return the final video

### Via API

```typescript
// Step 1: Generate image
const imageResponse = await fetch('/api/local/image', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'a cinematic shot of a blooming rose',
    width: 1024,
    height: 576,
  }),
});

const imageData = await imageResponse.json();

// Step 2: Generate video from image
const videoResponse = await fetch('/api/local/video', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'a cinematic shot of a blooming rose',
    image: imageData.image, // Base64 image
    num_frames: 25, // ~1 second at 25fps
    fps: 7,
    num_inference_steps: 25,
  }),
});

const videoData = await videoResponse.json();
// videoData.video contains base64 encoded MP4
```

## Production Considerations

### Performance

- **GPU Required**: 8GB+ VRAM recommended for production
- **Generation Time**: 
  - Image: 5-10 seconds (GPU) / 30-60 seconds (CPU)
  - Video: 30-60 seconds (GPU) / 5-10 minutes (CPU)
- **Total Time**: ~1-2 minutes per video (GPU)

### Resource Requirements

- **RAM**: 16GB+ recommended
- **Storage**: 10GB+ for models
- **GPU**: NVIDIA GPU with CUDA support (8GB+ VRAM)

### Scaling

For production scaling:
1. Run multiple video servers on different ports
2. Use a load balancer to distribute requests
3. Implement queue system for high traffic
4. Cache generated videos for repeated prompts

### Monitoring

Check server health:
```bash
curl http://localhost:5052/health
```

Response:
```json
{
  "status": "ok",
  "model_loaded": true,
  "device": "cuda"
}
```

## Troubleshooting

### Model Download Fails

- Check internet connection
- Verify sufficient disk space (10GB+)
- Try manual download: `huggingface-cli download stabilityai/stable-video-diffusion-img2vid`

### Out of Memory Errors

- Reduce `num_frames` (default: 25)
- Reduce image resolution (1024x576 is optimal)
- Use CPU if GPU memory insufficient (much slower)

### Slow Generation

- Ensure GPU is being used: Check server logs for "cuda"
- Reduce `num_inference_steps` (default: 25, minimum: 10)
- Use lower resolution images

### Server Won't Start

- Check if port 5052 is available: `netstat -an | findstr 5052`
- Verify Python dependencies installed
- Check Python version (3.8+ required)

## API Endpoints

### Health Check
```
GET /api/local/video
```

### Generate Video
```
POST /api/local/video
Body: {
  "prompt": "video description",
  "image": "base64_image_data",
  "num_frames": 25,
  "fps": 7,
  "num_inference_steps": 25,
  "motion_bucket_id": 127,
  "seed": 42
}
```

## Model Parameters

- **num_frames**: Number of video frames (default: 25)
  - 25 frames = ~1 second at 25fps
  - 50 frames = ~2 seconds
  - Higher = longer video, more memory

- **fps**: Frames per second (default: 7)
  - SVD generates at ~7fps internally
  - Can be upscaled to 25fps for smoother playback

- **num_inference_steps**: Quality vs speed tradeoff (default: 25)
  - Lower = faster, lower quality
  - Higher = slower, better quality
  - Range: 10-50

- **motion_bucket_id**: Motion intensity (default: 127)
  - Range: 1-255
  - Lower = less motion
  - Higher = more motion

## Production Checklist

- [ ] GPU with 8GB+ VRAM available
- [ ] Python dependencies installed
- [ ] Model downloaded (~5GB)
- [ ] Server running on port 5052
- [ ] Health check passing
- [ ] Test generation successful
- [ ] Monitoring/logging configured
- [ ] Backup/restore plan for models

## Support

For issues:
1. Check server logs: `python scripts/local-video-server.py`
2. Verify GPU: `python -c "import torch; print(torch.cuda.is_available())"`
3. Test health endpoint: `curl http://localhost:5052/health`
4. Check model download: Verify `~/.cache/huggingface/` directory

## Next Steps

- Implement video caching for repeated prompts
- Add video upscaling for higher resolution
- Implement batch processing for multiple videos
- Add video editing capabilities (trim, merge, effects)

















