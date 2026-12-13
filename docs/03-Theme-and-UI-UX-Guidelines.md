# Strivo Theme and UI/UX Design System

## 1. Brand Overview

Strivo is a calm, premium productivity product. It should encourage progress without creating pressure or visual noise. The interface uses warm cream and sand surfaces, deep-brown text and actions, restrained gold and amber accents, clear typography, and consistent spacing.

**Brand name:** Strivo  
**Tagline:** Build Better. Become Better.  
**Personality:** Modern, calm, motivational, trustworthy, minimal, productive. Use warm cream and sand surfaces, deep-brown text and actions, and restrained gold and amber accents.

## 2. Logo Direction

Use a simple logomark based on an upward path, check mark, or structured growth shape. The mark must remain recognizable at 20 px. The wordmark "Strivo" uses a clean modern sans-serif and strong weight. Do not use an overly decorative fitness or leaf icon.

## 3. Color Palette

| Token | Hex | Usage |
|---|---|---|
| Warm cream | `#FBF6EC` | Light page and card surfaces |
| Soft sand | `#F6E0B5` | Light secondary surfaces and subtle fills |
| Deep brown | `#724E0A` | Primary actions, strong text, and sidebar |
| Muted gold | `#DBBC08` | Progress fills, highlights, and achievement accents |
| Amber | `#D28C09` | Secondary chart and highlight accents |
| Light secondary text | `#6A5837` | Supporting text on light surfaces |
| Dark background | `#1F1505` | Dark page background |
| Dark surface | `#2A1D08` | Dark cards and raised surfaces |

Use derived, darker gold for light-theme focus rings and borders where the brand gold itself lacks contrast. Dark-theme sand is deepened to `#8A6A1C` so cream text remains readable and the surface is distinct from the background. Gold and amber are not small text colors on light surfaces. Avoid gradients, neon colors, pure black, and pure white.

## 4. Light Theme Tokens

| Token | Value |
|---|---|
| `--background` | `#FBF6EC` |
| `--surface` | `#FBF6EC` |
| `--surface-elevated` | `#FFF9F0` |
| `--text-primary` | `#724E0A` |
| `--text-secondary` | `#6A5837` |
| `--primary` | `#724E0A` |
| `--primary-foreground` | `#FBF6EC` |
| `--accent` | `#DBBC08` |
| `--amber` | `#D28C09` |
| `--border` | `#A88B4E` |
| `--success` | `#66551C` |
| `--warning` | `#77500E` |
| `--danger` | `#8C4034` |
| `--focus` | `#856700` |

## 5. Dark Theme Tokens

| Token | Value |
|---|---|
| `--background` | `#1F1505` |
| `--surface` | `#2A1D08` |
| `--surface-elevated` | `#36260B` |
| `--text-primary` | `#FBF6EC` |
| `--text-secondary` | `#DBCBA6` |
| `--primary` | `#724E0A` |
| `--primary-foreground` | `#FBF6EC` |
| `--accent` | `#DBBC08` |
| `--amber` | `#D28C09` |
| `--border` | `#9C771B` |
| `--success` | `#D8C774` |
| `--warning` | `#E7B45A` |
| `--danger` | `#E39A8B` |
| `--focus` | `#DBBC08` |

Theme switching is stored per user when authenticated or locally for visitors. Color contrast must remain accessible in both themes.

Primary buttons retain the deep-brown background and cream foreground in both themes. On dark surfaces, use a gold outline so the button boundary remains distinct from the deep background. Use `--focus` for visible keyboard focus; do not rely on the standard gold accent against a light surface.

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

- Card: `0 1px 2px rgba(114, 78, 10, 0.05)`
- Raised menu: `0 8px 24px rgba(114, 78, 10, 0.10)`
- Modal: `0 20px 48px rgba(114, 78, 10, 0.16)`

Avoid heavy drop shadows.

## 11. Buttons

### Primary

- Deep-brown background (`--primary`) with cream text (`--primary-foreground`).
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

Unlocked achievement badges use muted gold sparingly. Use deep-brown text on gold fills and cream text on darkened sand fills. Status text uses the semantic success, warning, or danger token; text must retain at least 4.5:1 contrast in both themes.

## 18. Achievement Components

Achievement cards show an icon, name, description, progress, and locked or unlocked state. Unlocked badges use gold as a fill or highlight, never as small text on a light surface. Pair gold fills with deep-brown foregrounds. Unlock animations are brief and restrained. Do not trigger full-screen or repetitive animation.

## 19. Progress Bars

- 6 to 8 px height.
- Muted-gold fill on a contrasting deep-brown track.
- Numeric label outside or adjacent.
- Use accessible progress semantics.

## 20. Charts

- Use the shared frontend `CHART_PALETTE`: brown `#724E0A`, gold `#DBBC08`, amber `#D28C09`, sand `#F6E0B5`, and neutral `#8E8576`.
- Avoid overly saturated series.
- Do not use gold or amber as small text on a light chart surface; use them for fills, lines, and highlights with accessible labels.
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
- Interactive component boundaries, icons, and focus indicators maintain at least 3:1 contrast against adjacent colors in both themes.
- Primary action text remains cream on deep brown; focus rings use the theme-specific `--focus` token rather than the accent gold on light surfaces.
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
