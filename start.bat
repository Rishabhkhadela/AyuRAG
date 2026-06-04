@echo off
REM AyuRAG launcher — opens backend (FastAPI) + frontend (Next.js) in two windows.

setlocal
set ROOT=%~dp0
set BACKEND=%ROOT%backend
set FRONTEND=%ROOT%ayurag-ai-web-staging

if not exist "%BACKEND%\.venv\Scripts\activate.bat" (
    echo [ERROR] Python venv not found at %BACKEND%\.venv
    echo Run: cd backend ^&^& python -m venv .venv ^&^& .venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)

if not exist "%FRONTEND%\node_modules" (
    echo [ERROR] node_modules not found at %FRONTEND%
    echo Run: cd ayurag-ai-web-staging ^&^& npm install
    pause
    exit /b 1
)

echo === Cleaning up any previous instances ===
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " ^| findstr LISTENING') do (
    echo Killing stale backend PID %%a on port 8000
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr LISTENING') do (
    echo Killing stale frontend PID %%a on port 3000
    taskkill /F /PID %%a >nul 2>&1
)
if exist "%FRONTEND%\.next\dev\lock" (
    echo Removing stale Next.js dev lock
    del /F /Q "%FRONTEND%\.next\dev\lock" >nul 2>&1
)

echo.
echo === Starting AyuRAG ===
echo   Backend:  http://localhost:8000   (docs at /docs)
echo   Frontend: http://localhost:3000
echo.

start "AyuRAG Backend"  cmd /k "cd /d %BACKEND%  && call .venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
start "AyuRAG Frontend" cmd /k "cd /d %FRONTEND% && npm run dev"

echo Two terminal windows opened. Close them (or Ctrl+C inside) to stop.
endlocal
