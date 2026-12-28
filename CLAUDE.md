# CLAUDE.md

Guidance for Claude Code in this repository. What the app does, setup and the folder tree are in `README.md`.

## Project Overview

**DateOnDuty** is a frontend-only web app for rotating shift workers. No backend in MVP (v1.0): all logic runs in the browser with localStorage as the only persistence.

Calendar, Config, Search, Onboarding and Sharing are implemented. Feedback (Formspree form) and the legal pages are stubs, the help overlay is a legend-only version (D-043), and cross-tab sync (US-010) is not wired: `useStorageEvent` exists but nothing uses it. See `docs/action-plan.md`.

The authoritative references are:
- `docs/DateOnDuty_PRD_v2.md` — product requirements and user stories
- `docs/DateOnDuty_Architecture_v1.md` — stack decisions, architecture rules, data schemas, and algorithm details
- `docs/DOD_DECISIONS_LOG.md` — all product and architecture decisions already taken (read before proposing changes; **add every new decision here immediately**, using the format defined at the top of that file)
- `docs/DOD_EDGE_CASES.md` — resolved edge cases and behavioral rules per epic (validation limits, color rules, onboarding timing, etc.)
- `docs/design/design-tokens.md` — CSS custom properties, Tailwind theme extension, color semantics
- `docs/design/animation-specs.md` — all animation/transition specs (durations, easings, keyframes). Source of truth over any component spec.
- `docs/design/i18n-namespaces.md` — complete i18n key map for all 6 namespaces

**Agents and skills:** Claude Code loads the ones in `.claude/`. `agents/` holds earlier copies of two roles and five skills. The sample algorithm in `skill-core-engine` predates the current one; `core/shift-calculator` is the reference.

---

## Stack

Versions are in `app/package.json`. Constraints that are not:

- TypeScript with `strict: true`.
- Vite 7.x, no downgrade to 6.x (D-039). SPA only, no SSR.
- Tailwind CSS 4: dark mode via the `dark` class on `<html>`.
- date-fns: import functions individually, never as `* as`.
- React Router: `createBrowserRouter`.

**Hosting:** Cloudflare Pages (static), project `dateonduty`. Production (`https://dateonduty.pages.dev`) deploys from `master`; every other branch gets a preview at `https://<branch-slug>.dateonduty.pages.dev`.

**Strictly prohibited additions:** Next.js, Redux, Axios, Moment.js, IndexedDB, BroadcastChannel, Sentry, analytics, service workers, or any SSR/SSG in MVP.

---

## Common Commands

Run from `app/` (there is no `package.json` at the root). Node 22, as in CI.

```bash
npm run dev          # Dev server on port 5173 (fails if the port is taken)
npm run build        # tsc -b + production build: this is what checks types
npm run preview      # Preview production build locally
npm run lint         # ESLint, zero warnings allowed
npm run format:check # Prettier check (format:write to fix)
npm run test         # Vitest (all tests; they only cover core/)
npm run test path/to/file.test.ts  # Run single test file
```

- `npm run typecheck` always passes: it runs `tsc --noEmit` on a `tsconfig.json` with only references. Use `npm run build` to check types.
- `npm ci` does not install the Husky pre-commit hook: `.git` is one level above `app/`. Run lint and format yourself.

CI (`.github/workflows/ci.yml`) runs `lint` → `format:check` → `typecheck` → `test` → `build` on every push, on any branch. All must pass before merging.

---

## Architecture

### Three-Layer Pattern

```
UI Layer      → React components, pages, layouts, gestures, animations
State Layer   → Zustand stores (invoke Core Engine, persist to localStorage)
Core Engine   → Pure TypeScript functions (no React, no DOM, no localStorage)
```

**Dependency rule:** UI depends on State; State depends on Core. Core has zero dependencies on the layers above it.

### Project Structure

Code lives in `app/src/`; paths in this file are relative to it. Each `features/<feature>/` has `components/` and optionally `hooks/`. There are no barrel files: import from the component path with the `@/` alias. The theme has no feature folder: it is `stores/theme-store.ts` plus the toggle in `app/components/AppBar.tsx`.

Every file under `core/` must have a sibling `.test.ts` file (the URL encoder and decoder share `url-encoder.test.ts`).

---

## Key Architectural Rules

### Core Engine (`core/`)
- Functions are **pure**: `(config, date) → result`. No side effects, no imports from React/Zustand/browser APIs.
- Shift calculation uses **modular arithmetic** (never iterate day-by-day from origin). `moduloPositivo(a, b) = ((a % b) + b) % b` to handle dates before origin.
- All calculations treat 1 day = 24 absolute hours. No timezone adjustments, no DST.

### Stores (`stores/`)
- UUID generation: `crypto.randomUUID()`, with the fallback in `config-store` for non-HTTPS dev access.
- `config-store` and `theme-store` use Zustand `persist` middleware. `ui-store` is not persisted.
- Business logic (shift calculations) stays in `core/`, not in stores.
- No component reads/writes localStorage directly — always through stores or the three exceptions below.
- Three direct localStorage keys (not Zustand-managed): `dod-onboarding` (onboarding flags), `dod-feedback-cooldown` (timestamp), and a read-only pre-render access to `dod-preferences` in `main.tsx` (prevents theme FOUC before first React render).
- All localStorage keys use prefix `dod-`.

