# Qo'shiladigan komponentlar ro'yxati
$components = @("sonner")

foreach ($comp in $components) {
    Write-Host "`n=== Qo'shilyapti: $comp ===" -ForegroundColor Cyan
    npx shadcn@4.12.0 add $comp --yes

    if (Test-Path ".\@") {
        # "@" papkasi ichidagi hamma narsani "src" ga ko'chirish (papka strukturasini saqlab)
        Get-ChildItem -Path ".\@" -Recurse -File | ForEach-Object {
            $relativePath = $_.FullName.Substring((Resolve-Path ".\@").Path.Length + 1)
            $destination = Join-Path ".\src" $relativePath
            $destDir = Split-Path $destination -Parent

            if (!(Test-Path $destDir)) {
                New-Item -ItemType Directory -Force -Path $destDir | Out-Null
            }

            Move-Item -Path $_.FullName -Destination $destination -Force
            Write-Host "Ko'chirildi: $relativePath" -ForegroundColor Green
        }

        Remove-Item -Recurse -Force ".\@"
    }
}

Write-Host "`n=== Hammasi tugadi! ===" -ForegroundColor Yellow