# Strivo

Strivo is a habit-tracking application built with the approved React, Express, and MongoDB stack. The backend provides authentication, owner-scoped habit tracking, timezone-aware analytics, and achievement evaluation. The frontend includes responsive habit management, tracking, dashboard, analytics, achievement, profile, and settings experiences. Docker Compose, Jenkins, and Kubernetes deployment files are provided for DevOps demonstrations.

## Repository layout

```text
frontend/                  Vite + React application, nginx configuration, theme, and feature pages
backend/                  Express API, Dockerfile, authentication, features, Mongoose models, and tests
k8s/                       Kubernetes manifests for the application and MongoDB
monitoring/                Prometheus and Grafana configuration and dashboard
docs/                      Requirements, development strategy, UI guidelines, and DevOps guide
docker-compose.yml         Local frontend, backend, and MongoDB stack
Jenkinsfile                CI/CD pipeline for tests, image publishing, and Kubernetes deployment
PROJECT_STATE.md           Current implementation state and verification notes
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
$env:PORT = '5000'
npm start
```

Before starting the API, replace the `JWT_SECRET` example value with a random value of at least 32 bytes and set `JWT_EXPIRES_IN` (for example, `1d`). Set `MONGODB_URI` to your MongoDB connection string. The example uses a local MongoDB database. The seed command inserts or updates the seven initial achievement definitions and can safely be run more than once.

The API listens on `http://localhost:5000` with the command above (or port `3000` if `PORT` is unset). Verify it with:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

`CORS_ORIGINS` is a comma-separated allowlist. The example allows the Vite development origin `http://localhost:5173`; requests without an `Origin` header are also accepted for non-browser clients.

## Frontend setup

The frontend reads its backend URL from `VITE_API_URL` when supplied. Vite
development defaults to `http://localhost:5000/api`; production defaults to the
relative `/api` path. The Docker image serves the frontend with Nginx, which
proxies `/api` requests to the backend without baking an API host into the build.

In a second PowerShell terminal from the repository root:

```powershell
Set-Location frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm test
npm run build
npm run dev
```

Open `http://localhost:5173`. Frontend component tests use Vitest, React Testing
Library, and jsdom. The frontend includes React Router, Axios, Tailwind CSS,
Lucide React, Chart.js, and `react-chartjs-2`.

The app's light/dark design tokens follow
`docs/03-Theme-and-UI-UX-Guidelines.md`: warm cream and sand surfaces, deep-brown
text and actions, and gold/amber highlights. The selected theme is stored locally;
authenticated API calls use the JWT returned by the backend and restore the
session through `GET /api/auth/me`. A route render failure is caught by an
application error boundary with a reload action.

The palette's audited contrast pairs pass WCAG targets in both themes: body secondary text is 6.36:1 (light) and 11.22:1 (dark), the focus/link color is 4.95:1 and 9.60:1, and component borders are 3.01:1 and 3.97:1. Primary-button text is 6.94:1 in both themes; gold progress fill against its track is 3.99:1 (light) and 3.07:1 (dark).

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

## Analytics and achievements API

All endpoints below require a bearer token. Analytics use stored records scoped to the authenticated user; dashboard, weekly, monthly, and category summaries count active habits. Empty datasets return zero-valued summaries.

| Method | Path | Purpose | Status |
|---|---|---|---|
| GET | `/api/analytics/dashboard` | Today's counts, streak highlights, weekly/monthly progress, recent activity, and upcoming scheduled habits | 200 |
| GET | `/api/analytics/weekly?date=YYYY-MM-DD` | Scheduled and completed occurrences for a Monday–Sunday week | 200 |
| GET | `/api/analytics/monthly?month=YYYY-MM` | Daily scheduled and completed occurrences for a calendar month | 200 |
| GET | `/api/analytics/categories?from=YYYY-MM-DD&to=YYYY-MM-DD` | Category consistency over an optional date range | 200 |
| GET | `/api/analytics/habits/:habitId?from=YYYY-MM-DD&to=YYYY-MM-DD` | Owned habit progress, history, and streak values | 200 |
| GET | `/api/achievements` | Active achievement definitions | 200 |
| GET | `/api/achievements/me` | All achievement definitions with this user's progress and unlock state | 200 |

