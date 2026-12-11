# Strivo Complete Development Strategy

## 1. Project Development Overview

Strivo will be delivered as a simple three-service web system: React frontend, Express REST backend, and MongoDB. DevOps delivery is a primary project goal, so infrastructure and pipeline work should be documented and implemented incrementally after the application stabilizes.

## 2. Selected Technology Stack

| Area | Technology | Justification |
|---|---|---|
| Frontend | React, Vite, JavaScript | Reusable component model and fast development |
| Styling | Tailwind CSS | Consistent responsive design with a small custom design system |
| Routing | React Router | Protected and public route organization |
| HTTP | Axios | Shared API configuration and centralized error handling |
| Charts | Chart.js, react-chartjs-2 | Accessible and configurable dashboard visualizations |
| Icons | Lucide React | Consistent, lightweight SVG icon set |
| Backend | Node.js, Express | Simple REST API and cohesive full-stack JavaScript |
| Authentication | JWT | Stateless bearer authentication |
| Passwords | bcryptjs | Password hashing without plain-text storage |
| Validation | Zod or Joi | Schema-based request validation |
| Database | MongoDB, Mongoose | Flexible document data and owner-focused relationships |
| Tests | Jest, Supertest | Backend unit and API integration tests |
| Containers | Docker, Compose | Repeatable local environments |
| CI/CD | Jenkins | Declarative build, test, publish, and deployment pipeline |
| Cloud | Azure Ubuntu VM | Public application and Docker/Kubernetes demonstration |
| Orchestration | Kubernetes | Deployments, Services, health checks, and resilience |
| Monitoring | Prometheus, Grafana | Feasible application and infrastructure metrics |

No change to this approved stack should be made without explaining a technical need and receiving approval.

## 3. System Architecture

```mermaid
flowchart LR
    Browser[React Web App] -->|HTTPS REST + JWT| API[Express REST API]
    API -->|Mongoose| Mongo[(MongoDB)]
    API -->|JSON| Browser
```

The frontend owns presentation and user interaction. The Express API owns validation, authentication, authorization, streak calculations, analytics, and achievement evaluation. MongoDB stores users and application state.

## 4. Frontend Architecture

```text
frontend/
  src/
    assets/
    components/
    layouts/
    pages/
    features/
    hooks/
    services/
    context/
    utils/
    styles/
```

- Feature components should own habit, tracking, analytics, and achievement presentation.
- Shared components should include buttons, inputs, cards, modals, badges, navigation, and loading states.
- Context should hold authentication state and theme preference.
- Services should centralize Axios calls.
- Protected routes verify session state and redirect unauthenticated visitors.
- Chart values come from API responses.

## 5. Backend Architecture

```text
backend/
  src/
    config/
    controllers/
    models/
    routes/
    middleware/
    services/
    validators/
    utils/
    tests/
```

- Routes map HTTP methods to controller functions.
- Middleware handles JWT verification and centralized errors.
- Controllers translate requests and responses.
- Services implement streak, analytics, ownership, and achievement logic.
- Models define Mongoose schemas and indexes.
- Validators prevent malformed and unexpected input.
- Tests isolate services and exercise APIs.

## 6. API Design Strategy

All APIs use JSON and bearer authentication for private resources. Request validation occurs before controller logic. Private resources are queried with the authenticated user ID.

### Authentication

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Obtain JWT | No |
| POST | `/api/auth/logout` | End frontend session | Yes |
| GET | `/api/auth/me` | Get current session identity | Yes |

### Users

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/users/me` | View profile | Yes |
| PATCH | `/api/users/me` | Edit profile | Yes |

### Habits

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/habits` | List owned habits | Yes |
| POST | `/api/habits` | Create habit | Yes |
| GET | `/api/habits/:habitId` | View owned habit | Yes |
| PATCH | `/api/habits/:habitId` | Update habit | Yes |
| DELETE | `/api/habits/:habitId` | Delete habit | Yes |
| PATCH | `/api/habits/:habitId/status` | Pause, archive, or reactivate | Yes |

