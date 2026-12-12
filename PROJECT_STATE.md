# Project State
_Last updated: 2026-12-12 13:13 +05:00_

## Current phase
Phase 2 - authentication and account profile

## Completed
- **Backend:** Express application, MongoDB connection configuration, centralized error handling, CORS allowlist, health endpoint, five Mongoose models, achievement seed script, JWT authentication, bcryptjs password hashing, Zod request validation, and authenticated profile routes.
- **Frontend:** Directory skeleton only; application code is not implemented.
- **DevOps:** `k8s/` and `monitoring/` directory skeletons only. Docker, Compose, Jenkins, and deployment configuration are not implemented.

## File and folder map
- `backend/src/app.js` - Express middleware and route setup.
- `backend/src/server.js` - MongoDB connection and HTTP server startup.
- `backend/src/config/` - Environment and database configuration.
- `backend/src/models/` - User, Habit, HabitLog, Achievement, and UserAchievement schemas.
- `backend/src/routes/` - Authentication, profile, and health API routes.
- `backend/src/middleware/` - JWT authentication, Zod body validation, not-found, and centralized error handlers.
- `backend/src/services/` - Registration/login and current-user profile operations.
- `backend/src/validators/authValidators.js` - Zod schemas for auth and profile request bodies.
- `backend/src/utils/publicUser.js` - Explicit safe user response projection.
- `backend/scripts/seedAchievements.js` - Idempotent seed for the seven initial achievements.
- `backend/src/tests/` - API/model tests, including auth integration tests using an isolated in-memory MongoDB.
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
- Jest/Supertest tests cover health/CORS behavior, model indexes, registration/login, duplicate and invalid credentials/input, bearer-token rejection (missing/invalid/expired), safe response fields, profile reads/updates, and logout.
- Test result: 2 suites and 16 tests passed on 2026-12-12.
- Production dependency audit: `npm audit --omit=dev` reports 0 vulnerabilities.

## Known issues / TODO
- MongoDB must be available separately; local MongoDB provisioning is not included.
- Habit category options, weekday encoding, and achievement point values are not specified by the requirements. The scaffold uses a small category enum, JavaScript weekday indices (`0` Sunday through `6` Saturday), and starter points.
- The backend uses Mongoose 9, which requires Node.js 20.19 or newer.
- The first test run requires downloading the pinned MongoDB test binary; subsequent runs reuse the local cache.
- Logout is stateless: clients discard the token; an issued JWT remains valid until expiry.
- Habit management and all later-phase features are intentionally not implemented.

## Next phase
Habit management.
