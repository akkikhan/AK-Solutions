# Quick Start: Video Generation Server

## 🚀 Fastest Way to Start

### Option 1: Use the Helper Script (Recommended)
```powershell
.\scripts\start-video-server.ps1
```

This script will:
- ✅ Check if Python is installed
- ✅ Verify all dependencies
- ✅ Install missing dependencies automatically
- ✅ Start the server
- ✅ Check server status

### Option 2: Manual Start

**Step 1: Install Dependencies**
```powershell
cd scripts
pip install -r requirements-video.txt
```

**Step 2: Start Server**
```powershell
python local-video-server.py
```

A window will open showing server output. On first run, it will download the ~5GB model (takes 10-15 minutes).

### Option 3: Start All Services
```powershell
.\scripts\start-local-services.ps1
```

This starts all AI services (Text, Image, Voice, Video) together.

## ✅ Verify Server is Running

**Check Health:**
```powershell
curl http://localhost:5052/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "model_loaded": true,
  "device": "cuda"
}
```

**Or visit in browser:**
http://localhost:5052/health

## 🔍 Troubleshooting

### Server Won't Start

**1. Check Dependencies:**
```powershell
pip list | findstr "flask diffusers torch imageio"
```

**2. Install Missing Dependencies:**
```powershell
pip install flask flask-cors diffusers transformers accelerate torch torchvision pillow imageio imageio-ffmpeg
```

**3. Check Port Availability:**
```powershell
netstat -an | findstr "5052"
```

If port is in use, stop the existing process or change the port in `local-video-server.py`.

### Server Starts But Model Won't Load

**1. Check Internet Connection**
- First run requires downloading ~5GB model
- Ensure stable internet connection

**2. Check Disk Space**
- Need at least 10GB free space
- Model downloads to: `~/.cache/huggingface/`

**3. Check Server Window**
- Look for error messages
- Model download progress will be shown

### Slow Generation

**1. Check GPU:**
```powershell
python -c "import torch; print('CUDA:', torch.cuda.is_available())"
```

**2. GPU Not Available?**
- Server will use CPU (much slower)
- Consider installing CUDA-enabled PyTorch
- Or use cloud GPU service

## 📝 First Run Checklist

- [ ] Python 3.8+ installed
- [ ] Dependencies installed (`pip install -r requirements-video.txt`)
- [ ] Port 5052 available
- [ ] Internet connection (for model download)
- [ ] 10GB+ disk space
- [ ] Server window opened
- [ ] Health check passes (`curl http://localhost:5052/health`)

## 🎯 Once Server is Running

1. Navigate to `/tools/video-generator` in your app
2. Enter a prompt
3. Click "Generate Video"
4. Wait 1-2 minutes (with GPU) or 6-11 minutes (with CPU)

## 💡 Tips

- **First Run**: Model download takes 10-15 minutes, be patient
- **GPU Recommended**: 8GB+ VRAM for production use
- **Monitor**: Check server window for progress and errors
- **Restart**: If server crashes, just restart it - model stays cached

## 🆘 Still Having Issues?

1. Check server window for error messages
2. Verify Python version: `python --version` (need 3.8+)
3. Check dependencies: `pip list`
4. Try manual start: `python scripts/local-video-server.py`
5. Check logs in server window

---

**Quick Command Reference:**
```powershell
# Start server
.\scripts\start-video-server.ps1

# Check status
curl http://localhost:5052/health

# Install dependencies
pip install -r scripts/requirements-video.txt

# Start all services
.\scripts\start-local-services.ps1
```

















