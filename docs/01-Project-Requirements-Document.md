# Strivo Project Requirements Document

**Project:** Strivo - Habit Tracking & Personal Productivity Platform  
**Tagline:** Build Better. Become Better.  
**Document type:** Software Requirements Specification  
**Status:** Planning phase

## 1. Project Overview

Strivo is a responsive personal productivity web application that helps users build positive habits, maintain consistency, track progress, earn achievements, and understand their activity through meaningful analytics.

The product will feel like a polished, calm, professional SaaS platform rather than a basic CRUD application. The initial release will use a React frontend, Express REST API, and MongoDB database.

## 2. Background and Problem Statement

People often struggle to maintain habits because progress is difficult to observe and missed actions have little visible context. Generic task applications do not provide scheduled habit tracking, streak logic, completion history, or consistency-based achievements.

Strivo will provide one focused product for defining habits, completing scheduled actions, reviewing historical performance, and receiving progress feedback.

## 3. Proposed Solution

Strivo will give each user a private account and dashboard. Users can create scheduled habits, record scheduled completions, correct mistakes, review calendar history, analyze progress, and unlock achievements evaluated by the backend.

The first release will prioritize correctness and reliability over breadth. A small set of fully implemented features is more valuable than many incomplete features.

## 4. Project Objectives

- Enable users to create, organize, edit, pause, archive, reactivate, and delete habits.
- Support daily, weekly, and selected-day schedules.
- Track scheduled completions, current streaks, longest streaks, and completion percentages.
- Present personalized dashboard and progress analytics.
- Award achievement badges only through verified backend events.
- Protect private user and habit data with authentication and authorization.
- Provide a responsive and accessible experience.
- Establish a foundation suitable for Docker, Jenkins, Azure, Kubernetes, and monitoring.

## 5. Project Scope

### 5.1 In Scope

- Registration, login, logout, profile viewing, and basic profile editing.
- JWT authentication and protected API routes.
- Habit and category management.
- Daily, weekly, and selected-day scheduling.
- Completion history and calendar activity.
- Schedule-aware streak calculation.
- Dashboard metrics and Chart.js visualizations.
- Backend-defined achievements and progress.
- Light and dark themes.
- Automated backend and focused frontend tests.
- Local Docker support and DevOps implementation documentation.

### 5.2 Out of Scope for the Initial Release

- Native mobile applications.
- Social accounts or public leaderboards.
- Team or shared habit workspaces.
- Real-time collaboration.
- Push notifications and SMS.
- Third-party calendar synchronization.
- Payment, subscription, or marketplace features.
- Artificial scheduling suggestions or AI coaching.
- Microservices or event-driven infrastructure.

## 6. Target Users

- Students building study habits.
- Professionals managing recurring productivity actions.
- Individuals establishing health or mindfulness routines.
- Users who benefit from streaks and visible progress.

## 7. User Roles

### Registered User

Can manage their profile, habits, logs, analytics, and achievements.

### Unauthenticated Visitor

Can view public landing, login, and registration pages.

### System

Creates habit logs, recalculates streaks, evaluates achievements, and protects all private resources.

## 8. Functional Requirements

### Authentication and Account Management

- **FR-01:** The system shall allow a visitor to register with a name, unique email, and password.
- **FR-02:** The system shall validate registration fields and reject invalid or duplicate values.
- **FR-03:** The system shall store passwords only as bcrypt or bcryptjs hashes.
- **FR-04:** The system shall allow a registered user to log in with valid credentials.
- **FR-05:** The system shall issue a JWT for authenticated sessions.
- **FR-06:** The system shall reject requests to protected routes without a valid JWT.
- **FR-07:** The system shall allow an authenticated user to log out.
- **FR-08:** The system shall allow a user to view and edit their name, timezone, and basic profile fields.
- **FR-09:** The system shall never return password hashes or authentication secrets in API responses.

### Habit Management

- **FR-10:** The system shall allow a user to create a habit with name, description, category, frequency, scheduled days, optional target, unit, and start date.
- **FR-11:** The system shall allow a user to edit a habit.
- **FR-12:** The system shall allow a user to delete a habit with appropriate confirmation.
- **FR-13:** The system shall allow a user to view only their own habits.
- **FR-14:** The system shall support Health, Fitness, Learning, Productivity, Personal Development, Mindfulness, Lifestyle, and Other categories.
- **FR-15:** The system shall support daily, weekly, and selected-day frequencies.
- **FR-16:** The system shall prevent selected-day habits from being configured with no scheduled days.
- **FR-17:** The system shall support active, paused, and archived habit statuses.
- **FR-18:** The system shall allow a user to pause, archive, reactivate, or delete a habit.
- **FR-19:** The system shall reject habit changes by users who do not own the habit.

