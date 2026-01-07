$user = @{
    name     = "Primus Admin"
    email    = "admin@primus.com"
    password = "password123"
} | ConvertTo-Json

Write-Host "Creating user: admin@primus.com"
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method Post -Body $user -ContentType "application/json" -ErrorAction Stop
    $response | ConvertTo-Json
    Write-Host "✅ User created successfully."
}
catch {
    Write-Host "❌ Failed to create user: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        Write-Host "Error Body: $($reader.ReadToEnd())"
    }
}
