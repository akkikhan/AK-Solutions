# PRIMUS AI - Agent Builder & MCP Builder Test Suite
# Comprehensive testing across Easy, Medium, Hard, Complex levels

$BaseUrl = "http://localhost:33389"
$script:Results = @()

function Test-Agent {
    param(
        [string]$Level,
        [string]$AgentName,
        [string]$Model,
        [array]$Tools,
        [string]$SystemPrompt,
        [string]$Prompt,
        [string]$ExpectedBehavior
    )
    
    $startTime = Get-Date
    
    Write-Host "`n[$Level] $AgentName ($Model)" -ForegroundColor Cyan
    Write-Host "  Prompt: $Prompt" -ForegroundColor Gray
    
    try {
        $config = @{
            name = $AgentName
            model = $Model
            tools = $Tools
            systemPrompt = $SystemPrompt
            temperature = 0.7
            maxTokens = 1024
        }
        
        $body = @{
            prompt = $Prompt
            config = $config
        } | ConvertTo-Json -Depth 5 -Compress
        
        $response = Invoke-RestMethod -Uri "$BaseUrl/api/agents" -Method POST -Body $body -ContentType "application/json" -TimeoutSec 120
        
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        
        if ($response.success) {
            $responseText = if ($response.response) { $response.response.Substring(0, [Math]::Min(150, $response.response.Length)) } else { "No response" }
            Write-Host "  PASS ($([int]$duration)ms)" -ForegroundColor Green
            Write-Host "  Response: $responseText..." -ForegroundColor DarkGray
            
            $script:Results += @{
                Level = $Level
                Agent = $AgentName
                Model = $Model
                Prompt = $Prompt
                Success = $true
                Duration = $duration
                Response = $response.response
            }
        } else {
            Write-Host "  FAIL: $($response.error)" -ForegroundColor Red
            $script:Results += @{
                Level = $Level
                Agent = $AgentName
                Model = $Model
                Prompt = $Prompt
                Success = $false
                Duration = $duration
                Error = $response.error
            }
        }
    } catch {
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
        $script:Results += @{
            Level = $Level
            Agent = $AgentName
            Model = $Model
            Prompt = $Prompt
            Success = $false
            Duration = $duration
            Error = $_.Exception.Message
        }
    }
}

Write-Host "========================================" -ForegroundColor Yellow
Write-Host "PRIMUS AI - AGENT BUILDER TEST SUITE" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

# ============================================
# EASY LEVEL TESTS
# ============================================
Write-Host "`n=== EASY LEVEL TESTS ===" -ForegroundColor Green

Test-Agent -Level "EASY" `
    -AgentName "Research Agent" `
    -Model "llama3.2:latest" `
    -Tools @("web_search", "summarizer") `
    -SystemPrompt "You are a helpful research assistant. Answer questions clearly and concisely." `
    -Prompt "What is the capital of Japan?" `
    -ExpectedBehavior "Should return Tokyo"

Test-Agent -Level "EASY" `
    -AgentName "Personal Assistant" `
    -Model "mistral:latest" `
    -Tools @("task_manager") `
    -SystemPrompt "You are a friendly personal assistant. Help with simple tasks." `
    -Prompt "Say hello in 3 different languages." `
    -ExpectedBehavior "Should greet in 3 languages"

Test-Agent -Level "EASY" `
    -AgentName "Code Agent" `
    -Model "codellama:7b" `
    -Tools @("code_generator") `
    -SystemPrompt "You are a code assistant. Write clean, working code." `
    -Prompt "Write a hello world function in Python." `
    -ExpectedBehavior "Should return Python hello world"

# ============================================
# MEDIUM LEVEL TESTS
# ============================================
Write-Host "`n=== MEDIUM LEVEL TESTS ===" -ForegroundColor Yellow

Test-Agent -Level "MEDIUM" `
    -AgentName "Research Agent" `
    -Model "qwen2.5:7b" `
    -Tools @("web_search", "document_reader", "summarizer") `
    -SystemPrompt "You are an expert researcher. Provide detailed, accurate information." `
    -Prompt "Explain the difference between TCP and UDP protocols in networking." `
    -ExpectedBehavior "Should explain TCP vs UDP with key differences"

Test-Agent -Level "MEDIUM" `
    -AgentName "Code Agent" `
    -Model "deepseek-coder:6.7b" `
    -Tools @("code_generator", "code_reviewer") `
    -SystemPrompt "You are a senior developer. Write efficient, well-documented code." `
    -Prompt "Write a Python function to check if a string is a palindrome, with type hints and docstring." `
    -ExpectedBehavior "Should return palindrome function with documentation"

Test-Agent -Level "MEDIUM" `
    -AgentName "Data Analyst" `
    -Model "llama3.1:8b" `
    -Tools @("data_loader", "chart_generator") `
    -SystemPrompt "You are a data analyst. Provide statistical insights and analysis." `
    -Prompt "Given sales data: Q1=100, Q2=150, Q3=120, Q4=180. Calculate the average and identify the trend." `
    -ExpectedBehavior "Should calculate average (137.5) and identify growth trend"

