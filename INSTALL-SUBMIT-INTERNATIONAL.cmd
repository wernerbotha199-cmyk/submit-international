@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title SubMIT International - Build 001.2 Setup
echo ========================================================
echo   SA-iLabs - SubMIT International - Build 001.2
echo   Windows CMD installer - no PowerShell required
echo ========================================================
echo.
where node.exe >nul 2>&1 || (echo ERROR: Install Node.js 20 LTS or later from https://nodejs.org/ & goto :fail)
where npm.cmd >nul 2>&1 || (echo ERROR: npm.cmd not found. Repair Node.js installation. & goto :fail)
for /f "tokens=1 delims=v" %%V in ('node -v') do set NODEVER=%%V
echo Detected Node.js %NODEVER%
if not exist "submit-international-backend\package.json" (echo ERROR: Backend folder missing. Extract the complete ZIP first. & goto :fail)
if not exist "submit-international-frontend\package.json" (echo ERROR: Frontend folder missing. Extract the complete ZIP first. & goto :fail)

echo.
echo [1/4] Installing backend dependencies...
call npm.cmd ci --prefix "submit-international-backend"
if errorlevel 1 goto :fail

echo.
echo [2/4] Installing frontend dependencies...
call npm.cmd ci --prefix "submit-international-frontend"
if errorlevel 1 goto :fail

echo.
echo [3/4] Creating safe local configuration...
if not exist "submit-international-backend\.env" (
  copy /y "submit-international-backend\.env.example" "submit-international-backend\.env" >nul
  if errorlevel 1 goto :fail
  node.exe -e "const fs=require('fs'),c=require('crypto'),p='submit-international-backend/.env';let s=fs.readFileSync(p,'utf8');s=s.replace('JWT_SECRET=GENERATE_ON_INSTALL','JWT_SECRET='+c.randomBytes(48).toString('hex'));fs.writeFileSync(p,s);"
  if errorlevel 1 goto :fail
)
if not exist "submit-international-frontend\.env" copy /y "submit-international-frontend\.env.example" "submit-international-frontend\.env" >nul

echo.
echo [4/4] Building production frontend...
call npm.cmd run build --prefix "submit-international-frontend"
if errorlevel 1 goto :fail

echo.
echo ========================================================
echo SETUP COMPLETE - BUILD 001.2
echo Local demo session is enabled; PostgreSQL is NOT required
echo for dashboard access in this build.
echo Run START-SUBMIT-INTERNATIONAL.cmd to launch.
echo ========================================================
pause
exit /b 0
:fail
echo.
echo SETUP FAILED. Review the error above.
pause
exit /b 1
