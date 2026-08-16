# ─────────────────────────────────────────────────────────────────────────────
# RepoMind Startup Script (Windows PowerShell)
# Starts backend + frontend in two separate terminal windows
# 
# Usage: .\start.ps1
# ─────────────────────────────────────────────────────────────────────────────

Write-Host ""
[console]::OutputEncoding = [System.Text.Encoding]::UTF8
Write-Host "   ____                 __  __ _           _ " -ForegroundColor Cyan
Write-Host "  |  _ \ ___ _ __   ___|  \/  (_)_ __   __| |" -ForegroundColor Cyan
Write-Host "  | |_) / _ \ '_ \ / _ \ |\/| | | '_ \ / _` |" -ForegroundColor Cyan
Write-Host "  |  _ <  __/ |_) | (_) | |  | | | | | | (_| |" -ForegroundColor Cyan
Write-Host "  |_| \_\___| .__/ \___/|_|  |_|_|_| |_|\__,_|" -ForegroundColor Cyan
Write-Host "            |_|                               " -ForegroundColor Cyan
Write-Host ""
Write-Host "  Turn any GitHub repo into an expert AI agent" -ForegroundColor White
Write-Host ""

# ── Check for required env vars ───────────────────────────────────────────────
# First load .env file into current session if it exists
if (Test-Path "$PSScriptRoot\.env") {
    Get-Content "$PSScriptRoot\.env" | ForEach-Object {
        if ($_ -match "^([^=]+)=(.*)$") {
            [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2])
        }
    }
}

if (-not $env:OPENAI_API_KEY) {
    Write-Host "  [!] OPENAI_API_KEY not set!" -ForegroundColor Yellow
    Write-Host "      For FREE access via GitHub Models:" -ForegroundColor Gray
    Write-Host "      `$env:OPENAI_API_KEY = 'your_github_token'" -ForegroundColor Gray
    Write-Host "      `$env:OPENAI_BASE_URL = 'https://models.inference.ai.azure.com'" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host "  [OK] OPENAI_API_KEY set" -ForegroundColor Green
}

if ($env:OPENAI_BASE_URL) {
    Write-Host "  [OK] GitHub Models enabled ($env:OPENAI_BASE_URL)" -ForegroundColor Green
}

if ($env:GITHUB_TOKEN) {
    Write-Host "  [OK] GITHUB_TOKEN set (5000 req/hr)" -ForegroundColor Green
} else {
    Write-Host "  [INFO] GITHUB_TOKEN not set (60 req/hr limit)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "  Starting servers..." -ForegroundColor White
Write-Host ""

# ── Start backend in new window ───────────────────────────────────────────────
$backendDir = Join-Path $PSScriptRoot "backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; Write-Host '[Backend] starting...' -ForegroundColor Cyan; node --env-file=../.env server.js"

Start-Sleep -Seconds 2

# ── Start frontend in new window ──────────────────────────────────────────────
$frontendDir = Join-Path $PSScriptRoot "frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; Write-Host '[Frontend] starting...' -ForegroundColor Cyan; npm run dev"

Start-Sleep -Seconds 3

Write-Host "  [OK] Backend:  http://localhost:3001" -ForegroundColor Green
Write-Host "  [OK] Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "  Open http://localhost:5173 in your browser" -ForegroundColor Cyan
Write-Host ""

# Open browser
Start-Process "http://localhost:5173"
