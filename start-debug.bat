@echo off
chcp 65001 >nul
echo Starting AI Decision Maker Application (Debug Mode)...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js not found, please install Node.js first
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version

REM Check if npm is available
npm --version >nul 2>&1
if errorlevel 1 (
    echo Error: npm not found, please check Node.js installation
    pause
    exit /b 1
)

echo npm version:
npm --version
echo.

REM Check if package.json exists
if not exist "package.json" (
    echo Error: package.json not found
    echo Please make sure you are running this script in the project directory
    echo Current directory: %CD%
    pause
    exit /b 1
)

echo Found package.json in: %CD%

REM Check if node_modules exists, install dependencies if not
if not exist "node_modules" (
    echo node_modules folder not found, installing dependencies...
    echo This may take a few minutes...
    npm install
    if errorlevel 1 (
        echo Error: Failed to install dependencies
        echo Please check your internet connection and try again
        pause
        exit /b 1
    )
    echo Dependencies installed successfully!
) else (
    echo Dependencies already installed
)

echo.
echo Starting development server...
echo The server will run in this window
echo Press Ctrl+C to stop the server
echo.
echo ========================================

REM Start development server in foreground so we can see output
npm run dev

echo.
echo ========================================
echo Development server has stopped
echo Press any key to close this window...
pause >nul