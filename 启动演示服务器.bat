@echo off
title Ad Management Platform Demo
color 0A

echo.
echo =====================================================
echo   Ad Management Platform - Demo Server
echo =====================================================
echo.
echo Starting server...
echo.
echo Server will be available at:
echo    http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.
echo =====================================================
echo.

REM Check if out directory exists
if not exist "out" (
    echo ERROR: out directory not found!
    echo Please run 'npm run build' first.
    echo.
    pause
    exit /b 1
)

REM Try to start server
cd /d "%~dp0out"

REM Try Python 3
python --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Using Python 3...
    start http://localhost:8000
    python -m http.server 8000
    goto :end
)

REM Try Python 3 with different command
python3 --version >nul 2>&1
if %ERRORLEVEL** EQU 0 (
    echo Using Python 3...
    start http://localhost:8000
    python3 -m http.server 8000
    goto :end
)

REM Try Node.js serve
where npx >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Using Node.js serve...
    start http://localhost:8000
    npx serve -p 8000
    goto :end
)

echo.
echo ERROR: Could not find Python or Node.js on your system.
echo.
echo Please install one of:
echo   - Python 3: https://www.python.org/downloads/
echo   - Node.js: https://nodejs.org/
echo.
pause

:end