### Habit Logs

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/habit-logs` | View bounded completion history | Yes |
| GET | `/api/habit-logs/date/:date` | List scheduled completions for date | Yes |
| PUT | `/api/habit-logs/:habitId/:date` | Set or correct completion | Yes |
| DELETE | `/api/habit-logs/:habitId/:date` | Undo completion | Yes |
| GET | `/api/habit-logs/calendar` | Return calendar activity | Yes |

### Analytics

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/analytics/dashboard` | Dashboard summary | Yes |
| GET | `/api/analytics/weekly` | Week completion data | Yes |
| GET | `/api/analytics/monthly` | Month completion data | Yes |
| GET | `/api/analytics/categories` | Category consistency | Yes |
| GET | `/api/analytics/habits/:habitId` | Habit-specific progress | Yes |

### Achievements

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/achievements` | List definitions | Yes |
| GET | `/api/achievements/me` | List owned progress and unlocked badges | Yes |

The final implementation may introduce bounded aggregate endpoints, but it will not expose additional private resources.

## 7. MongoDB Database Architecture

- `users`: account identity and preferences.
- `habits`: owner-owned schedule definitions.
- `habitLogs`: completion state per habit and local date.
- `achievements`: backend achievement definitions.
- `userAchievements`: one unlock record per user/achievement pair.

Indexes support login, owner lists, date ranges, and achievement uniqueness. Every private model is rooted in `userId`, and habit-log ownership is validated against the habit owner.

## 8. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React
    participant A as Express
    participant D as MongoDB

    U->>F: Submit credentials
    F->>A: POST /api/auth/login
    A->>D: Find user by email
    D-->>A: Password hash
    A->>A: Verify bcrypt password
    A-->>F: Signed JWT
    F->>F: Store session and apply Authorization header
    F->>A: Protected request
    A->>A: Verify JWT and derive user ID
    A->>D: Owner-scoped query
    D-->>A: Owned data
    A-->>F: JSON response
```

JWT storage and CSRF strategies will be finalized during authentication implementation. The first implementation will not expose the token to application analytics or third-party services.

## 9. Habit Completion Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React
    participant A as Express
    participant S as Habit Service
    participant ACH as Achievement Service
    participant D as MongoDB

    U->>F: Complete habit
    F->>A: PUT completion
    A->>A: Validate token and date
    A->>S: Verify habit ownership and schedule
    S->>D: Upsert completion once
    S->>S: Recalculate streak and progress
    S->>ACH: Evaluate achievement criteria
    ACH->>D: Insert only missing unlock records
    D-->>A: Updated metrics and unlocks
    A-->>F: Completion response
    F-->>U: Updated UI and badge notification
```

## 10. Streak Calculation Strategy

Streak calculations should be implemented in a pure backend service.

- Normalize the completion date to a local calendar date.
- Ignore dates before the habit start date.
- Generate or query only scheduled occurrences.
- Daily habits require every scheduled day.
- Selected-day habits require only configured weekdays.
- Weekly habits require completion for its configured scheduled day or days in the relevant week.
- Duplicate logs are prevented by unique indexes.
- A missed scheduled occurrence ends the current strict streak.
- The longest streak retains the highest completed consecutive scheduled sequence.
- Unscheduled days do not count as breaks.
- Undoing a completion recalculates all affected streak values.

Timezone tests will use fixed UTC offsets and date fixtures.

## 11. Achievement Evaluation

Achievements are stored definitions with a stable code and criteria. The backend evaluates:

- `FIRST_STEP`: total completions >= 1.
- `GETTING_STARTED`: total completions >= 5.
- `SEVEN_DAY_WARRIOR`: maximum or current streak >= 7.
- `CONSISTENCY_PRO`: maximum or current streak >= 30.
- `PERFECT_WEEK`: all scheduled habits complete for at least one complete week.
- `GOAL_CRUSHER`: total completions >= 100.
- `HABIT_MASTER`: total completions >= 250.

Evaluation occurs after completion, undo, or other streak-affecting events. MongoDB uniqueness prevents duplicate awards. The response includes only newly unlocked achievements.

```mermaid
flowchart TD
    Event[Completion or Undo Event] --> Recalculate[Recalculate total and streak metrics]
    Recalculate --> Rules[Load active achievement rules]
    Rules --> Check{Criterion met?}
    Check -->|No| Stop[No new award]
    Check -->|Yes| Unique{UserAchievement exists?}
    Unique -->|Yes| Stop
    Unique -->|No| Award[Insert unlock record]
    Award --> Notify[Return newly unlocked achievement]
