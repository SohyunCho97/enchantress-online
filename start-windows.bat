@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening the download page...
  start "" https://nodejs.org
  pause
  exit /b
)
chcp 65001 >nul
start "" http://localhost:3000
node server.js
pause
