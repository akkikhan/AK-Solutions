# Primus Solutions - Start All Local AI Services
# This script starts all local AI services for 100% offline operation

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PRIMUS SOLUTIONS - LOCAL AI SERVICES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Ollama is running
Write-Host "[1/4] Checking Ollama..." -ForegroundColor Yellow
$ollamaRunning = Test-NetConnection -ComputerName localhost -Port 11434 -WarningAction SilentlyContinue -ErrorAction SilentlyContinue
if ($ollamaRunning.TcpTestSucceeded) {
    Write-Host "  Ollama is running on port 11434" -ForegroundColor Green
} else {
    Write-Host "  Starting Ollama..." -ForegroundColor Yellow
    Start-Process "ollama" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 2
    Write-Host "  Ollama started" -ForegroundColor Green
}

# Start Local TTS Server
Write-Host ""
Write-Host "[2/4] Starting Local TTS Server (port 5050)..." -ForegroundColor Yellow
$ttsJob = Start-Job -ScriptBlock {
    Set-Location $using:PSScriptRoot
    python local-tts-server.py
}
Start-Sleep -Seconds 2
Write-Host "  TTS Server started (pyttsx3)" -ForegroundColor Green

# Start Local Stable Diffusion Server
Write-Host ""
Write-Host "[3/4] Starting Local Stable Diffusion Server (port 5051)..." -ForegroundColor Yellow
Write-Host "  Note: First run will download the model (~4GB)" -ForegroundColor DarkYellow
$sdJob = Start-Job -ScriptBlock {
    Set-Location $using:PSScriptRoot
    python local-sd-server.py
}
Start-Sleep -Seconds 3
Write-Host "  SD Server started" -ForegroundColor Green

# Start Local Video Generation Server
Write-Host ""
Write-Host "[4/4] Starting Local Video Generation Server (port 5052)..." -ForegroundColor Yellow
Write-Host "  Note: First run will download Stable Video Diffusion model (~5GB)" -ForegroundColor DarkYellow
Write-Host "  This may take 10-15 minutes on first run" -ForegroundColor DarkYellow
$videoJob = Start-Job -ScriptBlock {
    Set-Location $using:PSScriptRoot
    python local-video-server.py
}
Start-Sleep -Seconds 3
Write-Host "  Video Server started" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ALL LOCAL SERVICES STARTED!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Services running:" -ForegroundColor White
Write-Host "  - Ollama (Text/Code): http://localhost:11434" -ForegroundColor Cyan
Write-Host "  - TTS Server:         http://localhost:5050" -ForegroundColor Cyan
Write-Host "  - SD Server:          http://localhost:5051" -ForegroundColor Cyan
Write-Host "  - Video Server:       http://localhost:5052" -ForegroundColor Cyan
Write-Host ""
Write-Host "All AI generation is now 100% LOCAL - no external APIs!" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow

# Keep script running
try {
    while ($true) {
        Start-Sleep -Seconds 60
    }
} finally {
    Write-Host "Stopping services..." -ForegroundColor Yellow
    Stop-Job $ttsJob -ErrorAction SilentlyContinue
    Stop-Job $sdJob -ErrorAction SilentlyContinue
    Stop-Job $videoJob -ErrorAction SilentlyContinue
    Remove-Job $ttsJob -ErrorAction SilentlyContinue
    Remove-Job $sdJob -ErrorAction SilentlyContinue
    Remove-Job $videoJob -ErrorAction SilentlyContinue
}




