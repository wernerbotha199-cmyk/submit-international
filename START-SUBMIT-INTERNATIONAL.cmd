@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title SubMIT International - Build 001.2
if not exist "submit-international-backend\node_modules" (echo Run INSTALL-SUBMIT-INTERNATIONAL.cmd first.& pause & exit /b 1)
if not exist "submit-international-frontend\dist\index.html" (echo Production frontend build missing. Run installer first.& pause & exit /b 1)
if not exist "submit-international-backend\.env" (echo Backend configuration missing. Run installer first.& pause & exit /b 1)
echo Starting SubMIT International...
start "SubMIT International Backend" /min cmd /c "cd /d ""%~dp0submit-international-backend"" && npm.cmd start"
timeout /t 3 /nobreak >nul
start "" http://127.0.0.1:5000
echo.
echo SubMIT International is opening in your browser.
echo Keep this launcher window open while using the application.
echo Press any key here to stop the application.
pause >nul
taskkill /fi "WINDOWTITLE eq SubMIT International Backend*" /t /f >nul 2>&1
