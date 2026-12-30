@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Can cai Node.js 22 tro len de chay game.
  pause
  exit /b 1
)
if not exist node_modules\ws (
  call npm ci --no-fund --no-audit
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
node server.js
pause
