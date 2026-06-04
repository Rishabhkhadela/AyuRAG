@echo off
REM Kills processes on backend port 8000 and frontend port 3000, clears Next.js dev lock.
setlocal
set ROOT=%~dp0
set FRONTEND=%ROOT%ayurag-ai-web-staging

echo Stopping AyuRAG...

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " ^| findstr LISTENING') do (
    echo Killing backend PID %%a
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 " ^| findstr LISTENING') do (
    echo Killing frontend PID %%a
    taskkill /F /PID %%a >nul 2>&1
)
if exist "%FRONTEND%\.next\dev\lock" (
    del /F /Q "%FRONTEND%\.next\dev\lock" >nul 2>&1
    echo Cleared Next.js dev lock
)
echo Done.
endlocal
