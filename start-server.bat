@echo off
echo Starting Ad Management Platform demo server...
echo.
echo Server will be available at: http://localhost:8000
echo Press Ctrl+C to stop the server
echo.

REM Try Python 3 first
python --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    cd /d "%~dp0out"
    python -m http.server 8000
    goto :end
)

REM Try Python if python3 is not available
python3 --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    cd /d "%~dp0out"
    python3 -m http.server 8000
    goto :end
)

REM Try Node.js serve package
where npx >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    cd /d "%~dp0out"
    npx serve -p 8000
    goto :end
)

echo Error: Could not find Python 3, Python, or npx to start server
echo Please install one of the following:
echo   - Python 3: https://www.python.org/downloads/
echo   - Node.js: https://nodejs.org/
pause

:end
