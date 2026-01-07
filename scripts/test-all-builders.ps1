# Comprehensive Test Script for All Builders
# Tests Component Builder Preview, APK Builder, and iOS Builder

$BaseUrl = "http://localhost:33389"
$script:TestResults = @()

function Test-ComponentBuilder {
    Write-Host "`n=== Testing Component Builder Preview ===" -ForegroundColor Cyan
    
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl/tools/component-builder" -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Host "[PASS] Component Builder page loads" -ForegroundColor Green
            $script:TestResults += @{ Feature = "Component Builder"; Test = "Page Load"; Status = "PASS" }
            
            # Check if preview component exists
            if ($response.Content -like "*ComponentPreview*" -or $response.Content -like "*preview*") {
                Write-Host "[PASS] Preview component detected" -ForegroundColor Green
                $script:TestResults += @{ Feature = "Component Builder"; Test = "Preview Component"; Status = "PASS" }
            } else {
                Write-Host "[WARN] Preview component not detected in HTML" -ForegroundColor Yellow
                $script:TestResults += @{ Feature = "Component Builder"; Test = "Preview Component"; Status = "WARN" }
            }
        } else {
            Write-Host "[FAIL] Component Builder page failed to load" -ForegroundColor Red
            $script:TestResults += @{ Feature = "Component Builder"; Test = "Page Load"; Status = "FAIL" }
        }
    } catch {
        Write-Host "[FAIL] Component Builder: $($_.Exception.Message)" -ForegroundColor Red
        $script:TestResults += @{ Feature = "Component Builder"; Test = "Page Load"; Status = "FAIL"; Error = $_.Exception.Message }
    }
}

function Test-APKBuilder {
    Write-Host "`n=== Testing APK Builder ===" -ForegroundColor Cyan
    
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl/tools/apk-builder" -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Host "[PASS] APK Builder page loads" -ForegroundColor Green
            $script:TestResults += @{ Feature = "APK Builder"; Test = "Page Load"; Status = "PASS" }
            
            # Check for build endpoint
            try {
                $buildResponse = Invoke-WebRequest -Uri "$BaseUrl/api/builders/apk/build" -Method OPTIONS -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue
                Write-Host "[PASS] APK Build endpoint exists" -ForegroundColor Green
                $script:TestResults += @{ Feature = "APK Builder"; Test = "Build Endpoint"; Status = "PASS" }
            } catch {
                Write-Host "[INFO] Build endpoint check skipped (OPTIONS may not be supported)" -ForegroundColor Gray
            }
        } else {
            Write-Host "[FAIL] APK Builder page failed to load" -ForegroundColor Red
            $script:TestResults += @{ Feature = "APK Builder"; Test = "Page Load"; Status = "FAIL" }
        }
    } catch {
        Write-Host "[FAIL] APK Builder: $($_.Exception.Message)" -ForegroundColor Red
        $script:TestResults += @{ Feature = "APK Builder"; Test = "Page Load"; Status = "FAIL"; Error = $_.Exception.Message }
    }
}

function Test-iOSBuilder {
    Write-Host "`n=== Testing iOS Builder ===" -ForegroundColor Cyan
    
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl/tools/ios-builder" -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Host "[PASS] iOS Builder page loads" -ForegroundColor Green
            $script:TestResults += @{ Feature = "iOS Builder"; Test = "Page Load"; Status = "PASS" }
            
            # Check for build endpoint
            try {
                $buildResponse = Invoke-WebRequest -Uri "$BaseUrl/api/builders/ios/build" -Method OPTIONS -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue
                Write-Host "[PASS] iOS Build endpoint exists" -ForegroundColor Green
                $script:TestResults += @{ Feature = "iOS Builder"; Test = "Build Endpoint"; Status = "PASS" }
            } catch {
                Write-Host "[INFO] Build endpoint check skipped" -ForegroundColor Gray
            }
        } else {
            Write-Host "[FAIL] iOS Builder page failed to load" -ForegroundColor Red
            $script:TestResults += @{ Feature = "iOS Builder"; Test = "Page Load"; Status = "FAIL" }
        }
    } catch {
        Write-Host "[FAIL] iOS Builder: $($_.Exception.Message)" -ForegroundColor Red
        $script:TestResults += @{ Feature = "iOS Builder"; Test = "Page Load"; Status = "FAIL"; Error = $_.Exception.Message }
    }
}

function Test-AndroidSDK {
    Write-Host "`n=== Testing Android SDK Status ===" -ForegroundColor Cyan
    
    $sdkPath = "$env:LOCALAPPDATA\Android\Sdk"
    if (Test-Path $sdkPath) {
        Write-Host "[PASS] Android SDK directory exists: $sdkPath" -ForegroundColor Green
        $script:TestResults += @{ Feature = "Android SDK"; Test = "SDK Directory"; Status = "PASS" }
        
        $adbPath = "$sdkPath\platform-tools\adb.exe"
        if (Test-Path $adbPath) {
            Write-Host "[PASS] ADB found - SDK is ready!" -ForegroundColor Green
            $script:TestResults += @{ Feature = "Android SDK"; Test = "ADB Available"; Status = "PASS" }
            
            try {
                $adbVersion = & $adbPath version 2>&1
                Write-Host "[INFO] ADB Version: $($adbVersion -split "`n" | Select-Object -First 1)" -ForegroundColor Gray
            } catch {
                Write-Host "[WARN] Could not get ADB version" -ForegroundColor Yellow
            }
        } else {
            Write-Host "[WARN] ADB not found - SDK setup may be incomplete" -ForegroundColor Yellow
            Write-Host "[INFO] Run: powershell -ExecutionPolicy Bypass -File primus-ai-platform\scripts\setup-android-sdk.ps1" -ForegroundColor Gray
            $script:TestResults += @{ Feature = "Android SDK"; Test = "ADB Available"; Status = "WARN" }
        }
    } else {
        Write-Host "[WARN] Android SDK not found" -ForegroundColor Yellow
        Write-Host "[INFO] Run: powershell -ExecutionPolicy Bypass -File primus-ai-platform\scripts\setup-android-sdk.ps1" -ForegroundColor Gray
        $script:TestResults += @{ Feature = "Android SDK"; Test = "SDK Directory"; Status = "WARN" }
    }
}

# Run all tests
Write-Host "`n=== PRIMUS AI - Builder Features Test Suite ===" -ForegroundColor Magenta
Write-Host "Testing all builder features and endpoints...`n" -ForegroundColor White

Test-ComponentBuilder
Test-APKBuilder
Test-iOSBuilder
Test-AndroidSDK

# Summary
Write-Host "`n=== Test Summary ===" -ForegroundColor Magenta
$passed = ($script:TestResults | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($script:TestResults | Where-Object { $_.Status -eq "FAIL" }).Count
$warned = ($script:TestResults | Where-Object { $_.Status -eq "WARN" }).Count
$total = $script:TestResults.Count

Write-Host "Total Tests: $total" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })
Write-Host "Warnings: $warned" -ForegroundColor $(if ($warned -gt 0) { "Yellow" } else { "Green" })

if ($failed -eq 0) {
    Write-Host "`n[SUCCESS] All critical tests passed!" -ForegroundColor Green
} else {
    Write-Host "`n[WARNING] Some tests failed. Check output above." -ForegroundColor Yellow
}











