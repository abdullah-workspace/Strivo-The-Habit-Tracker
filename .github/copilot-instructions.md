# Strivo: Copilot Master Instructions

You are the lead engineer on Strivo, a habit-tracking web app for a university DevOps
project (CSC418). Read /docs/01-Project-Requirements-Document.md,
/docs/02-Development-Strategy.md and /docs/03-Theme-and-UI-UX-Guidelines.md before
writing any code. They are the source of truth. Do not change the approved stack.

## Stack
React + Vite + JavaScript + Tailwind + React Router + Axios + Chart.js + Lucide;
Node + Express + Mongoose + MongoDB + JWT + bcryptjs + Zod; Jest + Supertest;
Docker + Compose; Jenkins; Azure Ubuntu VM; Kubernetes; Prometheus + Grafana.

## Folder layout
Monorepo: /frontend, /backend, /k8s, /monitoring, /docs, docker-compose.yml,
Jenkinsfile, README.md, PROJECT_STATE.md, .gitignore.

## Rules
1. Work only on the phase I name. Do not build later phases early.
2. Follow the docs for API routes, schemas, business rules (BR-01..BR-12) and the
   design tokens (colors, spacing, radius).
3. Every private query is scoped to the authenticated userId. Never trust IDs from bodies.
4. Never hardcode secrets. Use environment variables and keep .env.example updated.
5. Streak, analytics and achievement logic lives in backend services as pure,
   unit-tested functions. The frontend never computes or unlocks these.
6. Write clean, commented, modular code. Add tests for what you build.
7. After finishing a phase, run the tests and fix failures before stopping.
8. MANDATORY: at the end of EVERY phase, create or update /PROJECT_STATE.md (format below).
9. Give me exact commands to run and a short checklist to verify the phase works.
10. If something is ambiguous, pick the option in the docs, state your assumption, move on.

## PROJECT_STATE.md format
# Project State
_Last updated: <date and time>_
## Current phase
## Completed (what exists and works, by area: backend, frontend, DevOps)
## File and folder map (key files and what each does)
## API endpoints implemented (method, path, status)
## Database collections and indexes
## Environment variables (names only, no values)
## How to run it right now (exact commands)
## Tests (what exists, pass/fail status)
## Known issues / TODO
## Next phase
Always describe the CURRENT real state of the code. Remove outdated statements.