# Decode base64 images and save as PNG
$samples = @('sample1', 'sample2')

foreach ($sample in $samples) {
    $metadataFile = "samples/image-generator/${sample}-metadata.txt"
    if (Test-Path $metadataFile) {
        $base64Data = Get-Content $metadataFile -Raw
        # Remove data:image/png;base64, prefix if present
        $base64Data = $base64Data -replace '^data:image/[^;]+;base64,', ''
        $bytes = [Convert]::FromBase64String($base64Data)
        $outputFile = "samples/image-generator/${sample}.png"
        [System.IO.File]::WriteAllBytes($outputFile, $bytes)
        Write-Host "Decoded ${sample}.png"
    }
}




















