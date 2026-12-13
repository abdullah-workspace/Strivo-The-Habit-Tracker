# Project State
_Last updated: 2026-12-13 14:47 +05:00_

## Current phase
Phase 5a - frontend foundation, authentication UI, and warm-neutral theme/landing redesign

## Completed
- **Backend:** Express application, MongoDB connection configuration, centralized error handling, CORS allowlist, health endpoint, five Mongoose models, achievement seed script, JWT authentication, bcryptjs password hashing, Zod request validation, authenticated profile routes, owner-scoped habit CRUD/status APIs, habit-log history/calendar/completion/undo APIs, pure scheduling/streak calculations, owner-scoped analytics APIs, and database-driven achievement evaluation.
- **Frontend:** Vite + React JavaScript application with Tailwind CSS, React Router, Axios, Lucide React, Chart.js/react-chartjs-2, accessible warm cream/brown/gold light and dark themes, redesigned responsive landing page, shared token-based components, bearer-token API/auth services, session restoration, protected/public routes, responsive app navigation, login/register pages, route error boundary, and placeholder views for later application pages.
- **DevOps:** `k8s/` and `monitoring/` directory skeletons only. Docker, Compose, Jenkins, and deployment configuration are not implemented.

## File and folder map
- `backend/src/app.js` - Express middleware and route setup.
- `backend/src/server.js` - MongoDB connection and HTTP server startup.
- `backend/src/config/` - Environment and database configuration.
- `backend/src/models/` - User, Habit, HabitLog, Achievement, and UserAchievement schemas.
- `backend/src/routes/` - Authentication, profile, health, habit, and habit-log API routes.
- `backend/src/controllers/habitController.js` - Authenticated habit CRUD and status handlers.
- `backend/src/controllers/habitLogController.js` - History, date view, completion, undo, and calendar handlers.
- `backend/src/controllers/analyticsController.js` and `achievementController.js` - Analytics and achievement API handlers.
- `backend/src/middleware/` - JWT authentication, Zod body validation, not-found, and centralized error handlers.
- `backend/src/services/scheduleService.js` - Pure schedule checks and scheduled-date generation.
- `backend/src/services/streakService.js` - Pure current/longest streak and completion percentage calculations.
- `backend/src/services/habitService.js` and `habitLogService.js` - Owner-scoped persistence and API workflows.
- `backend/src/services/analyticsDateService.js` and `analyticsCalculations.js` - Timezone date ranges and pure analytics calculations.
- `backend/src/services/analyticsService.js` - Indexed, owner-scoped dashboard, weekly, monthly, category, and habit analytics.
- `backend/src/services/achievementRules.js` and `achievementService.js` - Pure achievement rules and race-safe progress/unlock persistence.
- `backend/src/validators/` - Zod schemas for authentication, profile, habits, logs, and analytics requests.
- `backend/src/utils/calendarDate.js` - Calendar-date normalization and timezone conversion helpers.
- `backend/src/utils/publicUser.js` - Explicit safe user response projection.
- `backend/scripts/seedAchievements.js` - Idempotent seed for the seven initial achievements.
- `backend/src/tests/` - API/model, analytics, achievement, and pure service tests; integration tests use an isolated in-memory MongoDB.
- `frontend/src/main.jsx` and `App.jsx` - Vite application entry and public/protected route map.
- `frontend/src/context/ThemeContext.jsx` and `AuthContext.jsx` - Local theme preference and authentication/session state.
- `frontend/src/services/api.js` and `authService.js` - Environment-configured Axios client, bearer token, 401 handling, and backend auth API calls.
- `frontend/src/components/` - Shared form, feedback, modal, progress, badge, theme, and route-guard components.
- `frontend/src/constants/chartPalette.js` - Shared brown, gold, amber, sand, and neutral Chart.js colors.
- `frontend/src/components/ErrorBoundary.jsx` - Catches route render crashes and presents a visible reload screen.
- `frontend/src/layouts/` - Split authentication layout and responsive desktop/mobile app navigation.
- `frontend/src/layouts/AppLayout.test.jsx` - Authenticated layout, logout error, and `/app/*` route rendering tests.
- `frontend/src/pages/` - Landing, login, registration, and later-feature placeholder pages.
- `frontend/src/styles/index.css` and `frontend/tailwind.config.js` - Theme CSS variables and Tailwind token bindings.
- `frontend/src/test/` - Vitest and React Testing Library setup; route, login, theme, and modal tests.
- `frontend/.env.example` - Public frontend API base URL (`VITE_API_URL`).
- `frontend/package.json` - Frontend runtime, test, and build scripts/dependencies.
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
- `GET /api/analytics/dashboard` - `200`; timezone-aware daily, weekly, and monthly progress, streak highlights, recent activity, and upcoming scheduled habits.
- `GET /api/analytics/weekly?date=YYYY-MM-DD` - `200`; scheduled and completed counts per day for a Monday-Sunday week.
- `GET /api/analytics/monthly?month=YYYY-MM` - `200`; scheduled and completed counts per day for a calendar month.
- `GET /api/analytics/categories?from=YYYY-MM-DD&to=YYYY-MM-DD` - `200`; category consistency for active owned habits.
- `GET /api/analytics/habits/:habitId` - `200`; owned habit progress, bounded history, and streak metrics; `404` when not owned.
- `GET /api/achievements` - `200`; active achievement definitions.
- `GET /api/achievements/me` - `200`; all achievement definitions with the user's locked/unlocked state, `unlockedAt`, and progress.

