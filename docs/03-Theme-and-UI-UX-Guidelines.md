# Strivo Theme and UI/UX Design System

## 1. Brand Overview

Strivo is a calm, premium productivity product. It should encourage progress without creating pressure or visual noise. The interface uses restrained green tones, warm neutrals, gold accents, clear typography, and consistent spacing.

**Brand name:** Strivo  
**Tagline:** Build Better. Become Better.  
**Personality:** Modern, calm, motivational, trustworthy, minimal, productive.

## 2. Logo Direction

Use a simple logomark based on an upward path, check mark, or structured growth shape. The mark must remain recognizable at 20 px. The wordmark "Strivo" uses a clean modern sans-serif and strong weight. Do not use an overly decorative fitness or leaf icon.

## 3. Color Palette

| Token | Hex | Usage |
|---|---|---|
| Primary dark green | `#263A30` | Primary actions, strong text, sidebar |
| Deep forest | `#17251F` | Dark backgrounds and high emphasis |
| Muted sage | `#A5B9A8` | Secondary accents and calm states |
| Warm off-white | `#F2F0E9` | Light page surfaces |
| Soft cream | `#FAF9F5` | Cards and elevated surfaces |
| Muted gold | `#C6A77B` | Achievement and highlight accents |
| Secondary text | `#777F79` | Supporting text |
| Border | `#E5E7E2` | Dividers and component boundaries |

Avoid gradients, neon colors, pure black as the default, and pure white for every light-theme surface.

## 4. Light Theme Tokens

| Token | Value |
|---|---|
| `--background` | `#F2F0E9` |
| `--surface` | `#FAF9F5` |
| `--surface-elevated` | `#FFFFFF` sparingly |
| `--text-primary` | `#17251F` |
| `--text-secondary` | `#777F79` |
| `--primary` | `#263A30` |
| `--accent` | `#C6A77B` |
| `--sage` | `#A5B9A8` |
| `--border` | `#E5E7E2` |
| `--success` | `#4F765D` |
| `--warning` | `#A77B3D` |
| `--danger` | `#A84E48` |

## 5. Dark Theme Tokens

| Token | Value |
|---|---|
| `--background` | `#17251F` |
| `--surface` | `#203028` |
| `--surface-elevated` | `#263A30` |
| `--text-primary` | `#F2F0E9` |
| `--text-secondary` | `#A5B9A8` |
| `--primary` | `#A5B9A8` |
| `--accent` | `#C6A77B` |
| `--border` | `#34483D` |
| `--success` | `#86A98F` |
| `--warning` | `#D1B27E` |
| `--danger` | `#D58A82` |

Theme switching is stored per user when authenticated or locally for visitors. Color contrast must remain accessible in both themes.

## 6. Typography

Use Inter or Manrope for interface text. A single family is sufficient for the initial product. Use Plus Jakarta Sans only if an additional display family adds a clear hierarchy.

| Style | Size | Weight | Line height |
|---|---:|---:|---:|
| Page title | 30 px | 700 | 36 px |
| Section title | 22 px | 700 | 28 px |
| Card title | 16 px | 600 | 24 px |
| Body | 14 px | 400 | 22 px |
| Label | 13 px | 600 | 18 px |
| Caption | 12 px | 400 | 16 px |

Avoid oversized dashboard headings and repeated title capitalization.

## 7. Spacing System

Use a 4 px base scale:

- 4 px, 8 px, 12 px, 16 px
- 20 px, 24 px, 32 px, 40 px
- 48 px, 64 px

Desktop page padding should be 32 px. Compact mobile padding should be 16 px.

## 8. Layout Grid

- Desktop: 12-column grid with 24 px gutters.
- Content maximum width: 1440 px.
- Dashboard: 12-column layout with primary and secondary areas.
- Tablet: 8-column layout.
- Mobile: 4-column layout or a single fluid column.
- Sidebar: approximately 240 px desktop width.

## 9. Border Radius

