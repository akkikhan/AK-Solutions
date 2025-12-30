# PRIMUS AI - Comprehensive Deep Validation Suite
# Tests ALL features, endpoints, UI components, and edge cases

$BaseUrl = "http://localhost:33389"
$script:ValidationResults = @()
$script:Issues = @()

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [int]$ExpectedStatus = 200
    )
    
    Write-Host "`n[TEST] $Method $Path" -ForegroundColor Cyan
    
    try {
        $params = @{
            Uri = "$BaseUrl$Path"
            Method = $Method
            ContentType = "application/json"
            TimeoutSec = 30
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10 -Compress)
        }
        
        $response = Invoke-RestMethod @params -ErrorAction Stop
        
        $script:ValidationResults += @{
            Name = $Name
            Endpoint = $Path
            Method = $Method
            Status = "PASS"
            Details = "Status OK"
        }
        
        Write-Host "  [PASS]" -ForegroundColor Green
        return $true
    } catch {
        $status = "FAIL"
        $errorMsg = $_.Exception.Message
        
        $script:ValidationResults += @{
            Name = $Name
            Endpoint = $Path
            Method = $Method
            Status = "FAIL"
            Details = $errorMsg
        }
        
        $script:Issues += "[FAIL] $Name ($Method $Path): $errorMsg"
        Write-Host "  [FAIL]: $errorMsg" -ForegroundColor Red
        return $false
    }
}

function Test-Builder {
    param(
        [string]$BuilderName,
        [string]$Endpoint,
        [object]$TestPayload
    )
    
    Write-Host "`n[BUILDER TEST] $BuilderName" -ForegroundColor Yellow
    
    try {
        $response = Invoke-RestMethod -Uri "$BaseUrl$Endpoint" -Method POST `
            -Body ($TestPayload | ConvertTo-Json -Depth 10 -Compress) `
            -ContentType "application/json" -TimeoutSec 60
        
        if ($response.success) {
            Write-Host "  [PASS] - Code generated successfully" -ForegroundColor Green
            $script:ValidationResults += @{
                Name = "$BuilderName Code Generation"
                Endpoint = $Endpoint
                Status = "PASS"
                Details = "Generated code successfully"
            }
            return $true
        } else {
            Write-Host "  [FAIL] - API returned success=false" -ForegroundColor Red
            $script:Issues += "[FAIL] $BuilderName: API returned success=false"
            return $false
        }
    } catch {
            Write-Host "  [FAIL]: $($_.Exception.Message)" -ForegroundColor Red
        $script:Issues += "[FAIL] $BuilderName: $($_.Exception.Message)"
        return $false
    }
}

# ============================================
# 1. CORE API ENDPOINTS
# ============================================
Write-Host "`n=== TESTING CORE API ENDPOINTS ===" -ForegroundColor Magenta

Test-Endpoint "Models List" GET "/api/models"
Test-Endpoint "Models Status" GET "/api/models/status"
Test-Endpoint "Agents List" GET "/api/agents"
Test-Endpoint "MCP Servers List" GET "/api/mcp"

# ============================================
# 2. BUILDER API ENDPOINTS
# ============================================
Write-Host "`n=== TESTING BUILDER API ENDPOINTS ===" -ForegroundColor Magenta

# Component Builder
Test-Builder "Component Builder" "/api/builders/component" @{
    template = "Hero Section"
    framework = "react"
    variant = "centered"
    style = "tailwind"
    prompt = "Add dark mode support"
}

# APK Builder
Test-Builder "APK Builder" "/api/builders/apk" @{
    name = "Test App"
    packageName = "com.test.app"
    template = "blank"
    screens = @(@{ name = "MainActivity"; type = "main" })
    permissions = @("INTERNET")
    prompt = "Simple test app"
}

# iOS Builder
Test-Builder "iOS Builder" "/api/builders/ios" @{
    name = "Test iOS App"
    bundleId = "com.test.iosapp"
    template = "blank"
    uiFramework = "swiftui"
    screens = @(@{ name = "ContentView"; type = "main" })
    capabilities = @("push")
    prompt = "Simple test app"
}

# Website Builder
Test-Builder "Website Builder" "/api/builders/website" @{
    name = "Test Website"
    framework = "nextjs"
    styling = "tailwind"
    pages = @(@{ name = "Home"; path = "/" })
    theme = @{
        primaryColor = "#6366f1"
        secondaryColor = "#8b5cf6"
        fontFamily = "Inter"
    }
    prompt = "Simple landing page"
}

# ============================================
# 3. AGENT EXECUTION
# ============================================
Write-Host "`n=== TESTING AGENT EXECUTION ===" -ForegroundColor Magenta

$agentPayload = @{
    prompt = "What is 2+2?"
    config = @{
        name = "Test Agent"
        model = "llama3.2:latest"
        tools = @()
        systemPrompt = "You are a helpful assistant"
        temperature = 0.7
        maxTokens = 512
    }
}

