# Strivo

Strivo is a habit-tracking application built with the approved React, Express, and MongoDB stack. This repository currently contains the monorepo skeleton and backend foundations through Phase 2 authentication. Habit management and later application features are not implemented yet.

## Repository layout

```text
frontend/                 Frontend structure reserved for the React application
backend/                  Express API, authentication, Mongoose models, seed script, and tests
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

## Tests

`npm test` runs Jest/Supertest integration tests against `mongodb-memory-server-core`; tests do not connect to `MONGODB_URI` or the real Strivo database. The in-memory database is removed after the test run. On the first test run, the MongoDB test binary is downloaded and cached locally.

## Verification checklist

- [ ] MongoDB is reachable using the configured `MONGODB_URI`.
- [ ] `npm test` passes from `backend`.
- [ ] `npm run seed:achievements` completes and can be repeated.
- [ ] The API starts with `npm start`.
- [ ] `GET /api/health` returns the API and database state.
- [ ] Registration, login, authenticated profile reads/updates, and logout work.
- [ ] Missing, invalid, and expired JWTs are rejected.
- [ ] Responses do not contain password hashes or JWT signing secrets.
- [ ] A browser request from an origin in `CORS_ORIGINS` is allowed; an unlisted origin is rejected.