### Daily Tracking and Streaks

- **FR-20:** The system shall show habits scheduled for the user's selected tracking date.
- **FR-21:** The system shall allow a user to complete a scheduled habit.
- **FR-22:** The system shall allow a user to undo a completion or correct an earlier completion.
- **FR-23:** The system shall prevent duplicate completion records for the same habit and date.
- **FR-24:** The system shall store the completion date consistently using the user's timezone.
- **FR-25:** The system shall display historical completion records.
- **FR-26:** The system shall provide a calendar-based activity view.
- **FR-27:** The system shall calculate a schedule-aware current streak.
- **FR-28:** The system shall calculate a schedule-aware longest streak.
- **FR-29:** The system shall calculate completed scheduled habits as a completion percentage.
- **FR-30:** The system shall define missed scheduled days as non-completed scheduled occurrences.
- **FR-31:** The system shall not count unscheduled days as streak breaks.

### Dashboard and Analytics

- **FR-32:** The dashboard shall show a personalized welcome message.
- **FR-33:** The dashboard shall show the number of active habits.
- **FR-34:** The dashboard shall show habits completed today and today's completion percentage.
- **FR-35:** The dashboard shall show current and longest streak highlights.
- **FR-36:** The dashboard shall show weekly and monthly progress from backend data.
- **FR-37:** The dashboard shall show recent activity.
- **FR-38:** The dashboard shall show upcoming scheduled habits.
- **FR-39:** Analytics shall include a weekly completion chart.
- **FR-40:** Analytics shall include a monthly progress chart.
- **FR-41:** Analytics shall include habit consistency and category-wise progress.
- **FR-42:** All analytics endpoints shall be owner-protected and use real stored data.

### Achievements

- **FR-43:** The system shall define available achievement criteria in the backend.
- **FR-44:** The system shall evaluate achievement eligibility when habit completion changes occur.
- **FR-45:** The system shall award each achievement once per user.
- **FR-46:** The system shall store the unlock date for every awarded achievement.
- **FR-47:** The system shall display locked and unlocked achievement states.
- **FR-48:** The system shall show progress toward selected achievements when practical.
- **FR-49:** The system shall return newly unlocked achievements after a completion event.
- **FR-50:** Frontend state shall not be used to create or unlock achievements.

## 9. Non-Functional Requirements

- **NFR-01:** Protected endpoints shall respond within two seconds for 95 percent of normal requests.
- **NFR-02:** Passwords shall never be stored as plain text.
- **NFR-03:** The application shall remain usable on desktop, tablet, and mobile viewports.
- **NFR-04:** Interactive controls shall have visible keyboard focus and accessible labels.
- **NFR-05:** Loading, empty, validation, error, and success states shall be visible.
- **NFR-06:** API validation shall reject malformed JSON and invalid field values.
- **NFR-07:** User-facing errors shall avoid exposing implementation details or secrets.
- **NFR-08:** The frontend shall not maintain source-of-truth completion or achievement state.
- **NFR-09:** Critical services shall expose health information for deployment checks.
- **NFR-10:** Application configuration shall be supplied through environment variables.

## 10. Detailed Feature Descriptions

### 10.1 User Authentication and Account Management

Visitors register and log in through validated forms. Authentication uses a signed JWT and protected routes. Each private request verifies ownership. The profile page allows basic identity and timezone editing.

### 10.2 Habit Management

Users create habits with a clear title, category, frequency, schedule, optional target, and start date. The list and detail experiences make status and schedule immediately visible. Editing and deletion require confirmation and ownership.

### 10.3 Daily Tracking and Streaks

The tracking page organizes habits for a chosen date. Completing a habit creates or updates one owner-owned log. Streak calculations consider only scheduled days and use calendar dates rather than timestamps. Completing unscheduled days does not alter streak logic.

**Schedule strategy:**

- Daily: every calendar day.
- Weekly: a habit is scheduled once per user-selected week according to its configured scheduled day or days.
- Selected days: only explicit weekday values are scheduled.
- A missed scheduled occurrence breaks a strict streak; it does not permanently remove a longer historical streak.

The first release will use strict consecutive scheduled occurrences. If approved in a later phase, grace periods may be added as a documented business rule.

### 10.4 Dashboard and Progress Analytics

The dashboard prioritizes actionable information: active habits, today's progress, strongest streak, weekly progress, recent activity, and upcoming habits. Chart data comes from backend endpoints and is never fabricated in production.

