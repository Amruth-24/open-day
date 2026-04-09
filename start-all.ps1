$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

# Frontend
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\2-ctf-frontend\ctf-frontend'; `$host.UI.RawUI.WindowTitle='CTF - Frontend'; npm run dev"

# API Gateway
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\CTF-Bakend\api-gateway'; `$host.UI.RawUI.WindowTitle='CTF - API Gateway'; npm start"

# Auth Service
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\CTF-Bakend\auth-service'; `$host.UI.RawUI.WindowTitle='CTF - Auth Service'; npm start"

# Challenge Service
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\CTF-Bakend\challenge-service'; `$host.UI.RawUI.WindowTitle='CTF - Challenge Service'; npm start"

# Docker Manager
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\CTF-Bakend\docker-manager'; `$host.UI.RawUI.WindowTitle='CTF - Docker Manager'; npm start"

# Submission Service
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\CTF-Bakend\submission-service'; `$host.UI.RawUI.WindowTitle='CTF - Submission Service'; npm start"
