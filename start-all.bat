@echo off

set projectRoot=%~dp0

REM Frontend
start "CTF - Frontend" cmd /k "cd /d "%projectRoot%2-ctf-frontend\ctf-frontend" && npm install && npm run dev"

REM API Gateway
start "CTF - API Gateway" cmd /k "cd /d "%projectRoot%CTF-Bakend\api-gateway" && npm install && npm start"

REM Auth Service
start "CTF - Auth Service" cmd /k "cd /d "%projectRoot%CTF-Bakend\auth-service" && npm install && npm start"

REM Challenge Service
start "CTF - Challenge Service" cmd /k "cd /d "%projectRoot%CTF-Bakend\challenge-service" && npm install && npm start"

REM Docker Manager
start "CTF - Docker Manager" cmd /k "cd /d "%projectRoot%CTF-Bakend\docker-manager" && npm install && npm start"

REM Submission Service
start "CTF - Submission Service" cmd /k "cd /d "%projectRoot%CTF-Bakend\submission-service" && npm install && npm start"

echo All services started in separate windows
pause
