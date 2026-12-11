# Strivo

Strivo is a habit-tracking application built with the approved React, Express, and MongoDB stack. This repository currently contains the Phase 1 monorepo skeleton and backend foundation; authentication and later application features are not implemented yet.

## Repository layout

```text
frontend/                 Frontend structure reserved for the React application
backend/                  Express API, Mongoose models, seed script, and tests
k8s/                      Kubernetes structure reserved for a later phase
monitoring/               Monitoring structure reserved for a later phase
docs/                     Requirements, development strategy, and UI guidelines
PROJECT_STATE.md          Current implementation state and verification notes
```

## Backend setup

Requirements: Node.js 20.19+ and a reachable MongoDB instance.

From the repository root in PowerShell:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
Set-Location backend
npm install
npm test
npm run seed:achievements
npm start
```

Set `MONGODB_URI` in `backend\.env` to the MongoDB connection string for your environment. The example uses a local MongoDB database. The seed command inserts or updates the seven initial achievement definitions and can safely be run more than once.

The API listens on `http://localhost:3000` by default. Verify it with:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

`CORS_ORIGINS` is a comma-separated allowlist. The example allows the Vite development origin `http://localhost:5173`; requests without an `Origin` header are also accepted for non-browser clients.

## Current API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | API liveness and MongoDB connection state |

Authentication and private application endpoints are intentionally not included in this phase.

## Verification checklist

- [ ] MongoDB is reachable using the configured `MONGODB_URI`.
- [ ] `npm test` passes from `backend`.
- [ ] `npm run seed:achievements` completes and can be repeated.
- [ ] The API starts with `npm start`.
- [ ] `GET /api/health` returns the API and database state.
- [ ] A browser request from an origin in `CORS_ORIGINS` is allowed; an unlisted origin is rejected.
