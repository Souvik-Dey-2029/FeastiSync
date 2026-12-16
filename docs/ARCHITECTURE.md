# FestiSync — System Architecture

## Overview
FestiSync uses a monorepo workspace architecture (`shared`, `backend`, `frontend`) with a strict separation between presentation, shared contracts, backend business logic, and cloud infrastructure adapters.

See `docs/architecture-diagram.mmd` for the editable Mermaid source of the system architecture diagram.

## Layers

### 1. Presentation Layer (`frontend/src/`)
- **Public Website**: `app/page.tsx` with `Snowfall2D`, `InvitationReveal2D`, and `winter-alpine-hero-16x9.png`.
- **Desktop Application**: Responsive App Router pages (`/dashboard`, `/events`, `/calendar`, `/gifts`, `/planner`, `/notifications`, `/settings`, `/assistant`, `/navigation`).
- **Mobile Application**: Dedicated mobile components under `src/components/landing/mobile/` and responsive mobile navigation.
- **Reusable UI Components**: Shared cards, modals, loaders (`SnowflakeLoader`), and form controls.
- **Theme & Animation System**: Winter-night and light themes (`globals.css`), CSS/2D motion components.

### 2. Frontend Integration Layer (`frontend/src/lib/` & `shared/src/`)
- **API Client**: Typed HTTP client communicating with `backend` REST endpoints.
- **Shared TypeScript Types**: `@festisync/shared` (`shared/src/types.ts`).
- **Zod Validation**: `@festisync/shared` (`shared/src/schemas.ts`) for request/response validation.
- **Authentication State**: Local dev auth token / Cognito-ready session handling.

### 3. Backend Application Layer (`backend/src/`)
- **Entry Points**: `server.ts` (local Node HTTP server) and `lambda.ts` (AWS Lambda handler).
- **Router**: `router.ts` dispatching `/health`, `/auth/*`, `/events/*`, `/invitations/*`, `/gifts/*`, `/planner/*`, `/reminders/*`, `/profile/*`.
- **Services**:
  - `services/attendanceOptimizer.ts` — route and attendance scheduling logic.
  - `services/reminderService.ts` — reminder scheduling and dispatch logic.
- **Data Store**:
  - `store/dataStore.ts` — local JSON file store (`backend/.local-data/`).
  - `store/dynamoDataStore.ts` — DynamoDB persistence adapter (implemented, unverified against live AWS).

### 4. Data & Infrastructure Layer (`backend/src/adapters/` & `infrastructure/template.yaml`)
All AWS integrations are abstracted behind adapters with local development fallbacks:
- `authAdapter.ts` -> Amazon Cognito (pending live verification)
- `storageAdapter.ts` -> Amazon S3 (pending live verification)
- `aiAdapter.ts` -> Amazon Bedrock & Amazon Transcribe (pending live verification)
- `locationAdapter.ts` -> Amazon Location Service (pending live verification)
- `schedulerAdapter.ts` -> Amazon EventBridge Scheduler & Web Push (pending live verification)
- `infrastructure/template.yaml` -> AWS SAM deployment definition (API Gateway, Lambda, DynamoDB, S3, CloudWatch).
