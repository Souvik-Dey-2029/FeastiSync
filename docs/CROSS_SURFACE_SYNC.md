# FestiSync Cross-Surface Synchronization

## Single Source of Truth
Mobile, tablet, and desktop presentations share:
- The same `@festisync/shared` TypeScript domain types and Zod schemas.
- The same `apiFetch` client (`frontend/src/lib/api.ts`) and `/api/v1` backend endpoints.
- The same Zustand `useAuthStore` session (`festisync_token`, `festisync_user`).
- The same TanStack Query cache (`frontend/src/components/Providers.tsx`).

## Query Keys & Invalidation
Canonical keys are defined in `frontend/src/lib/queryKeys.ts`:
- `events`, `event(id)`, `invitations`, `gifts`, `eventGifts(eventId)`, `tasks`, `eventTasks(eventId)`, `plans`, `reminders`, `notifications`, `profile`, `assistant(eventId)`.
- `invalidateEventRelated(queryClient, eventId?)` invalidates all dependent queries after any event, gift, task, plan, or reminder mutation.

## Near-Live Revalidation
`Providers.tsx` configures:
- `refetchOnWindowFocus: true`
- `refetchOnReconnect: true`
- `staleTime: 15_000`
- A `visibilitychange` listener that invalidates active queries when the browser tab or installed PWA returns to the foreground.

## Production Persistence Note
In local development, the backend uses `LocalJsonDataStore`. Production cross-device synchronization depends on configuring a persistent shared backend data store (e.g., DynamoDB) as defined in the technical blueprint. Real-time WebSocket/SSE push is not part of the current UML/backend and remains an optional future enhancement.