```

## 12. Dashboard Analytics Strategy

The backend calculates dashboard aggregates instead of trusting frontend totals. It uses indexed owner and date queries. Week and month ranges are based on the user's timezone. Empty datasets remain valid response objects with zero values, not fabricated examples.

## 13. Error Handling Strategy

The backend uses a centralized error middleware and safe, consistent response shape. Validation errors map to `400`; authentication to `401`; authorization to `403`; missing resources to `404`; conflicts to `409`; unexpected failures to `500`. API logs include request correlation and server context but never password or secret values.

## 14. Validation Strategy

- Validate all mutating requests at the route boundary.
- Normalize email and date values.
- Validate enums and scheduled weekday arrays.
- Validate object identifiers before database calls.
- Sanitize text fields by trimming and rejecting control-only values.
- Keep frontend validation aligned with but never more authoritative than backend validation.

## 15. Security Strategy

- bcrypt/bcryptjs password hashing.
- Signed JWTs with expiration.
- JWT verification middleware on private routes.
- Explicit owner-scoped queries.
- Environment-only secrets.
- CORS allowlist.
- Unique indexes for duplicate-sensitive resources.
- Mongoose field validation and strict schemas.
- Dependency scanning and image updates.
- No secrets in GitHub, logs, or Docker build layers.

## 16. Testing Strategy

### Backend Unit Tests

- Password hashing and credential verification.
- Schedule parsing.
- Streak service.
- Completion duplicate handling.
- Achievement rules.
- Analytics date boundaries.

### API Integration Tests

- Registration and login.
- Protected route rejection.
- User ownership.
- Habit CRUD.
- Completion and undo.
- Streak and achievement responses.
- Validation and error status codes.

### Frontend Tests

The initial implementation should add focused browser or component tests for protected routing, habit forms, completion interactions, loading states, and responsive navigation.

The pipeline must stop deployment when tests fail.

## 17. Git and GitHub Collaboration

- One shared repository.
- `main` is stable and demo-ready.
- Feature branches use names such as `feature/authentication`, `feature/habit-tracking`, or `devops/docker`.
- Pull requests require a review and successful CI checks.
- Commit messages describe an observable change.
- A `.gitignore` excludes environment files, dependencies, build output, and local secrets.
- `.env.example` documents variable names and safe placeholders.

Every team member should complete meaningful code, testing, or infrastructure work and contribute through commits and pull requests.

## 18. Docker Strategy

Create separate frontend and backend Dockerfiles. The frontend image can build React through Vite and serve static output with a lightweight server. The backend image installs production dependencies, runs as a non-root user where practical, exposes one API port, and uses environment configuration.

Both images will include health-ready endpoints or startup configuration and exclude development-only dependencies where feasible.

## 19. Docker Compose Strategy

Docker Compose will provide:

- React frontend service.
- Express backend service.
- MongoDB service.
- Named volumes for database persistence.
- Internal service networking.
- Environment variable references.
- One command for local startup and clear teardown instructions.

## 20. Jenkins CI/CD Strategy

```mermaid
flowchart LR
    Trigger[GitHub Webhook or Poll SCM] --> Checkout[Checkout]
    Checkout --> Install[Install Dependencies]
    Install --> Test[Lint and Test]
    Test --> Build[Build Docker Images]
    Build --> Publish[Publish Tagged Images]
    Publish --> Deploy[Deploy to Kubernetes]
