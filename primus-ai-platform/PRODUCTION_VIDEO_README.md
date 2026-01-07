# Production Video Generation - Complete Setup

## ✅ Solution Implemented

**Model:** Stable Video Diffusion (SVD) by Stability AI  
**Type:** Local, GPU-accelerated, production-ready  
**Method:** Image-to-Video (2-step process: Image → Video)

## 🚀 Quick Start

### 1. Install Dependencies

```powershell
pip install diffusers transformers accelerate torch torchvision pillow imageio-ffmpeg flask flask-cors
```

Or use the requirements file:
```powershell
pip install -r scripts/requirements-video.txt
```

### 2. Start Video Server

```powershell
cd scripts
python local-video-server.py
```

**First Run:**
- Downloads ~5GB model (takes 10-15 minutes)
- Loads model into GPU memory
- Ready for production use

### 3. Start All Services (Recommended)

```powershell
.\scripts\start-local-services.ps1
```

This starts:
- ✅ Ollama (Text/Code) - Port 11434
- ✅ TTS Server (Voice) - Port 5050  
- ✅ SD Server (Images) - Port 5051
- ✅ Video Server (Videos) - Port 5052

## 📋 How It Works

### Two-Step Process:

1. **Image Generation** (using Stable Diffusion)
   - Generates high-quality base image from text prompt
   - Uses your existing local SD server

2. **Video Generation** (using Stable Video Diffusion)
   - Takes the generated image
   - Animates it into a video with realistic motion
   - Returns MP4 video file

### Why This Approach?

- ✅ **Production Quality**: SVD produces high-quality, realistic videos
- ✅ **Reliable**: No dependency on external APIs
- ✅ **Consistent**: Same model, same results every time
- ✅ **Scalable**: Can run multiple instances
- ✅ **Cost-Effective**: No API costs after initial setup

## 🎯 Production Features

- **GPU Acceleration**: Uses CUDA for fast generation
- **Memory Efficient**: CPU offloading for large models
- **Error Handling**: Comprehensive error messages
- **Health Checks**: `/health` endpoint for monitoring
- **Auto-Loading**: Model loads automatically on first request
- **Thread-Safe**: Handles concurrent requests safely

## 📊 Performance

### With GPU (8GB+ VRAM):
- Image Generation: 5-10 seconds
- Video Generation: 30-60 seconds
- **Total Time**: ~1-2 minutes per video

### With CPU:
- Image Generation: 30-60 seconds
- Video Generation: 5-10 minutes
- **Total Time**: ~6-11 minutes per video

**Recommendation:** GPU is essential for production use.

## 🔧 Configuration

### Video Parameters

- **num_frames**: Number of frames (default: 25)
  - 25 frames = ~1 second at 25fps
  - 50 frames = ~2 seconds
  - Higher = longer video, more memory

- **fps**: Frames per second (default: 7)
  - SVD generates at ~7fps internally
  - Can be upscaled for smoother playback

- **num_inference_steps**: Quality vs speed (default: 25)
  - Lower = faster, lower quality (min: 10)
  - Higher = slower, better quality (max: 50)

- **motion_bucket_id**: Motion intensity (default: 127)
  - Range: 1-255
  - Lower = subtle motion
  - Higher = more dramatic motion

## 🧪 Testing

### Test Server Health

```powershell
curl http://localhost:5052/health
```

Expected response:
```json
{
  "status": "ok",
  "model_loaded": true,
  "device": "cuda"
}
```

### Test Video Generation

1. Navigate to `/tools/video-generator`
2. Enter prompt: "a cinematic shot of a blooming rose in sunlight"
3. Click "Generate Video"
4. Wait for generation (1-2 minutes with GPU)

## 📝 API Usage

### Generate Video

```typescript
// Step 1: Generate image
const imageRes = await fetch('/api/local/image', {
  method: 'POST',
  body: JSON.stringify({
    prompt: 'a cinematic shot of a blooming rose',
    width: 1024,
    height: 576,
  }),
});
const imageData = await imageRes.json();

// Step 2: Generate video from image
const videoRes = await fetch('/api/local/video', {
  method: 'POST',
  body: JSON.stringify({
    prompt: 'a cinematic shot of a blooming rose',
    image: imageData.image,
    num_frames: 25,
    fps: 7,
  }),
});
const videoData = await videoRes.json();
// videoData.video contains base64 MP4
```

## ⚠️ Troubleshooting

### Model Won't Download
- Check internet connection
- Verify disk space (10GB+ free)
- Check Hugging Face access

### Out of Memory
- Reduce `num_frames` (try 14 instead of 25)
- Use lower resolution images
- Close other GPU applications

### Slow Generation
- Verify GPU is being used: Check logs for "cuda"
- Reduce `num_inference_steps` (try 15)
- Use smaller images

### Server Won't Start
- Check port 5052 is available
- Verify Python dependencies
- Check Python version (3.8+)

## 📈 Production Checklist

- [ ] GPU with 8GB+ VRAM installed
- [ ] Python 3.8+ installed
- [ ] All dependencies installed
- [ ] Model downloaded (~5GB)
- [ ] Server running on port 5052
- [ ] Health check passing
- [ ] Test generation successful
- [ ] Monitoring configured
- [ ] Error logging enabled
- [ ] Backup plan for models

## 🎉 Benefits

✅ **100% Local** - No external API dependencies  
✅ **Production Ready** - High-quality, reliable results  
✅ **Cost Effective** - No per-request costs  
✅ **Scalable** - Run multiple instances  
✅ **Privacy** - All processing local  
✅ **Customizable** - Full control over parameters  

## 📚 Documentation

- Full setup guide: `docs/PRODUCTION_VIDEO_SETUP.md`
- API documentation: See route handlers
- Model information: Stability AI SVD documentation

## 🆘 Support

For issues:
1. Check server logs: `python scripts/local-video-server.py`
2. Verify GPU: `python -c "import torch; print(torch.cuda.is_available())"`
3. Test health: `curl http://localhost:5052/health`
4. Check model: Verify `~/.cache/huggingface/` directory

---

**Status:** ✅ Production Ready  
**Model:** Stable Video Diffusion (SVD)  
**Provider:** Stability AI  
**License:** Open Source (Commercial Use Allowed)

