### Data Schema (localStorage)
| Key | Store | Content |
|---|---|---|
| `dod-configs` | `config-store` | `{ configs: ShiftConfiguration[] }` — first element is always the default config; at most 10 additional ones |
| `dod-preferences` | `theme-store` | `AppPreferences` (theme, firstDayOfWeek, gridLineColor) |
| `dod-onboarding` | direct | `{ animationSeen: boolean, bannerSeen: boolean }` |
| `dod-feedback-cooldown` | direct | `{ lastSentAt: number \| null }` |

Zustand wraps the first two as `{ state, version }`.

`entryTime` is always stored as `"HH:mm"` (24h). `cycleStartDate` is always ISO `"YYYY-MM-DD"`. `timeFormat` only affects display.

### URL Sharing (`?cfg=`)
Payload: `{ s: scheme, e: entryTime, d: cycleStartDate, c: color }` → `btoa(JSON.stringify(payload))`.
Custom scheme format: `"C{workHours}:{restHours}"` (e.g., `"C12:24"`).
On decode: validate ALL fields with try/catch. Invalid → show error message, do not process.
After processing, clean URL with `navigate("/", { replace: true })`.

### i18n
Every user-visible string must use `t()` from `react-i18next`. Zero hardcoded strings in JSX.
Namespaces: `common`, `calendar`, `config`, `search`, `feedback`, `onboarding`.
Only locale `es` exists in MVP.

### UI Global Rules (from PRD)
- **RG-001:** Save/action buttons are NEVER `disabled`. Validate on submit.
- **RG-002:** Loading state shows `<LoadingDots />` inside the button. Internal `isSubmitting` flag prevents double-submit.
- **RG-003:** Async ops use `AbortController` for 30s timeout; show warning at 10s.
- **RG-004:** On validation error, `scrollToFirstError()` scrolls to `[data-error="true"]` element.
- **RG-005:** Connection errors show a global non-field message.
- **RG-006:** Overflow text uses `truncate` Tailwind class + `title` attribute.
- **RG-007:** Color contrast evaluated via WCAG 2.1 relative luminance (4.5:1 minimum). Warning is non-blocking.

### Theme
Dark mode is applied by adding/removing the `dark` class on `document.documentElement`. Never read `prefers-color-scheme`. Default theme is `"light"`. Dynamic colors (user-selected shift colors) use inline `style={{ backgroundColor: color }}` — never dynamic Tailwind class strings.

### Gestures
`@use-gesture/react` `useDrag` hook. Swipe threshold: 50px distance + 0.3 minimum velocity. Each swipe executes exactly one action. Always provide button controls as keyboard/desktop fallback.

### Onboarding Flags
`bannerSeen` is saved ONLY after the 50-second timer completes. If the user closes the browser before 50 seconds, the timer is cleared in the `useEffect` cleanup so the flag is not saved. `animationSeen` is saved when the 8-second swipe animation ends.

### Feedback (Formspree, not implemented yet)
Endpoint: `https://formspree.io/f/${import.meta.env.VITE_FORMSPREE_ID}`. Use native `fetch` — no Axios. Cooldown is 60 seconds, stored in `dod-feedback-cooldown`.

### Security
- Never use `dangerouslySetInnerHTML`.
- Validate all hex colors with `/^#[0-9A-Fa-f]{6}$/` before applying to DOM.
- `VITE_FORMSPREE_ID` is set as an environment variable in Cloudflare Pages, not in the repo.

### Routes
Defined in `app/router.tsx`. `/` loads eagerly and processes `?cfg=`; every other route is lazy. `/search` accepts `?date=YYYY-MM-DD` and falls back to today if it is invalid (D-044).

Use `<Link>` or `useNavigate` for internal navigation — never `<a href>`.

---

## Shift Calculation Algorithm

Presets are named work x rest hours. The list lives in one place, `PRESET_SCHEMES` in `core/shift-calculator/types.ts`; decoder, store and form derive from it. A new preset also needs its entry in `resolveScheme` (typed as `Record<PresetScheme, …>`, so it won't compile otherwise) and its `schemeXxXX` key in `i18n/locales/es/config.json`.

All math is in whole minutes, in UTC:

```
cycle    = (workHours + restHours) * 60
position = moduloPositivo(targetDay 00:00 - (cycleStartDate + entryTime), cycle)
```

From `position` it derives the minutes until the next entry and the next exit; an event belongs to the day if it falls in `[00:00, 24:00)`. With no event, `position < workHours * 60` means on duty, otherwise off duty.

Result types: `{ type: "entry", time, exitTime? }`, `{ type: "exit", time, entryTime? }`, `{ type: "on_duty" }`, `{ type: "off_duty" }`.

Every entry and every exit is reported on the calendar day it happens. When a day holds both (12h shifts, rests shorter than 24h) the first event sets `type` and the second goes in the optional field (D-041). To turn a status into text, always use `describeShiftStatus` from `core/shift-format` — never branch on `status.type` in a component to build a sentence.

Test cases must cover: exact start date, rest day, multi-day shift middle day, midnight-crossing shift, same-day entry and exit, Feb 29 leap year, distant past/future dates, dates before `cycleStartDate`, and parity with the v1 app (D-042).
