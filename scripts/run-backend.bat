@echo off
setlocal

cd /d "%~dp0..\backend"

if not exist ".venv" (
  echo Creating Python virtual environment...
  py -m venv .venv
  if errorlevel 1 (
    echo Failed to create backend virtual environment.
    pause
    exit /b 1
  )
)

call .venv\Scripts\activate.bat

if not exist ".venv\.requirements-installed" (
  echo Installing backend dependencies...
  python -m pip install --upgrade pip
  pip install -r requirements.txt
  if errorlevel 1 (
    echo Failed to install backend dependencies.
    pause
    exit /b 1
  )
  echo ok> .venv\.requirements-installed
)

echo Starting Factory Test API on http://127.0.0.1:8000
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