Weekly and monthly date ranges use the authenticated user's timezone; weeks begin Monday. Category and per-habit `from`/`to` parameters must be supplied together and are limited to 366 days. If omitted, those endpoints use the last 30 local calendar days through today. Recent activity is capped at 10 entries and upcoming scheduled occurrences at 20. A habit analytics request for a habit owned by another user returns `404`.

The seven seeded achievement rules are `FIRST_STEP`, `GETTING_STARTED` (5 completions), `SEVEN_DAY_WARRIOR` (7-day streak), `CONSISTENCY_PRO` (30-day streak), `PERFECT_WEEK`, `GOAL_CRUSHER` (100 completions), and `HABIT_MASTER` (250 completions). Rules are loaded from active database definitions. A perfect week is a fully completed Monday–Sunday week across active habits, excluding the current partial week. Completion and undo responses contain newly unlocked achievements only; an unlocked achievement is permanent and is not revoked by undo. The unique `(userId, achievementId)` index prevents duplicate awards, including concurrent completion requests.

## Tests

`npm test` runs Jest unit tests and Supertest integration tests against `mongodb-memory-server-core`; tests do not connect to `MONGODB_URI` or the real Strivo database. The in-memory database is removed after the test run. On the first test run, the MongoDB test binary is downloaded and cached locally.

## DevOps quick start

From the repository root, set a private JWT secret before starting Compose; the
short fallback deliberately causes backend startup to fail until configured:

```powershell
$env:JWT_SECRET = 'replace-this-with-a-private-random-secret-of-at-least-32-bytes'
docker compose config
docker compose build
docker compose up -d
docker compose ps
Invoke-RestMethod http://localhost:8080/api/health
```

The Compose stack publishes only the Nginx frontend on port 8080 and stores
MongoDB data in a named volume. Do not run `docker compose down --volumes` unless
you intend to remove the database data. The full Jenkins, Azure VM, Kubernetes,
deployment, self-healing, and rollback instructions are in
[`docs/devops-guide.md`](./docs/devops-guide.md). Jenkins expects the
`dockerhub-creds` credential and a preconfigured `kubectl` context; Kubernetes
requires the private `strivo-secrets` Secret to be created from the placeholder
template before deploying the backend.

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
- [ ] Dashboard, weekly, monthly, category, and per-habit analytics return stored, owner-scoped results and zero-valued empty summaries.
- [ ] Achievement definitions and per-user progress are returned; completion unlocks are unique and undo never revokes awards.
- [ ] Frontend starts at `http://localhost:5173` and can reach the backend at port `5000`.
- [ ] Light/dark theme follows system preference on first visit and can be toggled accessibly.
- [ ] Landing page shows the responsive preview, four features, three steps, final call to action, and footer in both themes.
- [ ] Login, registration, app navigation, and feature pages remain readable in both themes.
- [ ] Keyboard focus is visible; check page layout at mobile, tablet, and desktop widths.
- [ ] Login/register show inline validation, loading, and server-error states; protected routes require an authenticated session.
- [ ] Frontend `npm test` and `npm run build` both pass.
- [ ] Missing, invalid, and expired JWTs are rejected.
- [ ] Responses do not contain password hashes or JWT signing secrets.
- [ ] A browser request from an origin in `CORS_ORIGINS` is allowed; an unlisted origin is rejected.
- [ ] `docker compose config` and `docker compose build` succeed.
- [ ] Kubernetes readiness, self-healing, and rollout rollback demos succeed.
- [ ] `GET /metrics` returns Prometheus text with request, latency, and process metrics.
- [ ] Prometheus targets show the `strivo-backend` job as `UP`.
- [ ] Grafana serves the provisioned `Strivo Overview` dashboard.
