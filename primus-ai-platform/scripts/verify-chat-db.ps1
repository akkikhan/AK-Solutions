$body = @{
    model    = "llama3.2"
    messages = @(
        @{
            role    = "user"
            content = "Hello, are you connected to the database?"
        }
    )
} | ConvertTo-Json -Depth 5

Write-Host "Sending request to /api/ollama/chat..."
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/ollama/chat" -Method Post -Body $body -ContentType "application/json" -Headers @{ "x-test-bypass" = "true" } -ErrorAction Stop
    
    Write-Host "✅ Response Received!"
    Write-Host "Model from Response: $($response.model)"
    Write-Host "Message Content: $($response.message.content)"
    Write-Host "Conversation ID: $($response.conversationId)"
    
    if ($response.conversationId) {
        Write-Host "✅ Conversation ID persisted and returned."
    }
    else {
        Write-Host "❌ Conversation ID missing."
    }
}
catch {
    Write-Host "❌ Request Failed: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errBody = $reader.ReadToEnd()
        Write-Host "Error Body: $errBody"
    }
    else {
        Write-Host "No response body."
    }
}
