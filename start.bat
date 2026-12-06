@echo off
title Jal Rakshana - Water Conservation & Management System
echo =======================================================
echo  Jal Rakshana - Water Conservation & Management System
echo  College CSE Project Demonstration
echo =======================================================
echo.

where node >nul 2>nul
if %errorlevel% equ 0 (
    echo Starting server with Node.js...
    start http://localhost:8080
    node server.js
    goto end
)

echo Starting native PowerShell HTTP server on http://localhost:8080...
powershell -ExecutionPolicy Bypass -File "%~dp0start.ps1"

:end
pause
