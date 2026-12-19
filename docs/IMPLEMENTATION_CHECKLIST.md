# FestiSync Implementation Checklist

## Audit Summary
- **Repository state**: Freshly initialized Git repository (`origin` -> `https://github.com/Souvik-Dey-2029/FeastiSync.git`). No existing source files.
- **Authoritative inputs**:
  - 7 UML Diagrams: Use Case, Component, Deployment, Activity (Invitation to Attendance), Sequence (Invitation Extraction), Sequence (Attendance Plan & Reminders), Domain Class Diagram.
  - Asset Kit (`FestiSync_Premium_3D_Asset_Kit_v3.zip`): 10 GLB models, 2 photoreal transparent renders, 1 alpine hero 16:9 background, 3 material textures, React motion starters (`WinterHeroEnvironment.tsx`, `EnvelopeReveal3D.tsx`, `FeatureCardStagger.tsx`, `FestiSyncMotion.css`, `motion-presets.json`), and Arctic Blue design tokens.

## Implementation Checklist

### Milestone 1 — Audit & Foundation
- [x] Initialize git repository and inspect remote
- [x] Extract and inspect `FestiSync_Premium_3D_Asset_Kit_v3.zip`
- [ ] Create monorepo structure (`frontend/`, `backend/`, `shared/`, `infrastructure/`, `tests/`, `docs/`, `.github/workflows/`)
- [ ] Copy 3D models, backgrounds, renders, and materials into `frontend/public/assets/`
- [ ] Set up root `package.json` workspaces, `.env.example`, `.gitignore`, `README.md`

### Milestone 2 — Shared Domain & Schemas (`shared/`)
- [ ] Domain entities matching UML Class Diagram: `User`, `UserPreferences`, `Event`, `InvitationFile`, `ExtractionJob`, `Gift`, `PreparationTask`, `Conversation`, `Message`, `AttendancePlan`, `PlanItem`, `Reminder`, `NotificationLog`, `PushSubscription`
- [ ] Zod validation schemas for all API requests/responses

### Milestone 3 — Backend API & AWS Adapters (`backend/`)
- [ ] AWS Lambda handlers & local development HTTP server (same `/api/v1` contracts)
- [ ] Auth middleware (Cognito JWT verifier + clearly marked local dev adapter)
- [ ] Events & Calendar CRUD (`/events`, `/calendar`)
- [ ] Invitation Intake & Extraction (`/uploads/presign`, `/extraction/*`) with S3, Bedrock, Transcribe adapters
- [ ] Event-specific Gift Assistant (`/assistant/events`, `/events/:id/conversation*`) with Bedrock Converse & Guardrails
- [ ] Preparation & Gifts (`/events/:id/gifts`, `/gifts/:id`, `/events/:id/tasks`, `/tasks/:id`)
- [ ] Location & Attendance Planner (`/location/geocode`, `/location/routes`, `/planner/optimize`, `/planner/:id/confirm`) with deterministic constraint-based optimizer
- [ ] Reminders & Web Push (`/reminders*`, `/push/subscribe`) with EventBridge Scheduler & idempotency checks

### Milestone 4 — Frontend Application (`frontend/`)
- [ ] Next.js App Router + TypeScript + Tailwind CSS + Arctic Blue tokens + Manrope/Inter/DM Serif Display fonts
- [ ] Desktop & Mobile deliberate layouts (persistent sidebar on desktop, bottom nav on mobile)
- [ ] All 16 required routes (`/`, `/login`, `/register`, `/onboarding`, `/dashboard`, `/calendar`, `/events`, `/events/new`, `/events/[id]`, `/assistant`, `/assistant/[eventId]`, `/gifts`, `/planner`, `/navigation/[eventId]`, `/notifications`, `/settings`)
- [ ] 3D Landing Page (`WinterHeroEnvironment`, `EnvelopeReveal3D`, `FeatureCardStagger`) with `prefers-reduced-motion` and WebGL/mobile fallbacks
- [ ] FullCalendar integration (month, week, day, agenda)
- [ ] MapLibre GL JS route visualization

### Milestone 5 — Infrastructure, CI/CD & Testing
- [ ] AWS SAM / CDK / CloudFormation template in `infrastructure/`
- [ ] GitHub Actions CI workflow in `.github/workflows/`
- [ ] Vitest unit tests (optimizer, schemas, extraction, reminders, ownership)
- [ ] Playwright E2E tests (invitation-to-attendance journey, mobile/desktop, reduced-motion)
- [ ] Final build, typecheck, lint, and test verification
