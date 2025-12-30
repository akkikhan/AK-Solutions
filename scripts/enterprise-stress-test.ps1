
# Enterprise-Grade Load & Stress Testing Suite
# Simulates concurrent users, heavy payloads, and sustained throughput

$BaseUrl = "http://localhost:33389"
$MaxConcurrentUsers = 20
$TestDurationSeconds = 60
$ErrorThreshold = 0

$global:TotalRequests = 0
$global:FailedRequests = 0
$global:TotalLatency = 0

function Measure-ApiLatency {
    param([string]$Url, [string]$Method = "GET", [hashtable]$Body = @{})
    
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        if ($Method -eq "POST") {
            $json = $Body | ConvertTo-Json -Depth 10 -Compress
            $response = Invoke-RestMethod -Uri $Url -Method POST -Body $json -ContentType "application/json" -TimeoutSec 30
        } else {
            $response = Invoke-RestMethod -Uri $Url -Method GET -TimeoutSec 30
        }
        $sw.Stop()
        return @{ Success = $true; Latency = $sw.ElapsedMilliseconds }
    } catch {
        $sw.Stop()
        return @{ Success = $false; Latency = $sw.ElapsedMilliseconds; Error = $_.Exception.Message }
    }
}

Write-Host "=== PRIMUS AI - ENTERPRISE STRESS TEST ===" -ForegroundColor Cyan
Write-Host "Target: $BaseUrl"
Write-Host "Concurrent Users: $MaxConcurrentUsers"
Write-Host "Duration: $TestDurationSeconds seconds"
Write-Host "-------------------------------------------`n"

$jobs = @()
$startTime = Get-Date

# Define user behaviors
$scenarios = @(
    @{ Name = "Browse Apps"; Url = "$BaseUrl/api/apps/text-generator"; Method = "GET" },
    @{ Name = "Auth Check"; Url = "$BaseUrl/api/auth/login"; Method = "POST"; Body = @{ email = "demo@primussolutions.ai"; password = "demo123" } },
    @{ Name = "Quick Gen"; Url = "$BaseUrl/api/models/generate"; Method = "POST"; Body = @{ prompt = "Hello world"; model = "llama3.2:latest" } }
)

# Start concurrent load
1..$MaxConcurrentUsers | ForEach-Object {
    $jobs += Start-Job -ScriptBlock {
        param($BaseUrl, $Duration, $Scenarios)
        $endTime = (Get-Date).AddSeconds($Duration)
        $results = @()
        
        while ((Get-Date) -lt $endTime) {
            $scenario = $Scenarios | Get-Random
            $sw = [System.Diagnostics.Stopwatch]::StartNew()
            try {
                if ($scenario.Method -eq "POST") {
                    $body = $scenario.Body | ConvertTo-Json -Depth 10 -Compress
                    Invoke-RestMethod -Uri $scenario.Url -Method POST -Body $body -ContentType "application/json" -TimeoutSec 30 | Out-Null
                } else {
                    Invoke-RestMethod -Uri $scenario.Url -Method GET -TimeoutSec 30 | Out-Null
                }
                $sw.Stop()
                $results += [PSCustomObject]@{ Success = $true; Latency = [int]$sw.ElapsedMilliseconds }
            } catch {
                $sw.Stop()
                $results += [PSCustomObject]@{ Success = $false; Latency = [int]$sw.ElapsedMilliseconds; Error = $_.Exception.Message }
            }
            Start-Sleep -Milliseconds (Get-Random -Minimum 100 -Maximum 500)
        }
        return $results
    } -ArgumentList $BaseUrl, $TestDurationSeconds, $scenarios
}

Write-Host "🚀 Stress test running... (Wait $TestDurationSeconds s)" -ForegroundColor Yellow

# Wait for jobs
$jobs | Wait-Job | Out-Null
$allResults = $jobs | Receive-Job

# Ensure we have results before measuring
if ($allResults.Count -eq 0) {
    Write-Host "No results returned from stress test jobs." -ForegroundColor Red
    exit
}

# Analyze Results
$totalReqs = $allResults.Count
$passed = ($allResults | Where-Object { $_.Success -eq $true }).Count
$failed = ($allResults | Where-Object { $_.Success -ne $true }).Count

# Safe average calculation
$avgMetric = $allResults | Measure-Object -Property Latency -Average
$avgLatency = if ($avgMetric) { $avgMetric.Average } else { 0 }
$p95Index = [Math]::Floor($totalReqs * 0.95)
$p95Latency = ($allResults | Sort-Object Latency)[$p95Index].Latency

Write-Host "`n=== STRESS TEST RESULTS ===" -ForegroundColor Magenta
Write-Host "Total Requests: $totalReqs"
Write-Host "Throughput: $([math]::Round($totalReqs / $TestDurationSeconds, 2)) req/sec"
Write-Host "Success Rate: $([math]::Round(($passed / $totalReqs) * 100, 2))%" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Red" })
Write-Host "Avg Latency: $([math]::Round($avgLatency, 0)) ms"
Write-Host "P95 Latency: $p95Latency ms"
Write-Host "Failed Requests: $failed" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Red" })

if ($failed -gt 0) {
    Write-Host "`nTop Errors:" -ForegroundColor Red
    $allResults | Where-Object { -not $_.Success } | Group-Object Error | Select-Object Count, Name | Sort-Object Count -Descending | Select-Object -First 5 | Format-Table -AutoSize
}

$jobs | Remove-Job

