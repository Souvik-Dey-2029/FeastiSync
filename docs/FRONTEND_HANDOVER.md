# FestiSync Frontend Handover

## Architecture Overview
The FestiSync frontend is a Next.js 15 (App Router) + React 18 + TypeScript + Tailwind CSS application inside the `frontend/` workspace, sharing Zod schemas and TypeScript contracts with `shared/`.

- **Public Website (`/`):** Editorial 2D winter landing page with the approved alpine hero background (`/assets/backgrounds/winter-alpine-hero-16x9.png`), crystalline SVG snowfall (`Snowfall2D`), and interactive envelope reveal (`InvitationReveal2D` -> `/events/new`).
- **Authenticated App (`AppShell.tsx`):**
  - **Desktop:** Persistent left sidebar (`w-64`), theme toggle, primary `Add Invitation` CTA, and 8-item navigation.
  - **Mobile:** App-style header and 5-item bottom navigation bar (`Home`, `Events`, `Add`, `Planner`, `Alerts`).
- **State & Data Fetching:** `@tanstack/react-query` for server state, `zustand` (`useAuthStore`) for auth/session hydration, and `localStorage` (`festisync-theme`) for persistent light/dark theme preference.

## Route Map
- `/` — Public landing page
- `/login`, `/register`, `/onboarding` — Authentication & onboarding
- `/dashboard` — Data-aware Celebration Overview (Next Action, Invitation Inbox, Upcoming Events, Preparation Tasks, Travel & Attendance)
- `/events`, `/events/new`, `/events/[id]` — Event list, invitation upload/extraction, event detail & tasks
- `/calendar` — FullCalendar workspace
- `/assistant`, `/assistant/[eventId]` — Event-scoped AI Gift Assistant
- `/gifts` — Gift lifecycle & budget tracking
- `/planner`, `/navigation/[eventId]` — Attendance optimizer & MapLibre route visualization
- `/notifications` — Reminder management & notification history
- `/settings` — User preferences & profile

## Theme & Animation System
- **Light Mode (Arctic Blue):** `#F8FCFF` snow surface, `#EAF7FC` / `#DDF3F7` cyan panels, `#173B57` primary text, `#69C9DF` glacier accents.
- **Dark Mode (Winter Night):** `.winter-night-surface` and `.winter-cyan-panel` in `frontend/src/app/globals.css`, persisted via `localStorage` (`festisync-theme`) and pre-paint script in `frontend/src/app/layout.tsx`.
- **Animations:** `motion/react` with `useReducedMotion()` support and CSS keyframes in `globals.css` with `@media (prefers-reduced-motion: reduce)` fallbacks.

## Running & Testing
```bash
npm run typecheck
npm run lint --workspace=frontend
npm run test
npm run build --workspace=frontend
```
