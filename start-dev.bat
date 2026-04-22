<# :
@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-Expression (Get-Content '%~f0' -Raw)"
exit /b
#>

$ErrorActionPreference = "SilentlyContinue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$logsPath = Join-Path $PWD.Path ".logs"
if (-not (Test-Path $logsPath)) { New-Item -ItemType Directory -Path $logsPath | Out-Null }

function Check-Port($port) {
    $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if ($conn) { return $true }
    return $false
}

function Start-Services {
    Write-Host "`n[1/4] Docker motoru kontrol ediliyor..." -ForegroundColor Cyan
    $dockerInfo = docker info 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Docker kapali, baslatiliyor..." -ForegroundColor Yellow
        Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
        while ($true) {
            Start-Sleep -Seconds 3
            docker info 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) { break }
        }
    }

    Write-Host "`n[2/4] KUBICV ve pgadmin container'lari baslatiliyor..." -ForegroundColor Cyan
    docker start KUBICV pgadmin | Out-Null

    Write-Host "`n[3/4] Python FastAPI (Port 9000) kontrol ediliyor..." -ForegroundColor Cyan
    if (-not (Check-Port 9000)) {
        Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd backend && call .venv\Scripts\activate.bat && python main.py > ..\.logs\backend.log 2>&1" -WindowStyle Hidden
        Write-Host "FastAPI arka planda baslatildi." -ForegroundColor Green
    } else {
        Write-Host "FastAPI (9000) zaten calisiyor." -ForegroundColor Yellow
    }

    Write-Host "`n[4/4] Laravel ve Vite kontrol ediliyor..." -ForegroundColor Cyan
    if (-not (Check-Port 8000)) {
        Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd laravel-backend && php artisan serve > ..\.logs\laravel.log 2>&1" -WindowStyle Hidden
        Write-Host "Laravel API (8000) arka planda baslatildi." -ForegroundColor Green
    } else {
        Write-Host "Laravel API (8000) zaten calisiyor." -ForegroundColor Yellow
    }

    if (-not (Check-Port 5173)) {
        Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd laravel-backend && npm run dev > ..\.logs\frontend.log 2>&1" -WindowStyle Hidden
        Write-Host "Vite Frontend (5173) arka planda baslatildi." -ForegroundColor Green
    } else {
        Write-Host "Vite (5173) zaten calisiyor." -ForegroundColor Yellow
    }
    
    Write-Host "`nServislerin ayaklanmasi bekleniyor (5 saniye)..." -ForegroundColor Yellow
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.Elapsed.TotalSeconds -lt 5) {
        if ((Check-Port 8000) -and (Check-Port 9000) -and (Check-Port 5173)) { break }
        Start-Sleep -Milliseconds 500
    }
    
    Write-Host "Tum servisler hazir!" -ForegroundColor Green
}

function Stop-Services {
    Write-Host "Servisler kapatiliyor, lutfen bekleyin..." -ForegroundColor Yellow
    $ports = @(9000, 8000, 5173)
    foreach ($p in $ports) {
        $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
        if ($conns) {
            $conns | ForEach-Object {
                if ($_.OwningProcess) {
                    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
                }
            }
        }
    }
    docker stop KUBICV pgadmin | Out-Null
    Write-Host "Servisler durduruldu. Menuye donuluyor..." -ForegroundColor Green
    Start-Sleep -Seconds 2
}

