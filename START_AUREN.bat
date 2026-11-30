@echo off
cd /d "%~dp0"
title AUREN Storefront
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 22.13 or newer first.
 pause
 exit /b 1
)
set "PORT=4176"
set "AUREN_OPEN_BROWSER=1"
call npm start
pause
