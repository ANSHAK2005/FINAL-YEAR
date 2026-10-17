Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Launching CyberShield Full-Stack Security Platform" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Starting Python FastAPI ML Service (Port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ml-service; .\venv\Scripts\activate; uvicorn main:app --host 127.0.0.1 --port 8000"

Start-Sleep -Seconds 2

Write-Host "2. Starting Node.js Express Backend Server (Port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd server; node index.js"

Start-Sleep -Seconds 2

Write-Host "3. Starting React Vite Frontend Client (Port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd client; npm run dev -- --host 127.0.0.1 --port 5173"

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "  All 3 CyberShield services launched!" -ForegroundColor Green
Write-Host "  Frontend UI : http://localhost:5173" -ForegroundColor White
Write-Host "  Backend API : http://localhost:5000" -ForegroundColor White
Write-Host "  ML Service  : http://localhost:8000" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Green
