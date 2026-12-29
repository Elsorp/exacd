$ErrorActionPreference = "Stop"
$PgDump = (Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\pg_dump.exe" | Sort-Object FullName -Descending | Select-Object -First 1).FullName
$DbUrl = ((Get-Content ".env" | Where-Object { $_ -match "^DATABASE_URL=" }) -replace "^DATABASE_URL=`"?([^`"]+)`"?$", "$1").Split("?")[0]
$OutFile = "backups\ex_acd_erp_" + (Get-Date -Format "yyyy-MM-dd_HHmmss") + ".sql"
& $PgDump $DbUrl --no-owner --no-acl -f $OutFile
Get-ChildItem "backups\*.sql" | Where-Object { $_.Length -eq 0 } | Remove-Item -Force
Get-ChildItem "backups\*.sql" | Sort-Object LastWriteTime -Descending | Select-Object -First 2 Name, Length