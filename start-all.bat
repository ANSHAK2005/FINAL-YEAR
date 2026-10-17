@echo off
echo ========================================================
echo   Launching CyberShield Full-Stack Security Platform
echo ========================================================
echo.

echo 1. Starting Python FastAPI ML Service (Port 8000)...
start "CyberShield - ML Service" cmd /k "cd ml-service && .\venv\Scripts\activate && uvicorn main:app --host 127.0.0.1 --port 8000"

timeout /t 2 /nobreak >nul

echo 2. Starting Node.js Express Backend Server (Port 5000)...
start "CyberShield - Backend API" cmd /k "cd server && node index.js"

timeout /t 2 /nobreak >nul

echo 3. Starting React Vite Frontend Client (Port 5173)...
start "CyberShield - Frontend Client" cmd /k "cd client && npm run dev -- --host 127.0.0.1 --port 5173"

echo.
echo ========================================================
echo   All 3 CyberShield services launched successfully!
echo   Frontend UI : http://localhost:5173
echo   Backend API : http://localhost:5000
echo   ML Service  : http://localhost:8000
echo ========================================================
pause
