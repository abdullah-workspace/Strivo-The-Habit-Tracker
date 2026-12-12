# Strivo

Strivo is a habit-tracking application built with the approved React, Express, and MongoDB stack. This repository currently contains the monorepo skeleton and backend foundations through Phase 3 habit management, tracking, and streak services. Frontend, analytics, and achievement evaluation are not implemented yet.

## Repository layout

```text
frontend/                 Frontend structure reserved for the React application
backend/                  Express API, authentication, habits, tracking, Mongoose models, and tests
k8s/                      Kubernetes structure reserved for a later phase
monitoring/               Monitoring structure reserved for a later phase
docs/                     Requirements, development strategy, and UI guidelines
PROJECT_STATE.md          Current implementation state and verification notes
```

## Backend setup

Requirements: Node.js 20.19+. A reachable MongoDB instance is required to run the API and seed script; tests use an isolated in-memory database.

From the repository root in PowerShell:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
notepad backend\.env
Set-Location backend
npm install
npm test
npm run seed:achievements
npm start
```

Before starting the API, replace the `JWT_SECRET` example value with a random value of at least 32 bytes and set `JWT_EXPIRES_IN` (for example, `1d`). Set `MONGODB_URI` to your MongoDB connection string. The example uses a local MongoDB database. The seed command inserts or updates the seven initial achievement definitions and can safely be run more than once.

The API listens on `http://localhost:3000` by default. Verify it with:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

`CORS_ORIGINS` is a comma-separated allowlist. The example allows the Vite development origin `http://localhost:5173`; requests without an `Origin` header are also accepted for non-browser clients.

## Authentication API

| Method | Path | Purpose | Status |
|---|---|---|---|
| POST | `/api/auth/register` | Register and issue a JWT | 201 |
| POST | `/api/auth/login` | Authenticate and issue a JWT | 200 |
| POST | `/api/auth/logout` | Acknowledge client logout | 200 |
| GET | `/api/auth/me` | Get the authenticated user's profile | 200 |
| GET | `/api/users/me` | Get the authenticated user's profile | 200 |
| PATCH | `/api/users/me` | Update the user's name and/or timezone | 200 |

Private endpoints require `Authorization: Bearer <token>`. JWT expiry and signing use `JWT_EXPIRES_IN` and `JWT_SECRET`. Logout is stateless: the client should discard its token; a token already issued remains valid until it expires.

## Habits and tracking API

All endpoints below require a bearer token. Habit and log queries are scoped to the authenticated user.

| Method | Path | Purpose | Status |
|---|---|---|---|
| GET | `/api/habits` | List owned habits; optional `status` and `category` filters | 200 |
| POST | `/api/habits` | Create a habit | 201 |
| GET | `/api/habits/:habitId` | Get an owned habit | 200 |
| PATCH | `/api/habits/:habitId` | Update habit fields | 200 |
| PATCH | `/api/habits/:habitId/status` | Set `active`, `paused`, or `archived` | 200 |
| DELETE | `/api/habits/:habitId` | Delete a habit and its logs | 204 |
| GET | `/api/habit-logs` | Paginated history; optional inclusive `from` and `to` dates | 200 |
| GET | `/api/habit-logs/date/:date` | Active habits scheduled for a local calendar date and completion state | 200 |
| PUT | `/api/habit-logs/:habitId/:date` | Complete or correct one scheduled occurrence | 200 |
| DELETE | `/api/habit-logs/:habitId/:date` | Undo a completion and recalculate streaks | 200 |
| GET | `/api/habit-logs/calendar?month=YYYY-MM` | Daily completion counts for a month | 200 |

Habit categories are `Health`, `Fitness`, `Learning`, `Productivity`, `Personal Development`, `Mindfulness`, `Lifestyle`, and `Other`. Weekdays use JavaScript numbering (`0` Sunday through `6` Saturday). Daily schedules include every day; weekly and selected-day schedules use their configured weekdays. Weekly schedules require at least one weekday, as a configured day is needed to determine each weekly occurrence.

Date path/body values use the user's local calendar date in `YYYY-MM-DD` form. They are stored as UTC midnight date keys to avoid machine-timezone shifts. The user's profile timezone determines the local "today" used for streak responses. Current and longest streaks count consecutive completed scheduled occurrences; unscheduled dates are ignored, and an incomplete current day does not break the current streak. Completion percentage is completed scheduled occurrences divided by all scheduled occurrences from the habit start date through the user's current local date, rounded to one decimal place.

`GET /api/habit-logs` defaults to page 1 and 50 records per page and caps `limit` at 100. Habit and date inputs are validated with Zod; malformed or non-owned ObjectIds do not expose another user's resources. Deleting a habit removes its logs before returning `204`.

## Tests

`npm test` runs Jest unit tests and Supertest integration tests against `mongodb-memory-server-core`; tests do not connect to `MONGODB_URI` or the real Strivo database. The in-memory database is removed after the test run. On the first test run, the MongoDB test binary is downloaded and cached locally.

## Verification checklist

- [ ] MongoDB is reachable using `MONGODB_URI` when running the API or seed script.
- [ ] `npm test` passes from `backend`.
- [ ] `npm run seed:achievements` completes and can be repeated.
- [ ] The API starts with `npm start`.
- [ ] `GET /api/health` returns the API and database state.
- [ ] Registration, login, authenticated profile reads/updates, and logout work.
- [ ] Habit CRUD, status transitions, owner isolation, and delete cascade work.
- [ ] Scheduled-date views, completion correction, undo, pagination, and calendar counts work.
- [ ] Completion and undo responses contain recalculated streak values.
- [ ] Missing, invalid, and expired JWTs are rejected.
- [ ] Responses do not contain password hashes or JWT signing secrets.
- [ ] A browser request from an origin in `CORS_ORIGINS` is allowed; an unlisted origin is rejected.
