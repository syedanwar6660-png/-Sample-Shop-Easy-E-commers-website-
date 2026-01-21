@echo off
REM ShopEasy Backend Quick Start Script (Windows)

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║       ShopEasy Backend - Quick Start Setup         ║
echo ╚════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed.
    echo    Please download from https://nodejs.org/
    pause
    exit /b 1
)

REM Get versions
for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i

echo ✓ Node.js is installed: %NODE_VERSION%
echo ✓ NPM is installed: %NPM_VERSION%
echo.

REM Check if .env file exists
if not exist ".env" (
    echo 📝 Creating .env file from template...
    copy .env.example .env
    echo ✓ .env file created!
    echo.
    echo ⚠️  IMPORTANT: Edit .env file and add your SendGrid API key
    echo    1. Get API key from: https://sendgrid.com/docs/for-developers/sending-email/api/
    echo    2. Replace 'SENDGRID_API_KEY' in .env
    echo    3. Then run this script again
    echo.
    pause
    exit /b 0
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
    echo ✓ Dependencies installed!
    echo.
)

REM Check if .env has API key
findstr /M "your_sendgrid_api_key_here" .env >nul
if %ERRORLEVEL% EQU 0 (
    echo ❌ SendGrid API key not configured
    echo    Please edit .env and add your SendGrid API key
    pause
    exit /b 1
)

echo 🚀 Starting ShopEasy Backend...
echo.
call npm run dev

pause
