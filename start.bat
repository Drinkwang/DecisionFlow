@echo off
chcp 65001 >nul
echo Starting AI Decision Maker Application...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js not found, please install Node.js first
    pause
    exit /b 1
)

REM Check if npm is available
npm --version >nul 2>&1
if errorlevel 1 (
    echo Error: npm not found, please check Node.js installation
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist "package.json" (
    echo Error: package.json not found, please run in correct project directory
    pause
    exit /b 1
)

REM Check if node_modules exists, install dependencies if not
if not exist "node_modules" (
    echo Installing project dependencies...
    npm install
    if errorlevel 1 (
        echo Error: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo Starting development server...
echo Browser will open automatically after server starts
echo Press Ctrl+C to stop the server
echo.

REM Start development server in background
echo Starting npm run dev...
npm run dev
if errorlevel 1 (
    echo Error: Failed to start development server
    echo Please check if all dependencies are installed correctly
    pause
    exit /b 1
)

REM If we reach here, the server started successfully
echo.
echo AI Decision Maker Application started!
echo Browser URL: http://localhost:5173
echo Press any key to close this window...
pause >nul