### 10.5 Achievement and Badge System

Achievements are backend records with a stable code and server-defined criteria. The initial achievement set should remain manageable:

| Achievement | Criteria |
|---|---|
| First Step | Complete one habit check-in |
| Getting Started | Complete five total check-ins |
| 7-Day Warrior | Reach a seven-day current or longest streak |
| Consistency Pro | Reach a thirty-day current or longest streak |
| Goal Crusher | Reach 100 total completions |
| Habit Master | Reach 250 total completions |
| Perfect Week | Complete every scheduled habit for one complete calendar week |

"Early Bird" and "Comeback Champion" are deferred unless reliable timestamp, schedule, and missed-period data are approved during development.

## 11. Business Rules

- BR-01: A user cannot view or modify another user's data.
- BR-02: Habit names, scheduled days, category, status, and start date must be validated.
- BR-03: A selected-day schedule requires at least one weekday.
- BR-04: A completion belongs to exactly one user and one habit.
- BR-05: One habit log exists for a habit and local completion date.
- BR-06: A deleted habit may have its logs handled consistently by the confirmed delete policy; hard deletion must not leave orphaned ownership references.
- BR-07: Paused and archived habits are excluded from normal daily scheduling.
- BR-08: Streak calculations start on or after the habit start date.
- BR-09: Streak calculations must treat timezone dates consistently.
- BR-10: Achievements are awarded once per user and are never revoked when later progress declines.
- BR-11: An achievement may be unlocked once and retains its unlock timestamp.
- BR-12: Production dashboards and charts use persisted data.

## 12. User Stories

- As a visitor, I want to create an account, so that my progress remains private and persistent.
- As a user, I want to log in securely, so that I can access my habits from any approved browser.
- As a user, I want to create habits with schedules, so that Strivo knows what I need to do and when.
- As a user, I want to edit or archive habits, so that changing circumstances do not require deleting progress.
- As a user, I want to complete today's scheduled habits, so that I can track my consistency.
- As a user, I want to correct previous completions, so that mistakes do not permanently distort progress.
- As a user, I want to view my streak and calendar history, so that I can understand patterns.
- As a user, I want a dashboard, so that I can identify my current progress quickly.
- As a user, I want category and weekly insights, so that I can improve areas of inconsistency.
- As a user, I want achievement badges, so that progress feels rewarding.

## 13. Use Cases

### UC-01 Register

**Primary actor:** Visitor  
**Precondition:** No account exists for the email.  
**Main flow:** Submit registration data, receive validation, create the account, issue a session, and open the dashboard.  
**Alternate flow:** Invalid or duplicate data produces clear field or form errors.

### UC-02 Create and Schedule a Habit

**Primary actor:** User  
**Precondition:** User is authenticated.  
**Main flow:** Enter habit details and schedule, submit, receive confirmation, and see the habit in the appropriate list.  
**Alternate flow:** Invalid schedule or required fields return validation feedback.

### UC-03 Complete a Habit

**Primary actor:** User  
**Precondition:** Habit is active and scheduled for the selected date.  
**Main flow:** Mark completion, persist one log, recalculate streak and analytics, evaluate achievements, and display any new badges.

### UC-04 Undo a Completion

**Primary actor:** User  
**Precondition:** A completion exists for the selected date.  
**Main flow:** Remove or mark the log incomplete, recalculate affected metrics, and update the UI.

### UC-05 Review Analytics

**Primary actor:** User  
**Precondition:** User is authenticated.  
**Main flow:** Request analytics, load persisted aggregation results, and display charts and supporting metrics.

### UC-06 Earn an Achievement

**Primary actor:** System  
**Precondition:** A completion or streak-changing event occurs.  
**Main flow:** Evaluate backend criteria, create one UserAchievement record, and notify the frontend.

## 14. Database Requirements

### Users

- `name`: String, required
- `email`: String, required, unique
- `passwordHash`: String, required, not returned
- `timezone`: String, required
- `createdAt`, `updatedAt`: Dates

Unique email index and created-date index are appropriate.

### Habits

- `userId`: ObjectId, required
- `name`: String, required
- `description`: String
- `category`: Enum, required
- `frequency`: daily, weekly, or selectedDays
- `scheduledDays`: Array of weekday values
- `target`: Number
- `targetUnit`: String
- `startDate`: Date, required
- `status`: active, paused, or archived
- `createdAt`, `updatedAt`: Dates

Index `(userId, status)` and `(userId, startDate)`.

### HabitLogs

