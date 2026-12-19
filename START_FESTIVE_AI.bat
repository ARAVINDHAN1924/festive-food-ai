
@echo off
title Festive Food AI Launcher

echo ====================================
echo       FESTIVE FOOD AI
echo ====================================
echo Starting Backend and Frontend...

:: Start Backend
start "Festive Food AI Backend" cmd /k "cd /d C:\Users\KGCAS\OneDrive\Desktop\festive-food-ai\backend && venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000"

:: Wait briefly for backend startup
timeout /t 3 /nobreak >nul

:: Start Frontend
start "Festive Food AI Frontend" cmd /k "cd /d C:\Users\KGCAS\OneDrive\Desktop\festive-food-ai && npm run dev"

:: Open browser
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo Festive Food AI startup commands completed!
