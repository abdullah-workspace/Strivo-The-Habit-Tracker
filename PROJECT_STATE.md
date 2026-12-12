# Project State
_Last updated: 2026-12-12 16:28 +05:00_

## Current phase
Phase 3 - habit management, tracking, scheduling, and streaks

## Completed
- **Backend:** Express application, MongoDB connection configuration, centralized error handling, CORS allowlist, health endpoint, five Mongoose models, achievement seed script, JWT authentication, bcryptjs password hashing, Zod request validation, authenticated profile routes, owner-scoped habit CRUD/status APIs, habit-log history/calendar/completion/undo APIs, and pure scheduling/streak calculations.
- **Frontend:** Directory skeleton only; application code is not implemented.
- **DevOps:** `k8s/` and `monitoring/` directory skeletons only. Docker, Compose, Jenkins, and deployment configuration are not implemented.

## File and folder map
- `backend/src/app.js` - Express middleware and route setup.
- `backend/src/server.js` - MongoDB connection and HTTP server startup.
- `backend/src/config/` - Environment and database configuration.
- `backend/src/models/` - User, Habit, HabitLog, Achievement, and UserAchievement schemas.
- `backend/src/routes/` - Authentication, profile, health, habit, and habit-log API routes.
- `backend/src/controllers/habitController.js` - Authenticated habit CRUD and status handlers.
- `backend/src/controllers/habitLogController.js` - History, date view, completion, undo, and calendar handlers.
- `backend/src/middleware/` - JWT authentication, Zod body validation, not-found, and centralized error handlers.
- `backend/src/services/scheduleService.js` - Pure schedule checks and scheduled-date generation.
- `backend/src/services/streakService.js` - Pure current/longest streak and completion percentage calculations.
- `backend/src/services/habitService.js` and `habitLogService.js` - Owner-scoped persistence and API workflows.
- `backend/src/validators/` - Zod schemas for authentication, profile, habits, and log requests.
- `backend/src/utils/calendarDate.js` - Calendar-date normalization and timezone conversion helpers.
- `backend/src/utils/publicUser.js` - Explicit safe user response projection.
- `backend/scripts/seedAchievements.js` - Idempotent seed for the seven initial achievements.
- `backend/src/tests/` - API/model and pure service tests; integration tests use an isolated in-memory MongoDB.
- `frontend/src/` - Reserved React application folders.
- `docs/` - Approved project requirements, development strategy, and UI/UX guidelines.
- `README.md` - Setup commands and current API usage.
- `.gitignore` - Excludes environment files, dependencies, and generated output.

## API endpoints implemented
- `GET /api/health` - `200` with API and database connection state.
- `POST /api/auth/register` - `201` with user profile and signed JWT.
- `POST /api/auth/login` - `200` with user profile and signed JWT.
- `POST /api/auth/logout` - `200`; requires a valid bearer token.
- `GET /api/auth/me` - `200`; requires a valid bearer token.
- `GET /api/users/me` - `200`; requires a valid bearer token.
- `PATCH /api/users/me` - `200`; updates only `name` and/or `timezone`, requires a valid bearer token.
- `GET /api/habits` - `200`; owner-scoped, optionally filtered by status/category.
- `POST /api/habits` - `201`; creates an owner-scoped habit.
- `GET /api/habits/:habitId` - `200`; owner-scoped.
- `PATCH /api/habits/:habitId` - `200`; validates the merged habit schedule.
- `PATCH /api/habits/:habitId/status` - `200`; sets active, paused, or archived.
- `DELETE /api/habits/:habitId` - `204`; deletes the habit and its logs.
- `GET /api/habit-logs` - `200`; paginated, owner-scoped history with date filters.
- `GET /api/habit-logs/date/:date` - `200`; active habits scheduled on that local date with completion state.
- `PUT /api/habit-logs/:habitId/:date` - `200`; upserts/corrects one scheduled completion and returns updated streaks.
- `DELETE /api/habit-logs/:habitId/:date` - `200`; undoes a completion and returns updated streaks.
- `GET /api/habit-logs/calendar?month=YYYY-MM` - `200`; daily completion counts for the requested month.

## Phase 3 design decisions
- Weekdays use JavaScript numbering: `0` is Sunday through `6` Saturday.
- Weekly schedules repeat on each configured weekday; weekly schedules require at least one weekday because otherwise no occurrence can be determined.
- Request dates are user-local `YYYY-MM-DD` calendar dates and are stored as UTC-midnight date keys. The profile timezone determines the user's current local date for streak calculations.
- Current streaks ignore an incomplete occurrence on the current local day; missed earlier scheduled occurrences break a strict streak. Unscheduled days do not break a streak.
- Completion percentage covers scheduled occurrences from the habit start date through the current local date, including an incomplete scheduled current day, and is rounded to one decimal place.
- Habit history defaults to page 1 with 50 results; page size is capped at 100. Habit deletion removes associated logs before responding.

## Database collections and indexes
- `users`: unique `email`; `createdAt`.
- `habits`: category enum Health, Fitness, Learning, Productivity, Personal Development, Mindfulness, Lifestyle, Other; `(userId, status)`; `(userId, startDate)`.
- `habitLogs`: unique `(habitId, completionDate)`; `(userId, completionDate)`; `(habitId, completed)`.
- `achievements`: unique `code`.
- `userAchievements`: unique `(userId, achievementId)`.

## Environment variables
- `MONGODB_URI`
- `PORT`
- `NODE_ENV`
- `CORS_ORIGINS`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

## How to run it right now
From the repository root in PowerShell:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
Set-Location backend
npm install
npm test
npm run seed:achievements
npm start
```

Configure `JWT_SECRET` (at least 32 bytes), `JWT_EXPIRES_IN`, and `MONGODB_URI` in `backend\.env` before starting the API. `npm test` uses `mongodb-memory-server-core`, downloads its pinned MongoDB test binary on the first run, and never connects to `MONGODB_URI`.

## Tests
- Jest/Supertest tests cover health/CORS behavior, model indexes, authentication/profile behavior, habit CRUD and validation, ownership, cascade deletion, log upsert/undo, pagination/date/calendar APIs, and schedule-aware streak responses.
- Pure unit tests cover daily, selected-day, and weekly schedules; missed and undone occurrences; start-date/month/year boundaries; completion percentage; and Asia/Karachi versus UTC local dates.
- Test result: 5 suites and 32 tests passed on 2026-12-12.
- Production dependency audit: `npm audit --omit=dev` reports 0 vulnerabilities.

## Known issues / TODO
- MongoDB must be available separately; local MongoDB provisioning is not included.
- Achievement point values are not specified by the requirements; the existing seed uses starter values.
- The backend uses Mongoose 9, which requires Node.js 20.19 or newer.
- The first test run requires downloading the pinned MongoDB test binary; subsequent runs reuse the local cache.
- Logout is stateless: clients discard the token; an issued JWT remains valid until expiry.
- Analytics, achievement evaluation, frontend application code, and all later-phase features are intentionally not implemented.

## Next phase
Dashboard analytics.