```

The declarative pipeline should include:

- Checkout stage.
- Dependency installation.
- Frontend and backend tests.
- Docker image build.
- Registry login and image publishing.
- Kubernetes deployment stage.
- Post-build status reporting.

A failed test or build stops deployment. Image tags will use commit or build identifiers.

## 21. Azure Deployment Strategy

The application may run on an Azure Ubuntu virtual machine with Docker and Kubernetes tooling. Server hardening includes SSH keys, firewall rules, patching, least-privilege deployment credentials, and non-root container processes.

## 22. Kubernetes Deployment Strategy

The `k8s/` directory will contain:

- Frontend Deployment and Service.
- Backend Deployment and Service.
- MongoDB Deployment or persistent database configuration.
- ConfigMaps for non-secret configuration.
- Kubernetes Secrets for credentials and JWT configuration.
- Readiness and liveness probes.
- CPU and memory requests and limits.
- Rolling update configuration.

The additional supported capability will be rolling updates with rollback or horizontal pod autoscaling. Persistent storage for MongoDB is preferred for a portfolio demonstration.

## 23. Monitoring Strategy

The backend will expose a health endpoint and, where feasible, Prometheus-compatible metrics for HTTP request totals and duration. Prometheus collects metrics and Grafana displays application and container dashboards. Kubernetes resource metrics complement application metrics.

## 24. Environment Configuration

Frontend variables should contain only public API configuration. Backend variables should include database URI, JWT secret, allowed origins, and environment mode. `.env.example` contains names and placeholders only.

## 25. Project Directory Structure

```text
strivo/
├── frontend/
├── backend/
├── docker-compose.yml
├── Jenkinsfile
├── k8s/
├── monitoring/
├── docs/
│   ├── 01-Project-Requirements-Document.md
│   ├── 02-Development-Strategy.md
│   └── 03-Theme-and-UI-UX-Guidelines.md
├── .gitignore
└── README.md
```

This keeps one application, one API, and one database while separating deployment artifacts.

## 26. Development Phases

1. Documentation and planning.
2. Monorepo setup and toolchain.
3. Authentication.
4. Habit management.
5. Tracking and streak calculations.
6. Dashboard and analytics.
7. Achievement system.
8. Profile and settings.
9. Automated test coverage.
10. Docker and Compose.
11. Jenkins pipeline.
12. Azure and Kubernetes deployment.
13. Monitoring.
14. README and final demonstration.

## 27. Milestones and Deliverables

| Milestone | Deliverable |
|---|---|
| M1 | Approved requirements and design documents |
| M2 | Running frontend/backend skeleton |
| M3 | Authentication and private account data |
| M4 | Habit CRUD and scheduling |
| M5 | Verified completion, undo, and streak logic |
| M6 | Real dashboard and charts |
| M7 | Backend achievement awards |
| M8 | Docker Compose local deployment |
| M9 | Jenkins build and test pipeline |
| M10 | Azure/Kubernetes deployment |
| M11 | Monitoring and final documentation |

## 28. Five-Member Team Responsibility Allocation

Member allocations are role-based and should remain flexible.

| Role | Responsibility |
|---|---|
| Frontend Lead | React structure, routing, forms, and visual components |
| Backend Lead | Express architecture, authentication, models, and APIs |
| Data and Analytics Lead | Mongoose data design, streaks, logs, charts, and metrics |
| DevOps Lead | Docker, Compose, Jenkins, Azure, and Kubernetes |
| QA and UI Lead | Testing, accessibility, responsive review, and documentation |

No member owns only documentation or only coding. Each should have meaningful commits and pull requests.

## 29. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Streak errors | Pure unit-tested service and timezone fixtures |
| Pipeline deploys failing build | Tests and smoke checks gate deployment |
| Cloud credential leakage | Environment variables and Kubernetes Secrets |
| Kubernetes complexity | One simple stack and standard YAML |
| MongoDB state loss | Persistent volume and backup demonstration |
| Unequal contribution | Branch and pull request tracking |
| Scope creep | Initial requirements freeze |

## 30. Final Deployment and Demonstration Plan

1. Merge and tag the approved release.
2. Jenkins builds and tests the application.
3. Jenkins publishes versioned frontend and backend images.
4. Kubernetes applies configuration and secrets.
5. Deployments perform rolling updates and pass health probes.
6. Demonstrate application registration and private habit workflows.
7. Demonstrate streak correction and achievement unlocking.
8. Demonstrate self-healing or rollback.
9. Show Grafana or Prometheus metrics if deployed.
10. Provide final URLs, documentation, test results, and known limitations.