| Element | Radius |
|---|---:|
| Buttons and inputs | 8 px |
| Cards | 12 px |
| Modals | 16 px |
| Badges | 999 px or compact square |
| Chart containers | 12 px |

## 10. Shadows

Use very subtle elevation:

- Card: `0 1px 2px rgba(23, 37, 31, 0.05)`
- Raised menu: `0 8px 24px rgba(23, 37, 31, 0.10)`
- Modal: `0 20px 48px rgba(23, 37, 31, 0.16)`

Avoid heavy drop shadows.

## 11. Buttons

### Primary

- Dark green background.
- Cream or light text.
- Height 40 px desktop and 44 px mobile.
- Minimum 8 px internal horizontal spacing.

### Secondary

- Transparent or light surface.
- Border using `--border`.
- Same height and radius.

### Destructive

- Muted red.
- Reserve for confirmed irreversible actions.

Button states include hover, focus, active, disabled, and loading.

## 12. Inputs and Forms

- Use labels above fields, not placeholder-only labels.
- Minimum input height: 44 px.
- Error text appears below the affected field.
- Preserve values after failed submission.
- Use native date and checkbox behavior where appropriate.
- Selects and dropdowns match input styling.

## 13. Cards

Cards should contain a single meaningful grouping. Prefer one clear metric or module rather than filling every page with nested cards. Cards use subtle borders, low shadow, and consistent padding.

## 14. Navigation

Desktop navigation uses a fixed or sticky sidebar. Mobile navigation collapses into a bottom bar or compact menu. Navigation labels are explicit:

- Dashboard
- My Habits
- Daily Tracking
- Analytics
- Achievements
- Profile
- Settings

The active page has a visible color and icon treatment.

## 15. Sidebar

- Brand and workspace identity at the top.
- Primary navigation in the center.
- Profile and theme controls near the bottom.
- Avoid dense menus or hidden functionality.
- Keyboard focus and screen-reader state must be explicit.

## 16. Modals

Modals confirm destructive actions, create/edit habits, and present important success details. They must:

- Trap keyboard focus.
- Close with Escape.
- Return focus to the trigger.
- Preserve scrolling underneath.
- Show clear cancel and confirm actions.

## 17. Badges

Use compact status badges for:

- Active
- Paused
- Archived
- Locked
- Unlocked

Unlocked achievement badges use muted gold sparingly. Text must remain visible in dark theme.

## 18. Achievement Components

Achievement cards show an icon, name, description, progress, and locked or unlocked state. Unlock animations are brief and restrained. Do not trigger full-screen or repetitive animation.

## 19. Progress Bars

- 6 to 8 px height.
- Strong primary or sage fill.
- Numeric label outside or adjacent.
- Use accessible progress semantics.

## 20. Charts

- Palette: primary green, sage, muted gold, neutral gray.
- Avoid overly saturated series.
- Provide tooltips and text labels.
- At least one content summary should remain available outside the chart.
- Charts use responsive containers and fixed height ranges.
- Empty charts show a neutral message, not fake values.

## 21. Toast Notifications

Toast notifications indicate success, warning, or error. They should:

- Last approximately 4 seconds.
- Be dismissible.
- Avoid blocking primary controls.
- Use icons and text, not color alone.
- Announce dynamic messages to assistive technology.

## 22. Loading States

Use skeleton surfaces that match the content shape. Avoid full-page spinners except for initial authentication. Provide stable heights to prevent layout jumping.

## 23. Empty States

An empty state explains what is missing and the next action. Examples:

- No habits: create the first habit.
- No completed activity: return to daily tracking.
- No achievement: complete a habit.
- No analytics: complete habits for the selected period.

## 24. Error States

API or network errors provide a clear title, a safe explanation, and retry action when practical. Field errors remain inline and linked to the field.

## 25. Responsive Breakpoints

| Breakpoint | Width |
|---|---:|
| Mobile | `< 640 px` |
| Tablet | `640 px` to `1024 px` |
| Desktop | `1025 px` to `1280 px` |
| Large desktop | `> 1280 px` |

