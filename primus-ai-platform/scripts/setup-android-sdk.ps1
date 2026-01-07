# Android SDK Setup Script for APK Builder
# This script downloads and sets up Android SDK Command Line Tools

$ErrorActionPreference = "Stop"

Write-Host "=== Android SDK Setup ===" -ForegroundColor Cyan

$sdkRoot = "$env:LOCALAPPDATA\Android\Sdk"
$sdkManager = "$sdkRoot\cmdline-tools\latest\bin\sdkmanager.bat"
$platformTools = "$sdkRoot\platform-tools"
$buildTools = "$sdkRoot\build-tools"

# Check if SDK already exists
if (Test-Path $sdkRoot) {
    Write-Host "Android SDK found at: $sdkRoot" -ForegroundColor Green
    
    if (Test-Path $sdkManager) {
        Write-Host "SDK Manager found. Checking packages..." -ForegroundColor Yellow
        & $sdkManager --list | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Android SDK is ready!" -ForegroundColor Green
            exit 0
        }
    }
}

Write-Host "Android SDK not found. Setting up..." -ForegroundColor Yellow

# Create SDK directory
New-Item -ItemType Directory -Force -Path $sdkRoot | Out-Null

# Download Android SDK Command Line Tools
$toolsUrl = "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip"
$toolsZip = "$env:TEMP\android-commandlinetools.zip"
$toolsExtract = "$env:TEMP\android-tools"

Write-Host "Downloading Android SDK Command Line Tools..." -ForegroundColor Cyan
try {
    Invoke-WebRequest -Uri $toolsUrl -OutFile $toolsZip -UseBasicParsing
    Write-Host "Download complete!" -ForegroundColor Green
} catch {
    Write-Host "Failed to download SDK tools: $_" -ForegroundColor Red
    Write-Host "Please download manually from: https://developer.android.com/studio#command-tools" -ForegroundColor Yellow
    exit 1
}

# Extract tools
Write-Host "Extracting tools..." -ForegroundColor Cyan
Expand-Archive -Path $toolsZip -DestinationPath $toolsExtract -Force

# Move to SDK directory
$cmdlineTools = "$sdkRoot\cmdline-tools\latest"
New-Item -ItemType Directory -Force -Path $cmdlineTools | Out-Null
Move-Item -Path "$toolsExtract\cmdline-tools\*" -Destination $cmdlineTools -Force

# Cleanup
Remove-Item $toolsZip -Force
Remove-Item $toolsExtract -Recurse -Force

# Set environment variables
Write-Host "Setting environment variables..." -ForegroundColor Cyan
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdkRoot, "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $sdkRoot, "User")
$env:ANDROID_HOME = $sdkRoot
$env:ANDROID_SDK_ROOT = $sdkRoot

# Add to PATH
$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($currentPath -notlike "*$platformTools*") {
    [Environment]::SetEnvironmentVariable("Path", "$currentPath;$platformTools", "User")
    $env:Path += ";$platformTools"
}

Write-Host "Installing required packages..." -ForegroundColor Cyan
Write-Host "This may take several minutes..." -ForegroundColor Yellow

# Accept licenses and install packages
$packages = @(
    "platform-tools",
    "build-tools;34.0.0",
    "platforms;android-34",
    "cmdline-tools;latest"
)

foreach ($package in $packages) {
    Write-Host "Installing $package..." -ForegroundColor Cyan
    & $sdkManager $package --sdk_root=$sdkRoot
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install $package" -ForegroundColor Red
    }
}

Write-Host "`n=== Android SDK Setup Complete ===" -ForegroundColor Green
Write-Host "SDK Location: $sdkRoot" -ForegroundColor Cyan
Write-Host "`nPlease restart your terminal or run:" -ForegroundColor Yellow
Write-Host '  $env:ANDROID_HOME = "' + $sdkRoot + '"' -ForegroundColor White
Write-Host '  $env:Path += ";' + $platformTools + '"' -ForegroundColor White