# ============================================
# HARD LEVEL TESTS
# ============================================
Write-Host "`n=== HARD LEVEL TESTS ===" -ForegroundColor Magenta

Test-Agent -Level "HARD" `
    -AgentName "Code Agent" `
    -Model "deepseek-coder:6.7b" `
    -Tools @("code_generator", "code_reviewer", "terminal") `
    -SystemPrompt "You are an expert software engineer. Write production-quality code with error handling." `
    -Prompt "Write a Python async function that fetches data from multiple URLs concurrently with timeout and retry logic." `
    -ExpectedBehavior "Should return async code with aiohttp, timeout, retry"

Test-Agent -Level "HARD" `
    -AgentName "Research Agent" `
    -Model "hermes3:latest" `
    -Tools @("web_search", "document_reader", "summarizer") `
    -SystemPrompt "You are a technical researcher. Provide in-depth technical analysis." `
    -Prompt "Compare the architectural differences between microservices and monolithic applications. Include pros, cons, and when to use each." `
    -ExpectedBehavior "Should provide comprehensive architecture comparison"

Test-Agent -Level "HARD" `
    -AgentName "Data Analyst" `
    -Model "qwen2.5:7b" `
    -Tools @("data_loader", "chart_generator", "statistics") `
    -SystemPrompt "You are a senior data scientist. Provide statistical analysis and insights." `
    -Prompt "Explain how to detect and handle outliers in a dataset using IQR method and Z-score. Provide formulas and Python code." `
    -ExpectedBehavior "Should explain outlier detection with formulas and code"

# ============================================
# COMPLEX LEVEL TESTS
# ============================================
Write-Host "`n=== COMPLEX LEVEL TESTS ===" -ForegroundColor Red

Test-Agent -Level "COMPLEX" `
    -AgentName "Code Agent" `
    -Model "dolphin-llama3:latest" `
    -Tools @("code_generator", "code_reviewer", "terminal", "document_reader") `
    -SystemPrompt "You are an expert full-stack architect. Design and implement complex systems." `
    -Prompt "Design a rate limiting middleware for a REST API in Python using Redis. Include sliding window algorithm, decorator pattern, and handle distributed scenarios. Provide complete, production-ready code." `
    -ExpectedBehavior "Should provide complete rate limiter implementation"

Test-Agent -Level "COMPLEX" `
    -AgentName "Research Agent" `
    -Model "llama3.1:8b" `
    -Tools @("web_search", "document_reader", "summarizer", "data_loader") `
    -SystemPrompt "You are a strategic analyst. Provide multi-dimensional analysis with actionable insights." `
    -Prompt "Analyze the impact of AI on software development jobs over the next 5 years. Consider: automation potential, new roles created, skills needed, and provide recommendations for developers to future-proof their careers." `
    -ExpectedBehavior "Should provide comprehensive AI impact analysis"

Test-Agent -Level "COMPLEX" `
    -AgentName "Creative Agent" `
    -Model "hermes3:latest" `
    -Tools @("image_generator", "summarizer", "data_loader") `
    -SystemPrompt "You are a creative strategist. Generate innovative, multi-faceted solutions." `
    -Prompt "Create a comprehensive marketing strategy for a new AI-powered code review tool targeting enterprise developers. Include: target audience analysis, key messaging, content pillars, and a 3-month launch plan with specific tactics." `
    -ExpectedBehavior "Should provide detailed marketing strategy"

# ============================================
# RESULTS SUMMARY
# ============================================
Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "TEST RESULTS SUMMARY" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

$passed = ($script:Results | Where-Object { $_.Success -eq $true }).Count
$failed = ($script:Results | Where-Object { $_.Success -eq $false }).Count
$total = $script:Results.Count

Write-Host "`nTotal Tests: $total"
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { "Red" } else { "Green" })
if ($total -gt 0) {
    Write-Host "Success Rate: $([math]::Round(($passed / $total) * 100, 1))%"
} else {
    Write-Host "Success Rate: N/A (no tests run)"
}

Write-Host "`n--- Results by Level ---"
@("EASY", "MEDIUM", "HARD", "COMPLEX") | ForEach-Object {
    $level = $_
    $levelResults = $script:Results | Where-Object { $_.Level -eq $level }
    $levelPassed = ($levelResults | Where-Object { $_.Success -eq $true }).Count
    $levelTotal = $levelResults.Count
    if ($levelTotal -gt 0) {
        Write-Host "$level : $levelPassed/$levelTotal passed" -ForegroundColor $(if ($levelPassed -eq $levelTotal) { "Green" } else { "Yellow" })
    }
}

Write-Host "`n--- Average Response Times ---"
@("EASY", "MEDIUM", "HARD", "COMPLEX") | ForEach-Object {
    $level = $_
    $levelResults = $script:Results | Where-Object { $_.Level -eq $level -and $_.Success -eq $true }
    if ($levelResults.Count -gt 0) {
        $avgTime = [math]::Round(($levelResults | Measure-Object -Property Duration -Average).Average, 0)
        Write-Host "$level : ${avgTime}ms average"
    }
}

Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "TEST SUITE COMPLETED" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

