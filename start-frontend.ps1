# Start Frontend Server Script
Write-Host "Starting ACA Maintenance Frontend Server..." -ForegroundColor Green

# Navigate to frontend directory
Set-Location -Path "frontend"

# Start the development server
Write-Host "Starting Vite development server..." -ForegroundColor Green
npm run dev

