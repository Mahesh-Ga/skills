@echo off
rem One command for the Reel uploader: builds the React UI, then serves UI + API on http://localhost:3500
cd /d "%~dp0web"
if not exist node_modules call npm install || goto :fail
call npm run build || goto :fail
cd /d "%~dp0"
start "" http://localhost:3500
"%~dp0..\.venv\Scripts\python.exe" server.py
goto :eof

:fail
echo UI build failed.
pause
