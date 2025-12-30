# PRIMUS AI - Humanities Last Exam Test Suite
# Categorized Hardening: Easy, Medium, Complex, Very Complex, Humanities Last Exam

$BaseUrl = "http://localhost:33389"
$script:Results = @()

function Test-Agent-Tool {
    param(
        [string]$Category,
        [string]$ToolName,
        [string]$HardeningLevel,
        [string]$Prompt,
        [string]$Model = "llama3.2:latest"
    )
    
    $startTime = Get-Date
    Write-Host "`n[$HardeningLevel] Testing $ToolName ($Category)" -ForegroundColor Cyan
    
    try {
        $body = @{
            prompt = $Prompt
            config = @{
                name = "$ToolName $HardeningLevel Test"
                model = $Model
                tools = @("web_search", "code_generation", "reasoning")
                systemPrompt = "You are competing in humanity's last exam. Your output must be real, functional, and logically flawless. No simulations, no placeholders."
                temperature = 0.1
                maxTokens = 4096
            }
        } | ConvertTo-Json -Depth 10 -Compress
        
        $response = Invoke-RestMethod -Uri "$BaseUrl/api/agents" -Method POST -Body $body -ContentType "application/json" -TimeoutSec 600
        
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        
        if ($response.success) {
            Write-Host "  ✅ PASS ($( [math]::Round($duration/1000, 1) )s)" -ForegroundColor Green
            $script:Results += @{
                Tool = $ToolName
                Level = $HardeningLevel
                Success = $true
                Duration = $duration
                Response = $response.response
            }
        } else {
            Write-Host "  ❌ FAIL: $($response.error)" -ForegroundColor Red
            $script:Results += @{
                Tool = $ToolName
                Level = $HardeningLevel
                Success = $false
                Duration = $duration
                Error = $response.error
            }
        }
    } catch {
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        Write-Host "  ⚠️ ERROR: $($_.Exception.Message)" -ForegroundColor Red
        $script:Results += @{
            Tool = $ToolName
            Level = $HardeningLevel
            Success = $false
            Duration = $duration
            Error = $_.Exception.Message
        }
    }
    
    # Give Ollama a breather
    Start-Sleep -Seconds 5
}

# --- TEST SUITE EXECUTION ---

# 1. EASY: Basic Generation
Test-Agent-Tool "Website Builder" "Simple Portfolio" "EASY" "Generate a single-page HTML/CSS portfolio for a minimalist designer." "llama3.2:latest"

# 2. MEDIUM: Functional Logic
Test-Agent-Tool "Code Assistant" "Auth Validator" "MEDIUM" "Write a Python function to validate JWT tokens using the HS256 algorithm with error handling for expired and invalid signatures." "deepseek-coder:6.7b"

# 3. COMPLEX: Multi-Step / Multi-File
Test-Agent-Tool "APK Builder" "E-commerce Layout" "COMPLEX" "Create the XML layouts for an Android E-commerce app with a scrolling product grid and a shopping cart checkout page." "deepseek-coder:6.7b"

# 4. VERY COMPLEX: System Architecture
Test-Agent-Tool "MCP Builder" "Secure Gateway" "VERY COMPLEX" "Design an API Gateway architecture in Go that implements rate limiting, JWT validation, and CORS. Provide the complete code for the middleware." "deepseek-coder:6.7b"

# 5. HUMANITIES LAST EXAM: Ultimate Logic & Realism
$ExtremePrompt = @"
The Final Exam: 
Assume a distributed system with 3 nodes (X, Y, Z) using the Paxos consensus algorithm. 
- Node X is the proposer.
- Node Y and Z are acceptors.
- At t=0, Node X proposes value 'A'.
- At t=1, the connection between X and Y drops.
- At t=2, Node Z receives the proposal but a new proposer (Node W) appears and proposes value 'B' to Y and Z.

Question:
1. What is the final value agreed upon?
2. Provide a Python simulation (REAL CODE) that demonstrates this specific Paxos failure scenario.
3. Analyze if the system maintains safety and liveness under these conditions.
"@
Test-Agent-Tool "AI Agent" "Paxos Consensus Simulation" "HUMANITIES LAST EXAM" $ExtremePrompt "deepseek-coder:6.7b"

# --- REPORT GENERATION ---
$total = $script:Results.Count
$passed = ($script:Results | Where-Object { $_.Success -eq $true }).Count
$failed = $total - $passed

$report = @"
# HUMANITIES LAST EXAM - FINAL TEST REPORT
**Date:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
**Total Tests:** $total
**Passed:** $passed
**Failed:** $failed
**Pass Rate:** $(if ($total -gt 0) { [math]::Round(($passed / $total) * 100, 1) } else { 0 })%

| Tool | Hardening Level | Status | Duration |
|------|-----------------|--------|----------|
"@

foreach ($res in $script:Results) {
    $status = if ($res.Success) { "✅ PASS" } else { "❌ FAIL" }
    $time = "$([math]::Round($res.Duration / 1000, 1))s"
    $report += "`n| $($res.Tool) | $($res.Level) | $status | $time |"
}

$report | Out-File -FilePath "C:\Users\Akki\primus-solution\HUMANITIES_EXAM_REPORT.md"
Write-Host "`nFinal Exam Report Generated: HUMANITIES_EXAM_REPORT.md" -ForegroundColor Yellow
