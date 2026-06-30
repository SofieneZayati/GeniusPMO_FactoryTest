@echo off
setlocal

cd /d "%~dp0..\frontend"

if not exist "node_modules" (
  echo Installing frontend dependencies...
  npm install
  if errorlevel 1 (
    echo Failed to install frontend dependencies.
    pause
    exit /b 1
  )
)

echo Starting Factory Test frontend on http://127.0.0.1:3000
npm run dev
