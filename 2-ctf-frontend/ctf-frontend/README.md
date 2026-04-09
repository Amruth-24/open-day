# CTF Platform — Frontend

A production-ready React frontend for the CTF microservices backend.

## Backend Architecture (from source code analysis)

| Service | Routes |
|---|---|
| **API Gateway** | Port 3000 — proxies all traffic |
| **Auth Service** | `POST /auth/register`, `POST /auth/login`, `GET /auth/users` (admin), `DELETE /auth/users/:id` (admin) |
| **Challenge Service** | `GET /challenges`, `POST /challenges` (admin), `POST /challenges/upload` (admin), `DELETE /challenges/:id` (admin) |
| **Submission Service** | `POST /submit` |
| **Docker Manager** | `POST /docker/start`, `POST /docker/stop` |

**Authentication:** JWT Bearer token. Payload: `{ id, role }`. No username field — backend uses email only.

**No backend endpoints for:** leaderboard, notifications — handled frontend-side.

---

## Setup

### 1. Prerequisites
- Node.js 18+
- npm or yarn
- Backend running (all microservices + API Gateway on port 3000)

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
```
VITE_API_URL=http://localhost:3000
```
Point `VITE_API_URL` to wherever the API Gateway is running.

### 4. Run development server
```bash
npm run dev
```
Opens at http://localhost:5173

### 5. Build for production
```bash
npm run build
npm run preview
```

---

## Features

### Auth
- Login with `email` + `password`
- Register new account (role defaults to `user`)
- JWT stored in `localStorage` under key `ctf_token`
- Auto-attach `Authorization: Bearer <token>` header
- Global 401 → redirect to `/login`

### Challenges (`GET /challenges`)
- Grid view with search and type filter (`static` / `docker`)
- Progress bar showing solve ratio
- Click to open detail modal

### Flag Submission (`POST /submit`)
- Body: `{ challengeId, flag }`
- Success: `{ message: 'Correct', score }` → shows score earned
- Failure: `{ message: 'Incorrect' }`
- Contest time-window enforcement (start_time / end_time)

### Docker Challenges (`POST /docker/start` / `POST /docker/stop`)
- Starts a container and returns `{ port }`
- Displays host:port connection info
- Stop button to reclaim resources
- Instances auto-expire on backend after 30 min

### Leaderboard
- Derived from localStorage solve tracking (no backend endpoint)
- Shows personal progress, solved challenges, total score

### Notifications
- Frontend-only event log (flag results, docker events)
- Stored in localStorage — persists across sessions
- Unread badge in Navbar
- Mark individual / all as read

### Admin Panel (role: `admin` only)
- View all challenges with delete
- Create new challenges (all fields matching backend model)
- Upload challenge files (`POST /challenges/upload`)
- View and delete users

---

## Project Structure

```
src/
  components/
    Navbar.jsx          ← Persistent nav with notification badge
    ChallengeCard.jsx   ← Challenge grid item
    FlagModal.jsx       ← Detail view + flag submit + docker controls
    LoadingSpinner.jsx
  pages/
    LoginPage.jsx
    RegisterPage.jsx
    ChallengesPage.jsx
    LeaderboardPage.jsx
    NotificationsPage.jsx
    AdminPage.jsx
    NotFoundPage.jsx
  services/
    api.js              ← Axios instance with JWT interceptor
    auth.service.js     ← /auth/* calls
    challenge.service.js← /challenges/* calls
    submission.service.js← /submit call
    docker.service.js   ← /docker/* calls
  store/
    useAuthStore.js     ← Zustand: token, user, logout
    useNotificationStore.js← Zustand: frontend notifications
  utils/
    helpers.js          ← Score calc, date formatting, etc.
```

---

## Backend Notes

- **JWT payload** contains `{ id, role }` only — no username
- **Dynamic scoring**: `max(points_min, points_initial - solveCount × decay)`
- **Docker instances** expire 30 min after creation (backend setTimeout)
- **Admin creation**: register normally then manually set `role = 'admin'` in the database
