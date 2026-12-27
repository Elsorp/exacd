$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot

Write-Host "=== 1. RUNNING PRE-LAUNCH DATABASE BACKUP ===" -ForegroundColor Cyan
& (Join-Path $ProjectRoot "backup-db.ps1")

Write-Host "`n=== 2. STOPPING EXISTING SERVERS ON PORTS 4200 & 3200 ===" -ForegroundColor Cyan
foreach ($Port in @(4200, 3200)) {
    $Conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    foreach ($C in $Conns) {
        Stop-Process -Id $C.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "`n=== 3. BUILDING PRODUCTION BUNDLES (API & WEB) ===" -ForegroundColor Cyan
npm --prefix apps\api run build
npm --prefix apps\web run build

Write-Host "`n=== 4. LAUNCHING EX-ACD PRODUCTION SERVERS ===" -ForegroundColor Cyan
$ApiDir = Join-Path $ProjectRoot "apps\api"
$WebDir = Join-Path $ProjectRoot "apps\web"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ApiDir'; `$env:NODE_ENV='production'; npm run start:prod"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$WebDir'; `$env:NODE_ENV='production'; npm run start -- -p 3200"

Write-Host "`nEx-ACD Production Ecosystem Started!" -ForegroundColor Green
Write-Host "  Storefront : http://localhost:3200" -ForegroundColor Yellow
Write-Host "  Atelier ERP: http://localhost:3200/erp" -ForegroundColor Yellow
Write-Host "  Backend API: http://localhost:4200" -ForegroundColor Yellow