At mobile sizes, tables become stacked views or use horizontal-contained summaries. Charts remain legible and navigation uses touch-friendly targets.

## 26. Accessibility Guidelines

- Minimum contrast ratio: 4.5:1 for normal text.
- Minimum touch target: 44 px.
- All icons used without visible text require accessible labels.
- Headings follow a logical page hierarchy.
- Form inputs include labels and error associations.
- Modals and menus manage keyboard focus.
- Motion respects `prefers-reduced-motion`.
- Status updates use polite live regions.

## 27. Animation and Transition Guidelines

Use 150 to 200 ms transitions for buttons, menus, and surfaces. Avoid continuous background motion and excessive page entrances. Theme transitions should be immediate or very brief to prevent visual distraction.

## 28. Page Specifications

### Landing Page

**Purpose:** Explain the product and lead visitors to registration.

**Layout:** Simple hero, short benefit section, restrained product preview, and final call to action.

**Interactions:** Register, log in, navigate to benefits or preview content.

**Responsive behavior:** Stacked content and full-width actions on mobile.

**States:** Static loading is unnecessary; keep all content accessible without JavaScript where practical.

### Login Page

**Purpose:** Authenticate an existing user.

**Layout:** Split-panel desktop view with brand panel and compact form.

**Interactions:** Email and password entry, submit, validation, password visibility, and navigation to registration.

**States:** Validation, invalid credentials, loading, and server error.

### Registration Page

**Purpose:** Create a new account.

**Layout:** Brand context and concise form.

**Interactions:** Name, email, password, timezone, and submit.

**States:** Field validation, duplicate email, loading, success, and server error.

### Dashboard

**Purpose:** Summarize current progress.

**Layout:** Top page title and date; compact metric row; weekly chart; streak highlights; recent activity; upcoming habits.

**Interactions:** Select date context where relevant and navigate to tracking or analytics.

**States:** Loading skeleton, empty habits, partial data, and API error.

### My Habits

**Purpose:** Organize and manage habit definitions.

**Layout:** Filter toolbar, categorized list or table, status indicator, schedule, and add-habit button.

**Interactions:** Create, edit, pause, archive, reactivate, filter, and delete.

**States:** Loading, empty, filtered-empty, validation, and confirmation.

### Create/Edit Habit Interface

**Purpose:** Capture a complete and valid habit definition.

**Layout:** Single modal or clear page form grouped into essentials and schedule.

**Interactions:** Name, description, category, frequency, weekdays, target, unit, start date, and status.

**States:** Default, validation, saving, success, and cancel/unsaved changes.

### Daily Tracking

**Purpose:** Complete scheduled habits for a selected day.

**Layout:** Date selector, completion list, progress summary, and optional notes.

**Interactions:** Toggle completion, undo, open calendar history, and correct previous dates.

**States:** Loading, no scheduled habits, partial completion, completed state, and error.

### Analytics

**Purpose:** Explain consistency and progress.

**Layout:** Date range controls, weekly and monthly charts, consistency ranking, and category breakdown.

**Interactions:** Range selection and drilldown to habits.

**States:** Loading, empty range, chart tooltip, partial data, and error.

### Achievements

**Purpose:** Display reward progress.

**Layout:** Summary row and achievement card gallery.

**Interactions:** Filter by locked/unlocked and open achievement details.

**States:** Loading, unlocked, locked, progress, and no achievements.

### Profile

**Purpose:** Manage personal identity and preferences.

**Layout:** Profile summary and account form.

**Interactions:** Edit name, timezone, and optional profile fields.

**States:** Read, edit, saving, validation, success, and error.

### Settings

**Purpose:** Manage theme and account preferences.

**Layout:** Grouped settings sections for appearance and account.

**Interactions:** Switch theme, change timezone, logout, and confirm account actions.

**States:** Loading, saved, confirmation, and error.