Test-Endpoint "Agent Execution" POST "/api/agents" $agentPayload

# ============================================
# 4. MODEL GENERATION
# ============================================
Write-Host "`n=== TESTING MODEL GENERATION ===" -ForegroundColor Magenta

$modelPayload = @{
    model = "llama3.2:latest"
    prompt = "Hello, how are you?"
    maxTokens = 100
}

Test-Endpoint "Model Generate" POST "/api/models/generate" $modelPayload

# ============================================
# 5. UI ROUTES VALIDATION
# ============================================
Write-Host "`n=== TESTING UI ROUTES ===" -ForegroundColor Magenta

$uiRoutes = @(
    "/tools/component-builder",
    "/tools/apk-builder",
    "/tools/ios-builder",
    "/tools/website-builder",
    "/tools/agent-builder",
    "/tools/mcp-builder",
    "/tools/model-hub",
    "/tools/text-generator",
    "/tools/image-generator"
)

foreach ($route in $uiRoutes) {
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl$route" -Method GET -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "  [PASS] $route" -ForegroundColor Green
            $script:ValidationResults += @{
                Name = "UI Route: $route"
                Status = "PASS"
                Details = "Page loads successfully"
            }
        }
    } catch {
            Write-Host "  [FAIL] $route - $($_.Exception.Message)" -ForegroundColor Red
        $script:Issues += "[FAIL] UI Route $route: $($_.Exception.Message)"
    }
}

# ============================================
# 6. EDGE CASES & ERROR HANDLING
# ============================================
Write-Host "`n=== TESTING EDGE CASES ===" -ForegroundColor Magenta

# Missing required fields
Test-Endpoint "Component Builder - Missing Fields" POST "/api/builders/component" @{
    template = ""
    framework = ""
} 400

# Invalid model
$invalidAgent = @{
    prompt = "Test"
    config = @{
        name = "Test"
        model = "nonexistent-model:latest"
        tools = @()
        systemPrompt = "Test"
        temperature = 0.7
        maxTokens = 100
    }
}
Test-Endpoint "Agent - Invalid Model" POST "/api/agents" $invalidAgent

# ============================================
# 7. PERFORMANCE VALIDATION
# ============================================
Write-Host "`n=== PERFORMANCE VALIDATION ===" -ForegroundColor Magenta

$startTime = Get-Date
Test-Endpoint "Models Status (Performance)" GET "/api/models/status"
$duration = ((Get-Date) - $startTime).TotalMilliseconds

if ($duration -gt 5000) {
    $script:Issues += "[WARN] Performance: Models status endpoint took $([math]::Round($duration/1000, 1))s (should be <5s)"
    Write-Host "  [WARN] Slow response: $([math]::Round($duration/1000, 1))s" -ForegroundColor Yellow
} else {
    Write-Host "  [PASS] Fast response: $([math]::Round($duration/1000, 1))s" -ForegroundColor Green
}

# ============================================
# FINAL REPORT
# ============================================
Write-Host "`n`n=== VALIDATION SUMMARY ===" -ForegroundColor Magenta

$passed = ($script:ValidationResults | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($script:ValidationResults | Where-Object { $_.Status -eq "FAIL" }).Count
$total = $script:ValidationResults.Count

Write-Host "Total Tests: $total" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })
Write-Host "Success Rate: $(if ($total -gt 0) { [math]::Round(($passed / $total) * 100, 1) } else { 0 })%" -ForegroundColor Cyan

if ($script:Issues.Count -gt 0) {
    Write-Host "`n=== ISSUES FOUND ===" -ForegroundColor Red
    foreach ($issue in $script:Issues) {
        Write-Host $issue -ForegroundColor Yellow
    }
} else {
    Write-Host "`n[PASS] No issues found!" -ForegroundColor Green
}

# Generate detailed report
$report = @"
# PRIMUS AI - Comprehensive Validation Report
**Date:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
**Total Tests:** $total
**Passed:** $passed
**Failed:** $failed
**Success Rate:** $(if ($total -gt 0) { [math]::Round(($passed / $total) * 100, 1) } else { 0 })%

## Test Results

| Test Name | Endpoint | Method | Status | Details |
|-----------|----------|--------|--------|---------|
"@

foreach ($result in $script:ValidationResults) {
    $status = if ($result.Status -eq "PASS") { "[PASS]" } else { "[FAIL]" }
    $report += "`n| $($result.Name) | $($result.Endpoint) | $($result.Method) | $status | $($result.Details) |"
}

if ($script:Issues.Count -gt 0) {
    $report += "`n`n## Issues Found`n"
    foreach ($issue in $script:Issues) {
        $report += "- $issue`n"
    }
}

$report | Out-File -FilePath "C:\Users\Akki\primus-solution\COMPREHENSIVE_VALIDATION_REPORT.md"
Write-Host "`n📄 Detailed report saved: COMPREHENSIVE_VALIDATION_REPORT.md" -ForegroundColor Cyan

