$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackupDir = Join-Path $ProjectRoot "backups"
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

# Locate pg_dump.exe automatically across PostgreSQL versions (14, 15, 16, 17)
$PgDump = (Get-Command "pg_dump.exe" -ErrorAction SilentlyContinue).Source
if (-not $PgDump) {
    $PgDump = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\pg_dump.exe" -ErrorAction SilentlyContinue |
              Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $PgDump) {
    throw "pg_dump.exe not found. Ensure PostgreSQL bin folder is installed."
}

# Read DATABASE_URL from .env
$EnvFile = Join-Path $ProjectRoot ".env"
$DbUrl = (Get-Content $EnvFile | Where-Object { $_ -match '^DATABASE_URL=' }) -replace '^DATABASE_URL="?([^"]+)"?$', '$1'
if (-not $DbUrl) {
    $DbUrl = "postgresql://postgres:postgres@localhost:5432/ex_acd_erp"
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$OutFile = Join-Path $BackupDir "ex_acd_erp_$Timestamp.sql"

Write-Host "Backing up ex_acd_erp to $OutFile..." -ForegroundColor Cyan
& $PgDump $DbUrl --no-owner --no-acl -f $OutFile

# Prune backups older than 14 days
Get-ChildItem $BackupDir -Filter "ex_acd_erp_*.sql" |
    Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) } |
    Remove-Item -Force

Write-Host "Backup complete: $OutFile" -ForegroundColor Green