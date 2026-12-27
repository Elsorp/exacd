Write-Host "Starting Exotic Africa Clothing Design & Academy (EX-ACD) Platform..." -ForegroundColor Yellow

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\DELL\Desktop\EX-ACD ERP\apps\api'; npm run start:dev"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\DELL\Desktop\EX-ACD ERP\apps\web'; npm run dev"

Write-Host "Both servers launching!" -ForegroundColor Green
Write-Host "  Website & Academy: http://localhost:3200"
Write-Host "  Staff ERP Portal:  http://localhost:3200/erp"
Write-Host "  Backend API:       http://localhost:4200"
