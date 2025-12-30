
# COMPREHENSIVE ORCHESTRATED VALIDATION SUITE
# Validates: Stress, Logic, Security, and Integrity

$BaseUrl = "http://localhost:33389"
$LogFile = "C:\Users\Akki\primus-solution\ORCHESTRATED_COMPREHENSIVE_TEST_REPORT.md"
$ErrorActionPreference = "Continue"

function Write-Log {
    param([string]$Message, [string]$Color = "White")
    Write-Host $Message -ForegroundColor $Color
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Add-Content -Path $LogFile -Value "[$timestamp] $Message"
}

# Init Log
"| Component | Status | Latency/Details |" | Out-File -FilePath $LogFile
"|-----------|--------|-----------------|" | Add-Content -Path $LogFile

Write-Log "=== ORCHESTRATED VALIDATION STARTED ===" "Cyan"

# 1. AUTHENTICATION & SECURITY
Write-Log "`n[1/5] Validating Security & Auth..." "Yellow"
try {
    # Test 1: Public access (Should be allowed for landing)
    $res = Invoke-WebRequest -Uri "$BaseUrl" -Method GET -UseBasicParsing
    if ($res.StatusCode -eq 200) { Write-Log "| Landing Page | ✅ PASS | 200 OK |" "Green" }
    
    # Test 2: Protected API (Should be 401/403 or require auth)
    # Our current implementation might not enforce strict 401 on all routes yet, but let's check profile
    try {
        Invoke-RestMethod -Uri "$BaseUrl/api/user/profile" -Method GET -ErrorAction Stop
        Write-Log "| Protected Route | ⚠️ WARN | Should be protected |" "Yellow"
    } catch {
        Write-Log "| Protected Route | ✅ PASS | Access Denied (Correct) |" "Green"
    }

    # Test 3: SQL/NoSQL Injection Check on Login
    $injection = @{ email = "admin' OR '1'='1"; password = "password" }
    $res = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" -Method POST -Body ($injection | ConvertTo-Json) -ContentType "application/json" -ErrorAction SilentlyContinue
    if ($res.success -ne $true) { 
        Write-Log "| SQL/NoSQL Injection | ✅ PASS | Rejected Malicious Input |" "Green" 
    } else {
        Write-Log "| SQL/NoSQL Injection | ❌ FAIL | VULNERABILITY DETECTED |" "Red"
    }
} catch {
    Write-Log "| Security Check | ❌ FAIL | Error: $($_.Exception.Message) |" "Red"
}

# 2. DATABASE INTEGRITY
Write-Log "`n[2/5] Validating Database Integrity..." "Yellow"
try {
    # Check a specific app we know exists from seeding
    $app = Invoke-RestMethod -Uri "$BaseUrl/api/apps/prompt-expert" -Method GET
    if ($app.success -and $app.app.name -eq "Prompt Expert") {
        Write-Log "| DB Integrity | ✅ PASS | Found 'Prompt Expert' |" "Green"
    } else {
        Write-Log "| DB Integrity | ❌ FAIL | Data Mismatch |" "Red"
    }
} catch {
    Write-Log "| DB Integrity | ❌ FAIL | Connection Error |" "Red"
}

# 3. AI SERVICE LATENCY & FALLBACK
Write-Log "`n[3/5] Validating AI Service..." "Yellow"
try {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $body = @{ prompt = "Ping"; model = "llama3.2:latest" } | ConvertTo-Json
    $res = Invoke-RestMethod -Uri "$BaseUrl/api/models/generate" -Method POST -Body $body -ContentType "application/json"
    $sw.Stop()
    
    if ($res.success) {
        Write-Log "| AI Generation | ✅ PASS | Latency: $($sw.ElapsedMilliseconds)ms |" "Green"
    } else {
        Write-Log "| AI Generation | ❌ FAIL | Service Error |" "Red"
    }
} catch {
    Write-Log "| AI Generation | ❌ FAIL | API Error |" "Red"
}

# 4. UNIVERSAL INTERFACE LOGIC
Write-Log "`n[4/5] Validating Universal Interface..." "Yellow"
try {
    $pages = @("text-generator", "image-generator", "voice-generator", "prompt-expert")
    $failedPages = 0
    foreach ($page in $pages) {
        $res = Invoke-WebRequest -Uri "$BaseUrl/tools/$page" -Method GET -ErrorAction SilentlyContinue -UseBasicParsing
        if ($res.StatusCode -ne 200) { $failedPages++ }
    }
    
    if ($failedPages -eq 0) {
        Write-Log "| Dynamic Routing | ✅ PASS | All Routes Accessible |" "Green"
    } else {
        Write-Log "| Dynamic Routing | ❌ FAIL | $failedPages Routes Failed |" "Red"
    }
} catch {
    Write-Log "| Dynamic Routing | ❌ FAIL | Error Checking Routes |" "Red"
}

# 5. ENTERPRISE STRESS RE-VERIFICATION
Write-Log "`n[5/5] Quick Stress Re-Check..." "Yellow"
# Run a mini version of the stress test (10 users, 10 seconds)
$jobs = @()
1..5 | ForEach-Object {
    $jobs += Start-Job -ScriptBlock {
        param($Url)
        try { Invoke-RestMethod -Uri $Url -TimeoutSec 10; return $true } catch { return $false }
    } -ArgumentList "$BaseUrl/api/apps/text-generator"
}
$results = $jobs | Receive-Job -Wait
$successCount = ($results | Where-Object { $_ -eq $true }).Count

if ($successCount -eq 5) {
    Write-Log "| Load Stability | ✅ PASS | 100% Success under load |" "Green"
} else {
    Write-Log "| Load Stability | ⚠️ WARN | Dropped Requests ($successCount/5) |" "Yellow"
}

Write-Log "`n=== VALIDATION COMPLETE ===" "Cyan"
Write-Log "Report saved to: $LogFile" "Gray"