## Phase 4 design decisions
- Analytics read persisted data only and scope every private query to the authenticated `userId`. Dashboard, weekly, monthly, and category summaries use active habits; per-habit analytics can read any owned habit.
- Week ranges start Monday and month/week defaults use the authenticated user's timezone. Weekly analytics accepts `date`; monthly analytics accepts `month`. Category and per-habit endpoints accept paired `from`/`to` dates capped at 366 days, defaulting to the preceding 30 local calendar days through today.
- Empty data produces zero-valued summary objects. Dashboard recent activity is limited to 10 records and upcoming scheduled occurrences to 20.
- Achievement thresholds and activation are read from active `Achievement` records. The seven seeded rules are `FIRST_STEP`, `GETTING_STARTED` (5 completions), `SEVEN_DAY_WARRIOR` (7-day streak), `CONSISTENCY_PRO` (30-day streak), `PERFECT_WEEK`, `GOAL_CRUSHER` (100 completions), and `HABIT_MASTER` (250 completions).
- `PERFECT_WEEK` counts fully completed Monday-Sunday weeks across active habits and excludes the current partial week. Completion and undo both recalculate achievement progress; only newly unlocked achievements are returned, and prior unlocks with their original `unlockedAt` are never revoked.
- The unique `(userId, achievementId)` index plus duplicate-key recovery prevents repeated or concurrent completions from awarding duplicate achievements. Achievement calculations remain in pure functions separate from database access.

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
- `VITE_API_URL`

## How to run it right now
Configure `backend\.env` with the MongoDB and JWT values first. Run the backend in one PowerShell terminal from the repository root:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
Set-Location backend
npm install
npm test
npm run seed:achievements
$env:PORT = '5000'
npm start
```

Configure `JWT_SECRET` (at least 32 bytes), `JWT_EXPIRES_IN`, and `MONGODB_URI` in `backend\.env` before starting the API. `npm test` uses `mongodb-memory-server-core`, downloads its pinned MongoDB test binary on the first run, and never connects to `MONGODB_URI`.
In a second PowerShell terminal from the repository root, run the frontend:

```powershell
Set-Location frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm test
npm run build
npm run dev
```

The frontend defaults `VITE_API_URL` to `http://localhost:5000/api`; the backend example allowlist includes `http://localhost:5173`. Verify the backend using `Invoke-RestMethod http://localhost:5000/api/health` and open `http://localhost:5173`.

## Tests
- Jest/Supertest tests cover health/CORS behavior, model indexes, authentication/profile behavior, habit CRUD and validation, ownership, cascade deletion, log upsert/undo, pagination/date/calendar APIs, and schedule-aware streak responses.
- Pure unit tests cover daily, selected-day, and weekly schedules; missed and undone occurrences; start-date/month/year boundaries; completion percentage; and Asia/Karachi versus UTC local dates.
- Analytics and achievement tests cover empty summaries, month/year boundaries, owner isolation, per-habit progress, all seven rule thresholds, concurrent/repeated completion, newly unlocked response values, and non-revocation on undo.
- Backend test result: 8 suites and 49 tests passed on 2026-12-12.
- Frontend tests: Vitest/React Testing Library coverage for protected-route redirection/access, login validation/submission/server errors, system/saved theme behavior, and modal focus/keyboard handling.
- Frontend tests: AppLayout/sidebar and outlet, logout failure feedback, each `/app/*` route, and route error-boundary fallback are covered.
- Frontend test result: 6 files and 18 tests passed; production Vite build succeeded on 2026-12-13.
- Frontend theme uses the warm-neutral palette in `docs/03-Theme-and-UI-UX-Guidelines.md`; landing page includes a labeled sample illustration, four features, a three-step guide, and final registration CTA.
- Browser verification rendered Landing, Login, Register, and all seven `/app/*` routes in both themes at 390px and 1280px widths with no horizontal overflow.
- Audited contrast ratios pass in both themes: secondary text 6.36:1 light / 11.22:1 dark; focus/link 4.95:1 / 9.60:1; borders 3.01:1 / 3.97:1; primary button text 6.94:1 in each; gold progress fill/track 3.99:1 / 3.07:1.
- Production dependency audit: `npm audit --omit=dev` reports 0 vulnerabilities.
- Frontend dependency audit: `npm audit` reports 0 vulnerabilities.

## Known issues / TODO
- MongoDB must be available separately; local MongoDB provisioning is not included.
- Achievement point values are not specified by the requirements; the existing seed uses starter values.
- The backend uses Mongoose 9, which requires Node.js 20.19 or newer.
- The first test run requires downloading the pinned MongoDB test binary; subsequent runs reuse the local cache.
- Logout is stateless: clients discard the token; an issued JWT remains valid until expiry.
- Habit management, daily tracking, dashboard analytics, achievement, profile, and settings frontend pages are placeholders; frontend feature workflows are not implemented.
- Docker, Compose, Jenkins, Azure/Kubernetes, and monitoring features are not implemented.

## Next phase
Frontend feature pages and API integration (not started).
