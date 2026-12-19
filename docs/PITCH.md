# FestiSync — Pitch

## Problem

Conventional event tools treat celebrations as isolated calendar blocks. In reality, a single invitation unfolds into multiple ceremonies across different days and venues, gift decisions, preparation deadlines, and real-world travel constraints. Invitations arrive across images, PDFs, forwarded messages, and voice notes; dates, dress codes, and venue addresses get buried in chat threads; gifts and prep tasks stay disconnected from the timeline; and overlapping events create scheduling conflicts because travel time is rarely considered.

## Solution — the seven-stage workflow

FestiSync unifies the entire celebration lifecycle into one connected Celebration Intelligence Platform:

1. **Capture** — Ingest invitations as images, PDFs, forwarded text, voice notes, or manual entry.
2. **Extract** — AI (Amazon Bedrock) parses the invitation into multiple ceremony candidates (names, dates, times, venues) presented as an editable draft.
3. **Confirm** — User reviews and confirms each ceremony; events are persisted to the unified schedule.
4. **Organize** — All ceremonies live in one centralized multi-day calendar (day/week/month/list views) with venue relationships and priorities.
5. **Prepare** — Gift Assistant conversation with context-aware recommendations, budget ranges, shortlisting, and a preparation task checklist with due dates and progress tracking.
6. **Optimize** — When ceremonies overlap, FestiSync evaluates travel times, buffers, priorities, and minimum attendance durations to detect conflicts and compute a feasible attendance sequence.
7. **Arrive** — Travel-aware departure reminders, preparation alerts, and gift deadlines delivered via Web Push with notification status and history.

## Architecture

FestiSync is a TypeScript monorepo (`frontend`, `backend`, `shared`) with adapter-backed infrastructure:

- **Frontend**: Next.js 15 App Router, React 18, TypeScript 5.7, Tailwind CSS, FullCalendar, MapLibre GL, TanStack Query, Zustand, Zod, Luxon. Two themes: Arctic Light and Winter Night.
- **Backend**: Node.js / Lambda-ready API, Express-style HTTP router (`router.ts`), local dev server (`server.ts`), Lambda entry (`lambda.ts`).
- **Shared**: `@festisync/shared` Zod schemas and TypeScript domain models used by frontend and backend for contract validation.
- **Adapters** (`backend/src/adapters/`): `authAdapter.ts` (Cognito via `aws-jwt-verify`, local-dev JWT fallback), `storageAdapter.ts` (S3 presigned URLs, local fallback), `aiAdapter.ts` (Bedrock Converse + Transcribe, local parser fallback), `locationAdapter.ts` (Amazon Location geocode/route, haversine fallback), `schedulerAdapter.ts` (EventBridge Scheduler + Web Push via `web-push`).
- **Store**: `dynamoDataStore.ts` (single-table DynamoDB) implements the `DataStore` interface; `LocalJsonDataStore` for local dev.
- **Services**: `attendanceOptimizer.ts` (conflict-aware attendance sequencing), `reminderService.ts` (Web Push delivery + notification logs).
- **Infrastructure**: `infrastructure/template.yaml` (AWS SAM) deploys Cognito User Pool + Client, DynamoDB single table, S3 bucket, and API Gateway-backed Lambda with least-privilege IAM.

Runtime mode is controlled by `FESTISYNC_MODE`: `local` uses file/memory adapters (no AWS credentials needed); `aws` targets the live SAM-deployed resources.

## AWS services used

| Service | Purpose |
| :--- | :--- |
| Amazon Cognito | User registration, sign-in, JWT identity |
| Amazon API Gateway (HTTP API) + AWS Lambda | Backend API (`/api/v1`) |
| Amazon DynamoDB | Single-table persistence for users, events, gifts, tasks, reminders, plans |
| Amazon S3 | Private invitation uploads via presigned URLs |
| Amazon Bedrock | Multimodal invitation text extraction + Gift Assistant replies |
| Amazon Transcribe | Voice-note invitation transcription |
| Amazon Location Service | Place geocoding and driving route/travel-time calculation |
| Amazon EventBridge Scheduler | Scheduled reminder delivery |
| Amazon CloudWatch | Lambda logs, error/throttle/5xx alarms |
| Amazon SES (optional) | Email notifications (not wired in MVP) |

## Demo highlights

- Four ceremonies across two days (Haldi, Sangeet, Wedding, Reception) with realistic shortlisted gifts, preparation tasks, and departure reminders.
- Intentionally overlapping schedule: `/planner` shows a real conflict (Sangeet Night vs. Haldi; Wedding Reception vs. Wedding) with travel + buffer, plus the optimizer result (attend 2 of 4).
- Demo credentials: `demo@festisync.app` / `DemoFestiSync2027!` (see `docs/DEMO.md`).

## Demo credentials

Documented in `docs/DEMO.md`. Verification evidence (real curl responses) is in `docs/VERIFICATION.md`.
