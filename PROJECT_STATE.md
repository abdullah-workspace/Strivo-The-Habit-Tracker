# Project State
_Last updated: 2026-12-11 22:39 +05:00_

## Current phase
Phase 1 - monorepo and backend foundation

## Completed
- **Backend:** Express application, MongoDB connection configuration, centralized error handling, CORS allowlist, health endpoint, five Mongoose models, achievement seed script, and Jest/Supertest tests.
- **Frontend:** Directory skeleton only; application code is not implemented.
- **DevOps:** `k8s/` and `monitoring/` directory skeletons only. Docker, Compose, Jenkins, and deployment configuration are not implemented.

## File and folder map
- `backend/src/app.js` - Express middleware and route setup.
- `backend/src/server.js` - MongoDB connection and HTTP server startup.
- `backend/src/config/` - Environment and database configuration.
- `backend/src/models/` - User, Habit, HabitLog, Achievement, and UserAchievement schemas.
- `backend/src/routes/` - API route definitions, including health.
- `backend/src/middleware/` - Not-found and centralized error handlers.
- `backend/scripts/seedAchievements.js` - Idempotent seed for the seven initial achievements.
- `backend/src/tests/` - API and model/index tests.
- `frontend/src/` - Reserved React application folders.
- `docs/` - Approved project requirements, development strategy, and UI/UX guidelines.
- `README.md` - Setup commands and current API usage.
- `.gitignore` - Excludes environment files, dependencies, and generated output.

## API endpoints implemented
- `GET /api/health` - `200` with API and database connection state.

## Database collections and indexes
- `users`: unique `email`; `createdAt`.
- `habits`: `(userId, status)`; `(userId, startDate)`.
- `habitLogs`: unique `(habitId, completionDate)`; `(userId, completionDate)`; `(habitId, completed)`.
- `achievements`: unique `code`.
- `userAchievements`: unique `(userId, achievementId)`.

## Environment variables
- `MONGODB_URI`
- `PORT`
- `NODE_ENV`
- `CORS_ORIGINS`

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

## Tests
- Jest/Supertest tests cover health responses, CORS behavior, model fields, and required index definitions.
- Test result: pass, 1 suite / 6 tests.
- Production dependency audit: `npm audit --omit=dev` reports 0 vulnerabilities.

## Known issues / TODO
- MongoDB must be available separately; local MongoDB provisioning is not included.
- Habit category options, weekday encoding, and achievement point values are not specified by the requirements. The scaffold uses a small category enum, JavaScript weekday indices (`0` Sunday through `6` Saturday), and starter points.
- The backend uses Mongoose 9, which requires Node.js 20.19 or newer.
- The full dependency audit reports a moderate dev-only `glob` advisory through Jest 29; the production dependency audit is clean.
- Authentication, business logic, and private API routes are intentionally not implemented.

## Next phase
Authentication and account management.
