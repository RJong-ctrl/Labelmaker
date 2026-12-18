$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$temp = Join-Path ([System.IO.Path]::GetTempPath()) ('Labelmaker-update-' + [guid]::NewGuid().ToString('N'))
try {
    if (!(Test-Path (Join-Path $root 'desktop\package.json')) -or !(Test-Path (Join-Path $root 'v2\index.html'))) {
        throw 'Plaats dit script in de hoofdmap van Labelmaker (naast desktop en v2).'
    }
    $exe = Join-Path $root 'desktop\node_modules\electron\dist\electron.exe'
    $running = Get-Process -Name electron,Labelmaker -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exe -or ($_.Path -and $_.Path.StartsWith($root + '\',[StringComparison]::OrdinalIgnoreCase)) }
    if ($running) { throw 'Sluit Labelmaker volledig en probeer opnieuw.' }
    New-Item -ItemType Directory -Path $temp | Out-Null
    $zip = Join-Path $temp 'update.zip'
    Write-Host 'Nieuwe versie downloaden...' -ForegroundColor Cyan
    Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/RJong-ctrl/Labelmaker/archive/refs/heads/feature/desktop.zip' -OutFile $zip
    Expand-Archive -LiteralPath $zip -DestinationPath $temp
    $src = Join-Path $temp 'Labelmaker-feature-desktop'
    foreach ($required in @('desktop\main.cjs','desktop\package.json','v2\index.html')) {
        if (!(Test-Path (Join-Path $src $required))) { throw 'Download bevat geen geldige desktopversie.' }
    }
    $oldPackage = Get-Content (Join-Path $root 'desktop\package.json') -Raw | ConvertFrom-Json
    $newPackage = Get-Content (Join-Path $src 'desktop\package.json') -Raw | ConvertFrom-Json
    $oldDeps = @($oldPackage.dependencies,$oldPackage.devDependencies) | ConvertTo-Json -Compress -Depth 10
    $newDeps = @($newPackage.dependencies,$newPackage.devDependencies) | ConvertTo-Json -Compress -Depth 10
    $install = ($oldDeps -ne $newDeps) -or !(Test-Path $exe)
    if ($install -and !(Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'Node.js/npm is nodig voor deze update maar is niet gevonden.' }
    Write-Host 'Programmabestanden bijwerken...' -ForegroundColor Cyan
    # Alleen de app en desktopcode; bestaande node_modules en lokale gegevens niet wissen.
    foreach ($dir in @('desktop','v2')) {
        Get-ChildItem -LiteralPath (Join-Path $src $dir) -Force | Where-Object { $_.Name -notin @('node_modules','dist','.git') } | Copy-Item -Destination (Join-Path $root $dir) -Recurse -Force
    }
    # Startscript bijwerken; lokale gegevens en instellingen blijven onaangeroerd.
    $startScript = Join-Path $src 'Start Labelmaker.cmd'
    if (Test-Path -LiteralPath $startScript) {
        Copy-Item -LiteralPath $startScript -Destination $root -Force
    }
    if ($install) {
        Push-Location (Join-Path $root 'desktop')
        try {
            & npm.cmd install
            if ($LASTEXITCODE -ne 0) { throw 'npm install mislukt.' }
        } finally { Pop-Location }
    }
    if (!(Test-Path $exe)) { throw 'Electron ontbreekt na de update.' }
    Write-Host 'Labelmaker bijgewerkt.' -ForegroundColor Green
    Start-Process -FilePath $exe -ArgumentList '.' -WorkingDirectory (Join-Path $root 'desktop')
} catch {
    Write-Host ('Update mislukt: ' + $_.Exception.Message) -ForegroundColor Red
    exit 1
} finally {
    if (Test-Path $temp) { Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue }
}
