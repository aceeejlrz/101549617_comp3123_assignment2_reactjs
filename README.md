# COMP 3123 – Assignment 2: Full-Stack Employee Management System (React + Express + MongoDB)

**Student ID:** 101549617
**Course:** COMP 3123 – Full Stack Development I (Assignment 2, 12%)

A full-stack MERN application. Users sign up, log in and manage **their own** employees from a React interface: list, search, add, view, update and delete employees, each with an optional profile picture. The React app talks to the secured Assignment 1 REST API (updated with a search endpoint, picture uploads and strict CORS). Everything runs with one command through **Docker Compose**.

---

## Table of Contents

1. [Features](#features)
2. [Technologies](#technologies)
3. [Architecture](#architecture)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
6. [Environment Variables](#environment-variables)
7. [API Reference](#api-reference)
8. [Authentication and Authorization](#authentication-and-authorization)
9. [Security](#security)
10. [Frontend](#frontend)
11. [Logging and Health Check](#logging-and-health-check)
12. [Testing](#testing)
13. [Sample Credentials for Marking](#sample-credentials-for-marking)
14. [Known Limitations](#known-limitations)
15. [AI Usage](#ai-usage)

---

## Features

**Frontend (React)**
- Signup and login (username **or** email + password) with client-side validation and clear server error messages (invalid credentials, user already exists, rate limit exceeded, …)
- JWT kept in `localStorage` (session survives a refresh) and sent on every request by an Axios interceptor
- Protected routes; any `401` clears the session and returns to the login page; logout blocks the Back button
- Employee list table with profile picture thumbnails, loading / empty / error states
- **Search by department and/or position** using the backend search API (debounced, with a clear-search button)
- Add, view, update and delete (with confirmation) employees
- **Profile picture upload** with live preview, client-side type/size checks and a placeholder (initials) when there is no picture
- Responsive Material UI design (desktop and mobile), accessible forms, toast notifications, 404 page

**Backend (Express API from Assignment 1, updated)**
- `GET /api/v1/emp/employees/search` – owner-scoped, case-insensitive partial search with escaped user input
- Profile pictures via `multipart/form-data` (Multer): JPEG/PNG/WebP only, 2 MB max, file signature check, random file names, old files deleted on replace/delete
- CORS restricted to the frontend origin from `CORS_ORIGIN` (wildcard refused)
- Everything from Assignment 1: bcrypt password hashing, JWT, per-user ownership, validation, Helmet, rate limiting, logging, health check

**Deployment**
- Docker Compose with four services: `mongo`, `mongo-express`, `backend`, `frontend`

---

## Technologies

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router (`react-router-dom` 7), Axios, Material UI (MUI) |
| Backend | Node.js, Express 5, Mongoose 8, jsonwebtoken, bcryptjs, express-validator, Helmet, express-rate-limit, cors, Multer 2, Winston |
| Database | MongoDB (database `comp3123_assignment2`) |
| DevOps | Docker, Docker Compose, nginx (serves the React build), mongo-express |
| Testing | Postman / Newman, manual UI testing |

> The frontend uses **Vite** instead of Create React App (allowed by the assignment). Vite only exposes environment variables that start with `VITE_`.

---

## Architecture

```
 Browser (React app)                         Docker Compose network
 ┌──────────────────────────┐
 │ http://localhost:8080    │  HTML/JS/CSS   ┌──────────────────────────┐
 │  React + React Router    │ ◄───────────── │ frontend (nginx :80)     │
 │  Axios (Bearer JWT)      │                └──────────────────────────┘
 │                          │  REST + JSON   ┌──────────────────────────┐      ┌──────────────────┐
 │                          │ ─────────────► │ backend (Express :3000)  │ ───► │ mongo (:27017)   │
 │  <img src=/uploads/...>  │ ◄───────────── │  /api/v1/... /uploads    │      │ comp3123_        │
 └──────────────────────────┘                │  JWT, Helmet, CORS, ...  │      │ assignment2      │
                                             └──────────────────────────┘      └──────────────────┘
                                                                                        ▲
                                             ┌──────────────────────────┐               │
                                             │ mongo-express (:8081)    │ ──────────────┘
                                             └──────────────────────────┘
```

- The **browser** downloads the React app from the `frontend` container, then calls the API **directly** at `http://localhost:3000/api/v1` (CORS allows only `http://localhost:8080`).
- Only the **backend** connects to MongoDB, using the compose service name: `mongodb://mongo:27017/comp3123_assignment2`. The frontend never talks to the database.
- Profile pictures are stored by the backend in `/app/uploads` (a named Docker volume) and served at `http://localhost:3000/uploads/<file>`. MongoDB stores only the path.
- MongoDB is **not** published to the host; mongo-express (password protected) is the database viewer.

---

## Project Structure

```
101549617_comp3123_assignment2_reactjs/
├── docker-compose.yml          # mongo, mongo-express, backend, frontend
├── .env.example                # Docker Compose variables (copy to .env)
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── .env.example            # variables for running the API without Docker
│   ├── server.js               # starts the HTTP server after MongoDB connects
│   ├── scripts/                # seed.js (demo users), generate-expired-token.js
│   ├── postman/                # Postman collection + test-files/ for uploads
│   ├── uploads/                # stored profile pictures (git-ignored)
│   ├── logs/                   # app.log, error.log (git-ignored)
│   └── src/
│       ├── app.js              # Express app: Helmet, CORS, logging, routes, /uploads
│       ├── config/             # env.js (validated settings), db.js
│       ├── routes/             # user, employee, health routes
│       ├── controllers/        # request handlers
│       ├── services/           # business logic (ownership rules, search, files, JWT)
│       ├── models/             # User, Employee (Mongoose)
│       ├── middleware/         # auth, upload, validate, rate limiters, errors, logging
│       ├── validators/         # express-validator rules
│       └── utils/              # ApiError, logger, regex patterns
└── frontend/
    ├── Dockerfile              # builds with Vite, serves with nginx
    ├── nginx.conf              # SPA fallback for deep links
    ├── .env.example            # VITE_API_BASE_URL
    └── src/
        ├── main.jsx, App.jsx   # providers and route table
        ├── config.js           # API URL, upload limits, picture URL helper
        ├── api/                # Axios instance + interceptors, auth & employee calls, error helpers
        ├── auth/session.js     # localStorage session helpers
        ├── context/            # AuthContext (session), ToastContext (notifications)
        ├── components/         # Layout/nav bar, ProtectedRoute, EmployeeForm, ProfilePictureField, ...
        ├── pages/              # Login, Signup, EmployeeList, Add, Details, Edit, NotFound
        ├── hooks/              # useDebounce, useEmployee, useDocumentTitle
        └── utils/              # validation rules, date/salary formatting
```

---

## Getting Started

### Option A – Docker Compose (recommended)

Requirements: Docker Desktop.

```bash
git clone https://github.com/aceeejlrz/101549617_comp3123_assignment2_reactjs.git
cd 101549617_comp3123_assignment2_reactjs

# 1. Create the compose env file and set JWT_SECRET and MONGO_EXPRESS_PASSWORD
cp .env.example .env
#    generate a secret: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 2. Build and start everything
docker compose up --build
```

| Service | URL |
| --- | --- |
| React app | http://localhost:8080 |
| API | http://localhost:3000 (health: http://localhost:3000/health) |
| mongo-express | http://localhost:8081 (login from `MONGO_EXPRESS_USERNAME` / `MONGO_EXPRESS_PASSWORD`) |

Optional demo data (two users with employees):

```bash
docker compose exec backend node scripts/seed.js
```

Stop with `docker compose down` (add `-v` to also delete the database, uploads and logs volumes).

### Option B – Run locally without Docker

Requirements: Node.js 20+ and MongoDB running on `127.0.0.1:27017`.

```bash
# Backend (http://localhost:3000)
cd backend
cp .env.example .env          # set JWT_SECRET; CORS_ORIGIN=http://localhost:5173
npm install
npm run seed                  # optional demo users
npm run dev

# Frontend (http://localhost:5173) - in a second terminal
cd frontend
cp .env.example .env.local    # VITE_API_BASE_URL=http://localhost:3000
npm install
npm run dev
```

---

## Environment Variables

No real secrets are committed. Each `.env.example` lists every variable with a placeholder.

### Root `.env` (Docker Compose)

| Variable | Description |
| --- | --- |
| `JWT_SECRET` | **Required.** Secret used to sign JWTs (≥ 32 random characters). |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1h` (default). |
| `CORS_ORIGIN` | Frontend origin allowed by CORS. Default `http://localhost:8080`. |
| `VITE_API_BASE_URL` | API address baked into the React build; must be reachable **from the browser**. Default `http://localhost:3000`. |
| `MONGO_EXPRESS_USERNAME` / `MONGO_EXPRESS_PASSWORD` | **Required.** Login for mongo-express. |
| `MONGO_EXPRESS_PORT` | Host port for mongo-express (default `8081`; change it if 8081 is already in use). |
| `LOGIN_RATE_LIMIT_MAX` | Optional. Failed logins per IP per 15 minutes before `429` (default 5). |

### `backend/.env` (local run)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | API port |
| `NODE_ENV` | `development` | Environment name |
| `MONGODB_URI` | – | **Required.** MongoDB connection string. The database is always `comp3123_assignment2`. In Docker: `mongodb://mongo:27017/comp3123_assignment2`. |
| `JWT_SECRET` | – | **Required.** ≥ 32 characters; the server refuses to start otherwise. |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime |
| `BCRYPT_SALT_ROUNDS` | `12` | bcrypt cost (10–15) |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated frontend origins. `*` is rejected at startup. |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | 15 min / 300 | General limit for `/api` |
| `AUTH_RATE_LIMIT_WINDOW_MS` | 15 min | Window for the login/signup limiters |
| `LOGIN_RATE_LIMIT_MAX` | `5` | Failed login attempts per IP per window |
| `SIGNUP_RATE_LIMIT_MAX` | `20` | Signup requests per IP per window |
| `TRUST_PROXY` | `false` | Set to `1` behind a reverse proxy (Render, Heroku, …) |
| `UPLOAD_DIR` | `uploads` | Folder for profile pictures |
| `UPLOAD_MAX_SIZE_MB` | `2` | Maximum picture size |
| `LOG_LEVEL` / `LOG_DIR` | `info` / `logs` | Winston log level and folder |

### `frontend/.env.local` (local run)

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Backend origin, e.g. `http://localhost:3000`. Every `VITE_*` value is visible in the browser, so never put secrets here. |

---

## API Reference

Base URL: `http://localhost:3000`. Protected routes need `Authorization: Bearer <jwt>`.
Errors always use the same shape: `{ "status": false, "message": "...", "errors": [{ "field", "location", "message" }] }`.

| Method | Endpoint | Auth | Success | Description |
| --- | --- | --- | --- | --- |
| GET | `/health` | – | 200 | API and database status |
| POST | `/api/v1/user/signup` | – | 201 | Register `{ username, email, password }` |
| POST | `/api/v1/user/login` | – | 200 | `{ username or email, password }` → `jwt_token`, `expires_at`, `user` |
| GET | `/api/v1/emp/employees` | JWT | 200 | List **your** employees |
| POST | `/api/v1/emp/employees` | JWT | 201 | Create (JSON or `multipart/form-data` with `profile_picture`) |
| GET | `/api/v1/emp/employees/search?department=&position=` | JWT | 200 | Search **your** employees (at least one parameter) |
| GET | `/api/v1/emp/employees/{eid}` | JWT | 200 | Get one of your employees |
| PUT | `/api/v1/emp/employees/{eid}` | JWT | 200 | Update (JSON or multipart; new `profile_picture` replaces the old one; `remove_profile_picture=true` removes it) |
| DELETE | `/api/v1/emp/employees?eid={eid}` | JWT | 204 | Delete (also deletes the stored picture) |
| GET | `/uploads/{file}` | – | 200 | Profile picture image |

Status codes used: `200, 201, 204, 400, 401, 403, 404, 409, 429, 500`.

### Employee fields

| Field | Rules |
| --- | --- |
| `first_name`, `last_name` | required, ≤ 50, letters / spaces / `'` `.` `-` |
| `email` | required, valid email, unique per owner |
| `position`, `department` | required, 2–100 characters |
| `salary` | required, positive number |
| `date_of_joining` | required, `YYYY-MM-DD` |
| `profile_picture` | optional file: JPEG, PNG or WebP, ≤ 2 MB. Stored as a path, e.g. `"/uploads/3f2b…e1.png"`, or `null` |
| `user` | owner id – set by the server from the JWT, never accepted from the client |

### Search

`GET /api/v1/emp/employees/search?department=Engineering&position=Developer`

- `department`, `position` or both; partial and case-insensitive (`engin` matches `Engineering`)
- Always filtered by the logged-in user (`{ user: <id from JWT>, ... }`), so other users' employees can never appear
- User text is regex-escaped before use (`.*` matches literally) and validated (strings only, ≤ 100 characters, no unknown parameters)
- No match → `200` with `"employees": []`. No parameters → `400`.
- The route is registered **before** `/employees/:eid`.

### Profile picture upload

```bash
curl -X POST http://localhost:3000/api/v1/emp/employees \
  -H "Authorization: Bearer <jwt>" \
  -F first_name=Sophia -F last_name=Lee -F email=sophia@example.com \
  -F position="Software Developer" -F department=Engineering \
  -F salary=95000 -F date_of_joining=2025-02-03 \
  -F profile_picture=@photo.png
```

- Only `image/jpeg`, `image/png`, `image/webp` with a matching file signature; anything else → `400`
- Larger than 2 MB → `400 "Profile picture is too large"`
- Files are saved as `<random-uuid>.<ext>`; the client's file name is never used (no path traversal, no executable uploads)
- Replacing or removing a picture deletes the old file; deleting an employee deletes its picture
- A failed request (validation error, 403, 404, 409) deletes the file it uploaded

---

## Authentication and Authorization

1. **Signup** – the password is hashed with bcrypt before it is stored; it is never returned.
2. **Login** – username or email + password. The API returns a signed JWT (`HS256`, issuer `comp3123-assignment2-api`, user id in `sub`, 1 hour by default).
3. **Token storage** – the React app saves the token, user and expiry in `localStorage` (`src/auth/session.js`) so a refresh keeps the user logged in.
4. **Sending the token** – an Axios request interceptor adds `Authorization: Bearer <jwt>` to every call (`src/api/client.js`).
5. **Expired / invalid token** – the API answers `401`; the Axios response interceptor clears the session and the user is sent to `/login` with a message. The app also logs out automatically when `expires_at` is reached.
6. **Per-user access** – the auth middleware reads the user id **only** from the verified token. Every employee query filters by `{ _id, user: <id from token> }`. Another user's employee returns `403`; a missing one `404`.

**Why localStorage?** It is simple and survives refreshes, but any script on the page could read it (XSS). This app reduces the risk: React escapes all output, nothing is rendered as raw HTML, the token is never logged and it expires after 1 hour. A stronger option would be an `httpOnly`, `Secure`, `SameSite` cookie set by the API.

---

## Security

| Area | Implementation |
| --- | --- |
| Passwords | bcrypt (12 rounds), strong-password rule, hash never returned |
| JWT | signed secret from env (≥ 32 chars), algorithm + issuer + expiry verified, user re-checked in DB |
| Ownership | owner taken from the token, every query scoped to the owner, `user` field immutable |
| Validation | express-validator on every body / param / query, unknown fields rejected, Mongoose schema validation, `sanitizeFilter` against NoSQL injection |
| Helmet | security headers on all responses; `Cross-Origin-Resource-Policy: cross-origin` only on `/uploads` so the React app can show pictures |
| CORS | only origins listed in `CORS_ORIGIN`; methods `GET, POST, PUT, DELETE`; headers `Content-Type, Authorization`; `*` refused |
| Rate limiting | 5 failed logins and 20 signups per IP per 15 min, 300 API requests per 15 min → `429` (shown in the UI) |
| Uploads | type allow-list + signature check, 2 MB limit, random names, served with `nosniff`, dotfiles denied |
| Secrets | only in `.env` files (git-ignored); `.env.example` files contain placeholders |
| Errors | central JSON error handler; stack traces are logged, never sent to the client |

---

## Frontend

### Routes

| Path | Page | Access |
| --- | --- | --- |
| `/login` | Login | Public (logged-in users go to `/employees`) |
| `/signup` | Signup | Public |
| `/employees` | Employee list + search | Logged in |
| `/employees/add` | Add employee | Logged in |
| `/employees/:id` | Employee details | Logged in |
| `/employees/:id/edit` | Update employee | Logged in |
| `*` | Not Found | Everyone |

`ProtectedRoute` redirects to `/login` (remembering the requested page). `PublicOnlyRoute` keeps logged-in users away from login/signup.

### Main components

- `Layout` – navigation bar that changes with the login state (desktop buttons, mobile menu, account menu, logout)
- `EmployeeForm` – shared add/update form with controlled inputs, validation and server error mapping
- `ProfilePictureField` – choose / preview / remove picture, client-side type and size validation
- `EmployeeAvatar` – picture or coloured initials placeholder
- `ConfirmDialog` – confirmation before deleting
- `StatusViews` – loading, empty and error states

### State and session

- `AuthContext` – current user, `login()`, `logout()`, login-page notices, auto-logout at token expiry, sync between tabs
- `ToastContext` – success / error snackbars
- Page state with `useState` / `useEffect`; requests are cancelled with `AbortController` when a newer search starts

### Axios

`src/api/client.js` creates one Axios instance with `baseURL = VITE_API_BASE_URL + /api/v1`, a request interceptor that adds the Bearer token and a response interceptor that handles `401`. All endpoints are wrapped in `src/api/auth.js` and `src/api/employees.js`; `src/api/errors.js` turns errors into friendly messages (401, 403, 404, 409, 429, network down, invalid file, server error).

---

## Logging and Health Check

- Logs are written by Winston to `backend/logs/app.log` (everything) and `backend/logs/error.log` (errors) as JSON lines, and to the console. In Docker they are in the `backend_logs` volume: `docker compose exec backend tail -n 20 logs/app.log`.
- Logged: every request (method, path, status, duration, IP, user id), signups, logins, failed logins, authorization failures, validation failures, rate-limit hits, employee create/update/delete, uploads.
- **Never logged:** passwords, JWTs, `Authorization` headers, request bodies, the JWT secret.
- Health check: `GET http://localhost:3000/health`

```json
{
  "status": "ok",
  "message": "COMP3123 Assignment 2 API is running",
  "version": "1.0.0",
  "environment": "production",
  "timestamp": "2026-12-01T12:00:00.000Z",
  "uptime_seconds": 42,
  "database": { "status": "connected", "name": "comp3123_assignment2" }
}
```

Docker uses this endpoint for the backend container health check; the frontend waits until the backend is healthy.

---

## Testing

### Postman

Collection: [`backend/postman/COMP3123_Assignment2.postman_collection.json`](backend/postman/COMP3123_Assignment2.postman_collection.json) (A1 tests + new search and upload folders). Upload test files are in `backend/postman/test-files/`.

- In Postman: import the collection, set **Settings → General → Working directory** to the `backend/postman` folder, then run it with the Collection Runner.
- With Newman (from `backend/postman`):

```bash
npx newman run COMP3123_Assignment2.postman_collection.json --working-dir .
```

The last folder triggers the login rate limiter; restart the API before running the collection again.

| Folder | Covers |
| --- | --- |
| 00–07 | health, signup/login (success + failures), JWT errors, CRUD, validation, two-user ownership, delete |
| 08 Search | department / position / both, partial + case-insensitive, owner-only results for User A and User B, no match, regex escaping, missing/unknown params, 401 |
| 09 Upload | upload with create, picture served, picture in list/single/search, wrong type, fake image, too large, wrong field, 401, other user's 403, replace (old file deleted), remove, WebP, delete removes file |
| 10–11 | unknown route 404, rate limit 429 |

### UI test checklist (two-user scenario)

1. Sign up / log in as **User A**, add employees (one with a picture). Log out.
2. Log in as **User B**, add employees, including one in the same department as User A.
3. Each user sees only their own employees, and search returns only their own results.
4. As User B, open `/employees/<User A's id>` and `/employees/<User A's id>/edit` → "Access denied".
5. Log out and press Back → redirected to login. Open `/employees` while logged out → login.
6. Change the token in DevTools (Application → Local Storage → `token`) and reload → "session expired" and login page.
7. Enter a wrong password 5 times → "Too many failed login attempts" (429) message.
8. Upload a `.txt` file or an image over 2 MB → validation message; upload a PNG/JPEG/WebP → preview, then shown in the list and details.

---

## Sample Credentials for Marking

Created by `npm run seed` (or `docker compose exec backend node scripts/seed.js`). Demo values for local testing only:

| User | Username | Email | Password |
| --- | --- | --- | --- |
| User A | `demo_user_a` | `demo.user.a@example.com` | `DemoUserA@2026` |
| User B | `demo_user_b` | `demo.user.b@example.com` | `DemoUserB@2026` |

---

## Known Limitations

- The JWT is stored in `localStorage` (see trade-offs above); there are no refresh tokens, so users log in again after the token expires.
- Rate-limit counters are kept in memory, so they reset when the API restarts and are per container.
- Pictures are stored on the backend's disk (a Docker volume). On cloud hosts with ephemeral disks they would need cloud storage (e.g. Cloudinary or S3).
- `VITE_API_BASE_URL` is baked into the frontend image at build time; changing the API address requires rebuilding the frontend image.
- There is no pagination; the list shows all of a user's employees.

---

## AI Usage

Parts of this project were developed with the help of an AI coding assistant (Claude). As required by the course, this is referenced here and the AI Usage Declaration form is submitted on D2L.
