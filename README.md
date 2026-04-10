# CTF Platform

A self-hosted Capture The Flag platform with dynamic scoring, Docker challenge support, and a real-time leaderboard.

---

## Architecture Overview

```
Browser  ──►  Frontend (Vite/React)  :5173
                      │
                      ▼
             API Gateway  :3000
            /      |      \      \
      Auth  Auth  Chall  Submit  Docker
      :3001 :3001 :3002  :3003   :3004
            │      │
          MySQL (ctf_db / ctf_docker)
```

| Service            | Port | Description                          |
|--------------------|------|--------------------------------------|
| API Gateway        | 3000 | Single entry point for all API calls |
| Auth Service       | 3001 | Login, register, JWT issuance        |
| Challenge Service  | 3002 | CRUD for challenges + file uploads   |
| Submission Service | 3003 | Flag submission + dynamic scoring    |
| Docker Manager     | 3004 | Spins up per-user Docker containers  |
| Frontend (Vite)    | 5173 | React UI                             |

---

## Prerequisites

Install the following before anything else:

- **Node.js** v18+ — https://nodejs.org
- **MySQL** 8.x — https://dev.mysql.com/downloads/mysql/
- **Docker Desktop** (only needed for Docker-type challenges) — https://www.docker.com/products/docker-desktop/
- **Git** (optional, for cloning)

---

## 1 — Database Setup

Open MySQL Workbench or the MySQL shell and run the provided SQL file:

```sql
-- In MySQL shell:
source path\to\open day\database.sql
```

Or paste its contents directly. This creates:
- `ctf_db` — users, challenges, submissions, instances
- *(Docker manager creates `ctf_docker` automatically on first start)*

### Default DB credentials used by all services

| Setting     | Value      |
|-------------|------------|
| Host        | localhost  |
| User        | root       |
| Password    | 2047       |
| Database    | ctf_db     |

> If your MySQL root password is different, update it in every `.env` file (see Section 3).

---

## 2 — First-Time Run (Local)

Double-click **`start-all.bat`** in the project root. It opens 6 terminal windows — one per service.

```
open day\
└── start-all.bat   ◄─── double-click this
```

Each window runs `npm install` automatically on the first launch, so it may take a minute. Wait until you see:

```
API Gateway running on port 3000
Auth service running on port 3001
Challenge service running on port 3002
...
```

Then open your browser at:

```
http://localhost:5173
```

### Creating an Admin Account

The registration page creates regular `user` accounts. To make someone an admin, update the DB directly:

```sql
USE ctf_db;
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## 3 — Configuration Files

Each service has a `.env` file you may need to edit:

### `CTF-Bakend/auth-service/.env`
```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=2047
DB_NAME=ctf_db
JWT_SECRET=YOUR_SECRET     # ← change to a long random string in production
```

### `CTF-Bakend/api-gateway/.env`
```env
PORT=3000
AUTH_SERVICE=http://localhost:3001
CHALLENGE_SERVICE=http://localhost:3002
SUBMISSION_SERVICE=http://localhost:3003
DOCKER_SERVICE=http://localhost:3004
JWT_SECRET=YOUR_SECRET     # ← must match auth-service JWT_SECRET exactly
```

### `CTF-Bakend/challenge-service/.env`
```env
PORT=3002
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=2047
DB_NAME=ctf_db
JWT_SECRET=YOUR_SECRET
```

### `CTF-Bakend/submission-service/.env`
```env
PORT=3003
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=2047
DB_NAME=ctf_db
JWT_SECRET=YOUR_SECRET
```

### `CTF-Bakend/docker-manager/.env`
```env
PORT=3004
DB_HOST=localhost
DB_NAME=ctf_docker
DB_USER=root
DB_PASSWORD=2047
JWT_SECRET=your_jwt_secret_key_here
DOCKER_HOST=unix:///var/run/docker.sock
```

### `2-ctf-frontend/ctf-frontend/.env`
```env
VITE_API_URL=http://localhost:3000
```

> **Important:** `JWT_SECRET` must be identical in `api-gateway`, `auth-service`, `challenge-service`, `submission-service`, and `docker-manager`.

---

## 4 — Hosting on the Local Network (Open Day / LAN)

To let other devices on the same WiFi/LAN connect to the platform:

### Step 1 — Find your machine's IP address

Open PowerShell and run:

```powershell
ipconfig
```

Look for the **IPv4 Address** under your active adapter (e.g. Wi-Fi), for example `10.250.15.59`.

### Step 2 — Update the frontend `.env`

Edit `2-ctf-frontend/ctf-frontend/.env`:

```env
VITE_API_URL=http://<YOUR-IP>:3000
```

Example:
```env
VITE_API_URL=http://10.250.15.59:3000
```

### Step 3 — Update the API Gateway to accept external connections

The gateway already binds to all interfaces by default (Node.js listens on `0.0.0.0`), so no change needed there.

The Vite dev server is also already configured with `host: true` (binds to `0.0.0.0`) in `vite.config.js`.

### Step 4 — Allow ports through Windows Firewall

Run this in an **Administrator** PowerShell:

```powershell
# Allow API Gateway
New-NetFirewallRule -DisplayName "CTF Gateway" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow

# Allow Frontend
New-NetFirewallRule -DisplayName "CTF Frontend" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow
```

### Step 5 — Start everything

Double-click **`start-all.bat`** as normal.

### Step 6 — Share with participants

Give participants this URL (replace with your actual IP):

```
http://10.250.15.59:5173
```

They can open this in any browser on the same network.

---

## 5 — Stopping All Services

Simply close each of the 6 terminal windows that `start-all.bat` opened, or press `Ctrl+C` inside each one.

---

## 6 — Troubleshooting

### "Invalid credentials" on login
- Make sure you have registered an account first (use the Register page).
- Check that MySQL is running and the `ctf_db` database exists.

### Frontend can't reach the API
- Check `2-ctf-frontend/ctf-frontend/.env` — `VITE_API_URL` must match the machine running the backend.
- After editing `.env`, you **must restart** the frontend (`Ctrl+C` in its window, then rerun `npm run dev`).

### Services crash on startup
- Check each terminal window for error output.
- Most common causes: wrong DB password in `.env`, MySQL not running, or port already in use.
- To check what's on a port: `netstat -ano | findstr :3000`

### Docker challenges don't work
- Ensure **Docker Desktop** is running before starting `docker-manager`.
- On Windows, `DOCKER_HOST` in the docker-manager `.env` may need to be changed to the Windows Docker pipe:
  ```env
  DOCKER_HOST=npipe:////./pipe/docker_engine
  ```

### JWT errors / "Unauthorized" after login
- The `JWT_SECRET` in `api-gateway/.env` must be **exactly identical** to the one in all other service `.env` files.

---

## 7 — File Upload Location

Uploaded challenge files are stored in:

```
open day\uploads\challenges\
```

This folder is created automatically. Do not delete it while services are running.

---

## 8 — Port Reference

| Port | Service            |
|------|--------------------|
| 3000 | API Gateway (main) |
| 3001 | Auth Service       |
| 3002 | Challenge Service  |
| 3003 | Submission Service |
| 3004 | Docker Manager     |
| 5173 | Frontend (Vite)    |
