# PRIMUS AI - Hardcore E2E Test Suite
# Scenario: "Last Humanity Exam Level"
# Testing: Builders, Agents, MCP, and All Models

$BaseUrl = "http://localhost:33389"
$script:Results = @()

function Test-Feature {
    param(
        [string]$Category,
        [string]$Feature,
        [string]$Complexity,
        [string]$Model,
        [string]$Prompt,
        [string]$Scenario
    )
    
    $startTime = Get-Date
    Write-Host "`n[$Complexity] Testing $Category | $Feature ($Model)" -ForegroundColor Cyan
    Write-Host "  Scenario: $Scenario" -ForegroundColor Gray
    
    try {
        # Determine the endpoint based on category
        $endpoint = "/api/agents" # Default to agents for complex logic
        
        $body = @{
            prompt = $Prompt
            config = @{
                name = "$Feature Test"
                model = $Model
                tools = @("web_search", "code_generation", "reasoning")
                systemPrompt = "You are a master AI agent facing the final exam of humanity. Your logic must be flawless, your code must be production-ready, and your analysis must be deep."
                temperature = 0.2
                maxTokens = 4096
            }
        } | ConvertTo-Json -Depth 10 -Compress
        
        $response = Invoke-RestMethod -Uri "$BaseUrl$endpoint" -Method POST -Body $body -ContentType "application/json" -TimeoutSec 300
        
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        
        if ($response.success) {
            Write-Host "  PASS ($( [math]::Round($duration/1000, 1) )s)" -ForegroundColor Green
            $script:Results += @{
                Category = $Category
                Feature = $Feature
                Complexity = $Complexity
                Model = $Model
                Success = $true
                Duration = $duration
                Response = $response.response
            }
        } else {
            Write-Host "  FAIL: $($response.error)" -ForegroundColor Red
            $script:Results += @{
                Category = $Category
                Feature = $Feature
                Complexity = $Complexity
                Model = $Model
                Success = $false
                Duration = $duration
                Error = $response.error
            }
        }
    } catch {
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
        $script:Results += @{
            Category = $Category
            Feature = $Feature
            Complexity = $Complexity
            Model = $Model
            Success = $false
            Duration = $duration
            Error = $_.Exception.Message
        }
    }
}

# --- TEST SCENARIOS ---

# 1. EASY SCENARIOS (Warm-up)
Test-Feature "Website Builder" "Basic Portfolio" "EASY" "llama3.2:latest" "Create a single page portfolio website for a photographer with a gallery and contact form." "Simple static generation"

# 2. MEDIUM SCENARIOS (Real-world)
Test-Feature "APK Builder" "E-commerce App" "MEDIUM" "mistral:latest" "Generate a multi-screen Android app for a coffee shop. Include a menu, cart, and stripe integration." "Service integration & UI flow"

# 3. HARD SCENARIOS (Complex Logic)
Test-Feature "Agent Builder" "Quantum Computing Researcher" "HARD" "deepseek-coder:6.7b" "Explain the Shor's algorithm and provide a Python implementation using Qiskit. Then, analyze its impact on modern RSA encryption." "Scientific analysis & code"

# 4. COMPLEX SCENARIOS (Last Humanity Exam Level)
$ComplexPrompt = @"
Design a Multi-Component Platform (MCP) architecture for a decentralized autonomous organization (DAO).
The system must include:
1. A governance engine using smart contracts.
2. A frontend dashboard built with Next.js and Framer Motion.
3. A backend microservice for real-time proposal tracking using WebSockets.
4. An AI agent integration that analyzes proposal sentiment before voting.

Provide the full architecture diagram in ASCII, the Next.js component for the dashboard, and the Python code for the sentiment analysis agent.
"@
Test-Feature "MCP Builder" "DAO Governance Platform" "COMPLEX" "codellama:7b" $ComplexPrompt "Architectural design & multi-language code generation"

# 5. EXTREME SCENARIO (Dead End Hard)
$ExtremePrompt = @"
Solve the following logic puzzle:
In a futuristic society, 5 AI agents (A, B, C, D, E) are assigned to manage a city's resources.
- Agent A only tells the truth on Mondays.
- Agent B lies whenever Agent A tells the truth.
- Agent C only speaks when Agent D is offline.
- Agent D is offline whenever Agent B lies.
- Agent E manages the power grid and only activates it if more than 2 agents agree.

It is Monday. Agent A says: 'The city needs more power.'
Agent B says: 'Agent A is lying.'
Agent C says: 'We should activate the power grid.'
Agent D says: 'I am online.'

Identify: 
1. Which agents are lying and which are telling the truth?
2. Is Agent D actually online?
3. Should Agent E activate the power grid?
Provide a step-by-step logical proof.
"@
Test-Feature "AI Agent" "Logic Puzzle Solver" "EXTREME" "llama3.2:latest" $ExtremePrompt "Pure logic & reasoning under constraints"

# --- FINAL REPORT GENERATION ---

$passed = ($script:Results | Where-Object { $_.Success -eq $true }).Count
$failed = ($script:Results | Where-Object { $_.Success -eq $false }).Count
$total = $script:Results.Count

Write-Host "`n--- FINAL HARDCORE TEST RESULTS ---"
Write-Host "Total Tests: $total"
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })

$report = @"
# PRIMUS AI - Hardcore E2E Test Report
**Scenario:** Last Humanity Exam Level Testing
**Date:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Executive Summary
| Metric | Value |
|--------|-------|
| **Total Tests** | $total |
| **Pass Rate** | $(if ($total -gt 0) { [math]::Round(($passed / $total) * 100, 1) } else { 0 })% |
| **Failures** | $failed |
| **Avg. Response Time** | $(if ($total -gt 0) { [math]::Round(($script:Results | Measure-Object -Property Duration -Average).Average / 1000, 1) } else { 0 })s |

## Test Matrix
| Category | Feature | Complexity | Model | Status | Time |
|----------|---------|------------|-------|--------|------|
"@

foreach ($res in $script:Results) {
    $status = if ($res.Success) { "✅ PASS" } else { "❌ FAIL" }
    $time = "$([math]::Round($res.Duration / 1000, 1))s"
    $report += "`n| $($res.Category) | $($res.Feature) | $($res.Complexity) | $($res.Model) | $status | $time |"
}

$report += "`n`n## Detailed Analysis"
foreach ($res in $script:Results) {
    $report += "`n### [$($res.Complexity)] $($res.Category): $($res.Feature)"
    if ($res.Success) {
        $report += "`n**Response Snippet:**`n"
        $snippet = $res.Response.ToString().Substring(0, [Math]::Min(500, $res.Response.ToString().Length))
        $report += "````text`n$snippet...`n````"
    } else {
        $report += "`n**Error:** $($res.Error)"
    }
    $report += "`n---"
}

$report | Out-File -FilePath "C:\Users\Akki\primus-solution\HARDCORE_TEST_REPORT.md"
Write-Host "`nHardcore test report generated: HARDCORE_TEST_REPORT.md" -ForegroundColor Yellow

