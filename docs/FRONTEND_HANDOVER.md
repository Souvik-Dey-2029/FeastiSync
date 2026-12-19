# FestiSync — Frontend Handover

## Folder Structure (`frontend/src/`)
- `app/`: Next.js App Router pages and layouts (`layout.tsx`, `globals.css`, `loading.tsx`, `not-found.tsx`).
- `components/`: Reusable UI components, including `landing/mobile/` for dedicated mobile landing experience.
- `lib/`: API client, auth helpers, theme utilities, and frontend services.

## Application Routes
- `/` — Public cinematic landing page (`Snowfall2D`, `InvitationReveal2D`, `winter-alpine-hero-16x9.png`).
- `/login`, `/register`, `/onboarding` — Authentication and user onboarding.
- `/dashboard` — Main authenticated overview.
- `/events`, `/events/new`, `/events/[id]` — Event list, invitation intake/creation, and event detail/extraction review.
- `/calendar` — Calendar view of scheduled events.
- `/gifts`, `/assistant`, `/assistant/[eventId]` — Gift Assistant and event-specific gift/preparation workflows.
- `/planner`, `/navigation/[eventId]` — Multi-event attendance planner and route navigation.
- `/notifications`, `/settings` — Reminder notifications and user preferences.

## Theme & Animation System
- **Themes**: Light mode and Winter Night mode (`globals.css`).
- **2D Motion Components**: `Snowfall2D`, `InvitationReveal2D`, `SnowflakeLoader`.
- **Approved Assets**: `frontend/public/assets/backgrounds/winter-alpine-hero-16x9.png` and `frontend/public/assets/festisync-2d/*` (13 SVG + PNG pairs).

## Extending the Frontend
1. Keep all API types and Zod schemas in `shared/src/` (`@festisync/shared`).
2. Use the existing API client in `frontend/src/lib/` rather than raw `fetch` calls.
3. Preserve the approved 2D asset kit and winter-night theme tokens.