function Tail-Log($File, $Title) {
    if (-not $File) { return }
    $fullPath = Join-Path $logsPath $File
    if (-not (Test-Path $fullPath)) { 
        New-Item -ItemType File -Path $fullPath -Force | Out-Null
    }
    Clear-Host
    Write-Host "=== $Title ===" -ForegroundColor Cyan
    Write-Host "    Cikmak ve menuye donmek icin 'Q' tusuna basin." -ForegroundColor Black -BackgroundColor Yellow
    Write-Host "----------------------------------------------------------------------"
    
    $stream = [System.IO.File]::Open($fullPath, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
    $reader = New-Object System.IO.StreamReader($stream)
    $reader.BaseStream.Seek(0, [System.IO.SeekOrigin]::End) | Out-Null
    
    $content = Get-Content $fullPath -Tail 20 -ErrorAction SilentlyContinue
    if ($content) { Write-Host ($content -join "`n") }
    
    while ($true) {
        if ([Console]::KeyAvailable) {
            $key = [Console]::ReadKey($true)
            if ($key.Key -eq [ConsoleKey]::Q) { break }
        }
        if ($reader.EndOfStream) {
            Start-Sleep -Milliseconds 150
        } else {
            $line = $reader.ReadLine()
            Write-Host $line
        }
    }
    $reader.Close()
    $stream.Close()
}

function Show-Menu {
    Write-Host "`n==========================================================" -ForegroundColor Magenta
    Write-Host "                PROJE YONETIM MENUSU" -ForegroundColor Cyan
    Write-Host "==========================================================" -ForegroundColor Magenta
    
    $dbStatus = if ($(docker ps -q --filter "name=KUBICV" 2> $null)) { "[CALISIYOR]" } else { "[KAPALI]" }
    $fastapiStatus = if (Check-Port 9000) { "[CALISIYOR]" } else { "[KAPALI]" }
    $laravelStatus = if (Check-Port 8000) { "[CALISIYOR]" } else { "[KAPALI]" }
    $viteStatus = if (Check-Port 5173) { "[CALISIYOR]" } else { "[KAPALI]" }

    $dbColor = if ($dbStatus -eq "[CALISIYOR]") { "Green" } else { "Red" }
    $fastapiColor = if ($fastapiStatus -eq "[CALISIYOR]") { "Green" } else { "Red" }
    $laravelColor = if ($laravelStatus -eq "[CALISIYOR]") { "Green" } else { "Red" }
    $viteColor = if ($viteStatus -eq "[CALISIYOR]") { "Green" } else { "Red" }

    Write-Host " [1] Docker (KUBICV, pgadmin)        -> " -NoNewline; Write-Host $dbStatus -ForegroundColor $dbColor
    Write-Host " [2] FastAPI Backend (Port 9000)     -> " -NoNewline; Write-Host $fastapiStatus -ForegroundColor $fastapiColor
    Write-Host " [3] Laravel Backend (Port 8000)     -> " -NoNewline; Write-Host $laravelStatus -ForegroundColor $laravelColor
    Write-Host " [4] Vite Frontend (Port 5173)       -> " -NoNewline; Write-Host $viteStatus -ForegroundColor $viteColor
    Write-Host " --------------------------------------------------------"
    Write-Host " [5] Tum Servisleri Tekrar Kontrol Et / Baslat"
    Write-Host " [6] Tum Servisleri TAMAMEN DURDUR"
    Write-Host " [0] CIKIS (Terminali kapatir, servisler arkada calisir)"
    Write-Host "==========================================================" -ForegroundColor Magenta
}

Clear-Host
Start-Services

while ($true) {
    Show-Menu
    
    $choice = Read-Host "Islem numarasini girin"
    
    switch ($choice) {
        "1" { 
            Clear-Host
            Write-Host "Docker Container Durumlari:" -ForegroundColor Cyan
            docker ps -a --filter "name=KUBICV" --filter "name=pgadmin"
            Write-Host "`nMenuye donmek icin Enter'a basin..." -ForegroundColor Yellow
            Read-Host | Out-Null
            Clear-Host
        }
        "2" { Tail-Log "backend.log" "FastAPI Backend Loglari"; Clear-Host }
        "3" { Tail-Log "laravel.log" "Laravel Backend Loglari"; Clear-Host }
        "4" { Tail-Log "frontend.log" "Vite Frontend Loglari"; Clear-Host }
        "5" { Clear-Host; Start-Services }
        "6" { Clear-Host; Stop-Services }
        "0" { exit }
    }
}
