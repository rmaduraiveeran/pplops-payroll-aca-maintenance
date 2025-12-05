# Start Backend Server Script
Write-Host "Starting ACA Maintenance Backend Server..." -ForegroundColor Green

# Navigate to backend directory
Set-Location -Path "backend"

# Check if dist folder exists, if not build
if (-Not (Test-Path "dist")) {
    Write-Host "Building backend..." -ForegroundColor Yellow
    npm run build
}

# Start the server
Write-Host "Starting server on port 5000..." -ForegroundColor Green
node dist/server.js

