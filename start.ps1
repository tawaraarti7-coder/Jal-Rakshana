# Jal Rakshana PowerShell Launcher
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host " Jal Rakshana - Water Conservation & Management System" -ForegroundColor White
Write-Host " College CSE Demonstration Project" -ForegroundColor Green
Write-Host "=======================================================" -ForegroundColor Cyan

$port = 8080
$url = "http://localhost:$port"

# Launch browser
Start-Process $url

# Start internal HTTP server
& "$PSScriptRoot\server.ps1" -Port $port
