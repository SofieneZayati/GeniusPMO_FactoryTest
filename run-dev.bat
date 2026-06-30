@echo off
setlocal

set "ROOT=%~dp0"
set "FRONTEND=%ROOT%frontend"
set "BACKEND=%ROOT%backend"
set "SCRIPTS=%ROOT%scripts"

if not exist "%FRONTEND%\package.json" (
  echo Missing frontend folder: %FRONTEND%
  pause
  exit /b 1
)

if not exist "%BACKEND%\requirements.txt" (
  echo Missing backend folder: %BACKEND%
  pause
  exit /b 1
)

start "Factory Test API" cmd /k call "%SCRIPTS%\run-backend.bat"

start "Factory Test Frontend" cmd /k call "%SCRIPTS%\run-frontend.bat"

echo Factory Test is starting.
echo Backend:  http://127.0.0.1:8000/docs
echo Frontend: http://127.0.0.1:3000
echo.
echo You can close this window. Keep the two opened server windows running.
pause
