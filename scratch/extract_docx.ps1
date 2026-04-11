
param (
    [string]$docxPath
)

try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [System.IO.Compression.ZipFile]::OpenRead($docxPath)
    $entry = $zip.Entries | Where-Object { $_.FullName -eq "word/document.xml" }
    
    if ($entry) {
        $stream = $entry.Open()
        $reader = New-Object System.IO.StreamReader($stream)
        $xmlText = $reader.ReadToEnd()
        $reader.Close()
        $stream.Close()
        
        # Strip XML tags to get plain text
        $plainText = $xmlText -replace '<[^>]+>', ' '
        # Clean up whitespace
        $plainText = $plainText -replace '\s+', ' '
        Write-Output $plainText
    } else {
        Write-Error "word/document.xml not found in $docxPath"
    }
    $zip.Dispose()
} catch {
    Write-Error "Failed to process ${docxPath}: $_"
}