- `userId`: ObjectId, required
- `habitId`: ObjectId, required
- `completionDate`: Date normalized to local calendar date, required
- `completed`: Boolean, required
- `actualValue`: Number
- `notes`: String
- `createdAt`, `updatedAt`: Dates

Unique compound index `(habitId, completionDate)` and supporting indexes `(userId, completionDate)` and `(habitId, completed)`.

### Achievements

- stable `code`, name, description, category
- icon identifier
- criteria definition
- points
- active status

Unique index on `code`.

### UserAchievements

- `userId`
- `achievementId`
- `unlockedAt`
- `progress`
- `status`

Unique compound index `(userId, achievementId)`.

Ownership is enforced by matching every private query to the authenticated `userId`; habit and log identifiers alone never authorize access.

## 15. API Requirements

The API will use:

- JSON request and response bodies.
- Resource-based REST routes.
- `201` for creation, `200` for success, `204` for confirmed deletion.
- `400` for invalid input, `401` for missing or invalid authentication, `403` for ownership violations, `404` for missing resources, and `409` for conflicts.
- Centralized error responses with a machine-readable code and safe message.
- Pagination or bounded result sizes for potentially large activity lists.

## 16. Authentication and Authorization Requirements

- Password comparisons use bcrypt/bcryptjs.
- Login and registration are rate-limit candidates for later production hardening.
- JWTs contain a user identifier and expiration and are signed with a server environment secret.
- Protected routes verify a bearer token before controllers execute.
- Controllers do not trust user identifiers supplied in bodies or query parameters for private resources.
- User-visible resources are always queried by authenticated ownership.

## 17. Security Requirements

- No credentials or secrets in source control.
- Secrets use environment variables.
- Mongoose schemas reject unexpected fields where practical.
- Input validation occurs on every mutating endpoint.
- MongoDB and API responses protect password hashes.
- CORS is explicitly configured.
- npm dependencies are reviewed and container images remain patched.

## 18. Performance and Usability Requirements

- Dashboard and current-day queries use bounded indexes.
- Loading indicators prevent repeated or unclear submission states.
- Forms preserve entered values after validation failures.
- Charts provide text equivalents or labels where appropriate.
- Mobile layouts avoid horizontal overflow.
- Destructive actions require confirmation.

## 19. Acceptance Criteria

- **AC-Authentication:** A valid new account can register, log in, edit profile data, and access only private resources.
- **AC-Habits:** An authenticated user can create, edit, pause, archive, reactivate, and delete a habit; other users cannot access it.
- **AC-Tracking:** A selected-day habit appears only on scheduled dates, one completion is stored per date, undo works, and streak values match documented schedule rules.
- **AC-Dashboard:** Active habits, completion metrics, recent activity, and charts reflect persisted records.
- **AC-Achievements:** Backend completion events unlock the correct once-per-user achievements and expose locked/unlocked states.
- **AC-Responsive:** Core pages remain usable at mobile, tablet, and desktop widths.

## 20. Error Handling Requirements

- Validation errors identify the field and safe correction.
- Network failures do not discard unrelated form state.
- Empty states explain the next useful action.
- Server failures show a retry option where practical.
- The backend logs server errors without logging passwords or secrets.

## 21. Assumptions and Constraints

- MongoDB is available locally or through a reachable database deployment.
- The first release uses one Express process and one MongoDB database.
- The university team can provide Docker and an Azure Ubuntu VM.
- Kubernetes and CI/CD are implementation and demonstration priorities.
- Browser timezone behavior is used to determine the user's local date.
- The project avoids social and AI features for semester feasibility.

## 22. Risks and Limitations

| Risk | Mitigation |
|---|---|
| Incorrect streak logic | Separate schedule and streak services, timezone tests, edge-case fixtures |
| Unauthorized resource access | Ownership checks in every private query and authorization tests |
| Chart code showing fabricated data | Chart components consume only analytics API responses |
| Achievement duplicates or manipulation | Database uniqueness and backend-only evaluation |
| Scope expansion | Freeze initial feature scope and reject nonessential additions |
| Deployment complexity | Build Docker first; deploy simple monolithic services |
| Timezone discrepancies | Normalize completion dates and document date semantics |
| Single-team bottlenecks | Feature branches and five-member responsibility allocation |

## 23. Future Enhancements

- Push and email reminders.
- Import and export.
- Flexible streak grace periods.
- Early Bird and Comeback Champion achievements.
- Shared or team habits.
- Advanced personalized goals.
- Calendar provider integration.
- AI-based habit insights only after core reliability is proven.
