# Quick Start Script for Video Generation Server
# This script starts the video generation server and checks its status

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  VIDEO GENERATION SERVER STARTER" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is available
$pythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCmd) {
    Write-Host "ERROR: Python not found!" -ForegroundColor Red
    Write-Host "Please install Python 3.8+ first" -ForegroundColor Yellow
    exit 1
}

Write-Host "Python found: $($pythonCmd.Source)" -ForegroundColor Green
Write-Host ""

# Check if port is already in use
$portInUse = Test-NetConnection -ComputerName localhost -Port 5052 -WarningAction SilentlyContinue -ErrorAction SilentlyContinue
if ($portInUse.TcpTestSucceeded) {
    Write-Host "Port 5052 is already in use!" -ForegroundColor Yellow
    Write-Host "Checking if video server is running..." -ForegroundColor Yellow
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5052/health" -TimeoutSec 2 -ErrorAction Stop
        $health = $response.Content | ConvertFrom-Json
        Write-Host "✅ Video server is already running!" -ForegroundColor Green
        Write-Host "  Status: $($health.status)" -ForegroundColor Cyan
        Write-Host "  Model Loaded: $($health.model_loaded)" -ForegroundColor Cyan
        Write-Host "  Device: $($health.device)" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Server is ready to use!" -ForegroundColor Green
        exit 0
    } catch {
        Write-Host "⚠ Port 5052 is in use but server not responding" -ForegroundColor Yellow
        Write-Host "You may need to stop the existing process first" -ForegroundColor Yellow
        Write-Host ""
    }
}

# Check dependencies
Write-Host "Checking dependencies..." -ForegroundColor Yellow
$missingDeps = @()

try {
    python -c "import flask" 2>$null
    if ($LASTEXITCODE -ne 0) { $missingDeps += "flask" }
} catch { $missingDeps += "flask" }

try {
    python -c "import diffusers" 2>$null
    if ($LASTEXITCODE -ne 0) { $missingDeps += "diffusers" }
} catch { $missingDeps += "diffusers" }

try {
    python -c "import torch" 2>$null
    if ($LASTEXITCODE -ne 0) { $missingDeps += "torch" }
} catch { $missingDeps += "torch" }

try {
    python -c "import imageio" 2>$null
    if ($LASTEXITCODE -ne 0) { $missingDeps += "imageio" }
} catch { $missingDeps += "imageio" }

if ($missingDeps.Count -gt 0) {
    Write-Host ""
    Write-Host "⚠ Missing dependencies:" -ForegroundColor Yellow
    $missingDeps | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    Write-Host ""
    Write-Host "Install with:" -ForegroundColor Yellow
    Write-Host "  pip install -r requirements-video.txt" -ForegroundColor Cyan
    Write-Host ""
    $install = Read-Host "Install now? (y/n)"
    if ($install -eq 'y' -or $install -eq 'Y') {
        Write-Host "Installing dependencies..." -ForegroundColor Yellow
        pip install -r requirements-video.txt
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Installation failed!" -ForegroundColor Red
            exit 1
        }
        Write-Host "Dependencies installed!" -ForegroundColor Green
    } else {
        Write-Host "Please install dependencies first" -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "✅ All dependencies installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting Video Generation Server..." -ForegroundColor Cyan
Write-Host "  Port: 5052" -ForegroundColor White
Write-Host "  Model: Stable Video Diffusion (SVD)" -ForegroundColor White
Write-Host ""
Write-Host "Note: First run will download ~5GB model (10-15 minutes)" -ForegroundColor Yellow
Write-Host ""

# Start the server
Set-Location $PSScriptRoot
$serverProcess = Start-Process python -ArgumentList "local-video-server.py" -WindowStyle Normal -PassThru

Write-Host "Server started with PID: $($serverProcess.Id)" -ForegroundColor Green
Write-Host ""
Write-Host "Waiting for server to initialize..." -ForegroundColor Yellow

# Wait and check health
$maxAttempts = 30
$attempt = 0
$serverReady = $false

while ($attempt -lt $maxAttempts -and -not $serverReady) {
    Start-Sleep -Seconds 2
    $attempt++
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5052/health" -TimeoutSec 2 -ErrorAction Stop
        $health = $response.Content | ConvertFrom-Json
        Write-Host "✅ Server is running!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Server Status:" -ForegroundColor Cyan
        Write-Host "  Status: $($health.status)" -ForegroundColor White
        Write-Host "  Model Loaded: $($health.model_loaded)" -ForegroundColor White
        Write-Host "  Device: $($health.device)" -ForegroundColor White
        Write-Host ""
        
        if ($health.model_loaded) {
            Write-Host "✅ Ready to generate videos!" -ForegroundColor Green
        } else {
            Write-Host "⏳ Model is loading (first run takes 10-15 minutes)..." -ForegroundColor Yellow
            Write-Host "   Check the server window for progress" -ForegroundColor Yellow
        }
        
        $serverReady = $true
    } catch {
        Write-Host "." -NoNewline -ForegroundColor Gray
    }
}

if (-not $serverReady) {
    Write-Host ""
    Write-Host ""
    Write-Host "⚠ Server may still be starting..." -ForegroundColor Yellow
    Write-Host "Check the server window for details" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To check status manually:" -ForegroundColor Cyan
    Write-Host "  curl http://localhost:5052/health" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Server Process ID: $($serverProcess.Id)" -ForegroundColor White
Write-Host "  To stop: Close the server window" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

















