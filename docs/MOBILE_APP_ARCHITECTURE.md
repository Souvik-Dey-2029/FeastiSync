# FestiSync Mobile App Architecture

## Overview
FestiSync provides three distinct presentation modes from a single Next.js React PWA codebase:
- **Desktop (`>= 1024px`)**: Persistent sidebar, multi-column workspace, full calendar & map views.
- **Tablet (`768px - 1023px`)**: Adapted desktop layout with responsive spacing.
- **Mobile (`< 768px`)**: Dedicated `MobileAppShell` with bottom navigation, nested back-bar headers, and single-column touch-first screens.

## Device Selection
`useDevicePresentation()` in `frontend/src/lib/useDevicePresentation.ts` resolves the presentation mode on the client after mount (`mounted` flag) to prevent Next.js SSR/client hydration mismatches and avoid mounting two complete application trees simultaneously.

## Mobile Shell & Navigation
- **`MobileAppShell`** (`frontend/src/components/mobile/MobileAppShell.tsx`): Wraps mobile routes with `MobileHeader`, offline/online indicator, lightweight Motion screen transitions (respecting `prefers-reduced-motion`), and `MobileNavigation`.
- **`MobileHeader`** (`frontend/src/components/mobile/MobileHeader.tsx`): Compact top bar for primary tabs; nested routes (`/events/[id]`, `/events/new`, `/assistant/[eventId]`, `/navigation/[eventId]`) display a Back button (`router.back()` with parent fallback).
- **`MobileNavigation`** (`frontend/src/components/mobile/MobileNavigation.tsx`): Fixed 5-item bottom bar (`Home`, `Events`, `Planner`, `Gifts`, `More`) with safe-area inset handling and a `More` bottom sheet for `Calendar`, `Add Invitation`, `Gift Assistant`, `Notifications`, `Settings`, and `Sign out`.

## Dedicated Mobile Screens
- `MobileDashboard` — Priority-driven next action, next upcoming event, invitation inbox, preparation progress, and travel/attendance summary.
- `MobileEventList` & `MobileEventDetails` — Searchable/filterable event list and segmented event details (`Details`, `Tasks`, `Gifts`).
- `MobileInvitationFlow` — Single-column choice between Image/PDF upload, text extraction, and manual entry.
- `MobileCalendar` — Agenda-oriented mobile calendar with date jump and upcoming schedule.
- `MobileGiftAssistant` — Event-scoped AI chat with keyboard-safe sticky input.
- `MobileGiftsAndPrep` — Segmented Preparation Tasks & Gifts manager.
- `MobilePlanner` — Compact attendance optimizer with collapsible MapLibre view.
- `MobileNotifications` & `MobileSettings` — Reminder inbox with snooze and mobile preferences form.

## Future Expo Migration
All domain types (`@festisync/shared`), Zod schemas, `apiFetch` client, and `queryKeys` are decoupled from browser-specific UI components, keeping future React Native / Expo sharing straightforward.
