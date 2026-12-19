<div align="center">

<img src="./docs/assets/readme/hero-winter-world.svg" alt="FestiSync — The Winter Celebration Universe" width="100%" />

# Every Celebration Deserves a Perfectly Connected Journey.

**From Invitation to Preparation to Destination.**

A new way to experience celebrations. Transform scattered invitations, multiple ceremonies, gift decisions, preparation schedules, and travel conflicts into one intelligent, beautifully connected experience.

> *"One invitation. Every ceremony. Every preparation. Every destination. One intelligent celebration ecosystem."*

</div>

---

<details>
<summary><strong>Explore the FestiSync Universe (Table of Contents)</strong></summary>

- [The Celebration Ecosystem](#the-celebration-ecosystem)
- [Visual Feature Storytelling](#visual-feature-storytelling)
- [The Seven-Stage Winter Journey](#the-seven-stage-winter-journey)
- [System Architecture](#system-architecture)
- [Technology Universe](#technology-universe)
- [Project Structure](#project-structure)
- [Application Routes](#application-routes)
- [API Documentation Overview](#api-documentation-overview)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [Testing and Quality](#testing-and-quality)
- [Implementation Status](#implementation-status)
- [Documentation Links](#documentation-links)
- [Contribution and Team Development](#contribution-and-team-development)
- [Security and Privacy](#security-and-privacy)

</details>

---

## The Celebration Ecosystem

Conventional event tools treat celebrations as isolated calendar blocks. In reality, a single invitation often unfolds into multiple ceremonies, gift decisions, preparation deadlines, and real-world travel constraints:

- Invitations arrive across **images, PDFs, forwarded messages, and voice notes**.
- One invitation can contain **multiple ceremonies** across different days and venues.
- Important dates, dress codes, and venue addresses get buried in chat threads.
- **Gift decisions** and **preparation tasks** remain disconnected from the event timeline.
- Overlapping events create **scheduling conflicts** because **travel time** is rarely considered.

**FestiSync** unifies the entire lifecycle into one connected **Celebration Intelligence Platform**:

<div align="center">
  <img src="./docs/assets/readme/product-ecosystem.svg" alt="FestiSync Product Ecosystem" width="100%" />
</div>

---

## Visual Feature Storytelling

### 1. Intelligent Invitation Intelligence

<div align="center">
  <img src="./docs/assets/readme/invitation-intelligence.svg" alt="Invitation Intelligence Pipeline" width="100%" />
</div>

**Invitation → Extracted Information → Multiple Ceremonies → Organized Events.**

FestiSync ingests **image invitations**, **PDFs**, **forwarded text**, and **voice notes**, then extracts event names, ceremony titles, dates, times, and venue addresses into editable drafts. Users review and confirm every detail before persistence.

---

### 2. Unified Event Universe

<div align="center">
  <img src="./docs/assets/readme/event-universe.svg" alt="Unified Event Universe" width="100%" />
</div>

All celebrations and nested ceremonies live in one centralized schedule. Manage multi-day weddings, festivals, and galas with FullCalendar day, week, month, and list views, event priorities, and venue relationships.

---

### 3. Personalized Gift Intelligence

<div align="center">
  <img src="./docs/assets/readme/gift-experience.svg" alt="Personalized Gift Intelligence" width="100%" />
</div>

Every event gets a dedicated **Gift Assistant** conversation. Discover context-aware gift recommendations, set budget ranges, shortlist ideas, and track gift readiness alongside your ceremony timeline.

---

### 4. Preparation Command Center

<div align="center">
  <img src="./docs/assets/readme/preparation-experience.svg" alt="Preparation Command Center" width="100%" />
</div>

Turn pre-event stress into a structured checklist. Track preparation tasks, due dates, gift deadlines, and completion progress across every ceremony.

---

### 5. Intelligent Attendance Optimization

<div align="center">
  <img src="./docs/assets/readme/attendance-intelligence.svg" alt="Intelligent Attendance Optimization" width="100%" />
</div>

When celebrations overlap, FestiSync evaluates **travel times**, **buffer durations**, **event priorities**, and **minimum attendance durations** to detect conflicts and compute a feasible attendance sequence.

---

### 6. Smart Reminders and Arrival

<div align="center">
  <img src="./docs/assets/readme/smart-reminders.svg" alt="Smart Reminders and Arrival" width="100%" />
</div>

Connect preparation with timely arrival through **preparation alerts**, **gift deadlines**, and **travel-aware departure notifications**, backed by notification status and history.

---

## The Seven-Stage Winter Journey

<div align="center">
  <img src="./docs/assets/readme/workflow-journey.svg" alt="FestiSync Seven-Stage Journey" width="100%" />
</div>

**01 — Capture** → **02 — Extract** → **03 — Confirm** → **04 — Organize** → **05 — Prepare** → **06 — Optimize** → **07 — Arrive**

---

## System Architecture

<div align="center">
  <img src="./docs/assets/readme/system-architecture.svg" alt="FestiSync System Architecture" width="100%" />
</div>

FestiSync is structured as a layered TypeScript monorepo (`shared`, `backend`, `frontend`) with adapter-backed infrastructure. In `FESTISYNC_MODE=local`, the backend runs on local file/memory adapters; in `FESTISYNC_MODE=aws`, it targets AWS Lambda, API Gateway, DynamoDB, S3, Bedrock, Transcribe, Location Service, and EventBridge Scheduler via `infrastructure/template.yaml`.

---

## Technology Universe

<div align="center">
  <img src="./docs/assets/readme/technology-universe.svg" alt="FestiSync Technology Universe" width="100%" />
</div>

| Layer | Verified Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 18, TypeScript 5.7, Tailwind CSS 3.4, Motion for React, FullCalendar, MapLibre GL, TanStack Query, Zustand, Zod, Luxon |
| **Backend & Shared** | Node.js, TypeScript 5.7, `tsx`, `@festisync/shared` (Zod), AWS SDK v3, `aws-jwt-verify`, `web-push` |
| **AWS Target Cloud** | AWS Lambda, Amazon API Gateway, Amazon Cognito, Amazon DynamoDB, Amazon S3, Amazon Bedrock, Amazon Transcribe, Amazon Location Service, Amazon EventBridge Scheduler, Amazon CloudWatch |
| **Testing & CI** | Vitest (`vitest run`), Playwright (`@playwright/test` configured), GitHub Actions (`.github/workflows/ci.yml`) |

---

## Project Structure

```text
FestiSync/
├── frontend/                 # Next.js 15 App Router web application
│   ├── public/assets/        # Static 2D illustrations and brand assets
│   └── src/
│       ├── app/              # App Router pages (public, auth, and workspace routes)
│       ├── components/       # Desktop, mobile, calendar, and theme components
│       └── lib/              # API client, auth helpers, and utilities
├── backend/                  # Node.js / Lambda-ready API backend
│   └── src/
│       ├── adapters/         # Local & AWS adapters (AI, auth, storage, location, scheduler)
│       ├── services/         # Attendance optimizer and reminder service
│       ├── store/            # Local JSON data store and DynamoDB store
│       ├── router.ts         # /api/v1 HTTP router
│       ├── server.ts         # Local development HTTP server
│       └── lambda.ts         # AWS Lambda entry point
├── shared/                   # @festisync/shared workspace
│   └── src/
│       ├── schemas.ts        # Shared Zod validation schemas
│       └── types.ts          # Shared TypeScript domain models
├── infrastructure/           # AWS SAM deployment template (template.yaml)
├── tests/                    # Automated test suites (unit/ and e2e/)
├── docs/                     # Architecture, handover, QA, and API documentation
│   └── assets/readme/        # Custom winter SVG illustrations for README
├── .github/workflows/        # GitHub Actions CI workflow (ci.yml)
├── .env.example              # Environment variable template
├── playwright.config.ts      # Playwright configuration
├── vitest.config.ts          # Vitest configuration
└── package.json              # Root workspace scripts
```

---

## Application Routes

All routes below are verified in `frontend/src/app/`:

| Area | Route | Purpose |
| :--- | :--- | :--- |
| **Public & Auth** | `/` | Public landing page with workflow overview |
| | `/login` | User sign-in |
| | `/register` | New account registration |
| | `/onboarding` | Initial user preferences and setup |
| **Core Workspace** | `/dashboard` | Overview of upcoming events, tasks, and alerts |
| | `/calendar` | Unified multi-ceremony calendar |
| | `/events` | List and filter all events |
| | `/events/new` | Capture invitation (image, PDF, text, voice, manual) |
| | `/events/[id]` | Event details, ceremonies, and extraction review |
| **Gifts & Prep** | `/assistant` | Gift Assistant hub |
| | `/assistant/[eventId]` | Event-specific Gift Assistant conversation |
| | `/gifts` | Saved gift ideas and budget tracking |
| **Travel & Alerts** | `/planner` | Intelligent Attendance Planner and conflict resolution |
| | `/navigation/[eventId]` | Venue map and route guidance |
| | `/notifications` | Reminder history and notification status |
| | `/settings` | Profile, theme, and notification preferences |

---

## API Documentation Overview

The backend exposes a RESTful `/api/v1` API defined in `backend/src/router.ts`, covering **Authentication**, **Events**, **Calendar**, **Uploads**, **Extraction**, **Gift Assistant**, **Gifts**, **Preparation Tasks**, **Location**, **Planner**, **Reminders**, and **Push Subscriptions**.

For full request/response contracts, see [docs/API_INTEGRATION.md](./docs/API_INTEGRATION.md).

---

## Installation and Local Setup

### Prerequisites
- **Node.js**: `>= 18` (CI runs on Node.js `22`)
- **npm**: `>= 9`

```bash
# 1. Clone the repository
git clone https://github.com/Souvik-Dey-2029/FeastiSync.git
cd FeastiSync

# 2. Install workspace dependencies
npm install

# 3. Copy environment template (local mode works without AWS credentials)
cp .env.example .env

# 4. Run backend (port 4000) and frontend (port 3000)
npm run dev
```

Or run them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

---

## Environment Variables

All variables are defined in [`.env.example`](./.env.example).

| Variable | Purpose | Required for |
| :--- | :--- | :--- |
| `FESTISYNC_MODE` | Runtime mode (`local` or `aws`) | All |
| `NODE_ENV` | Node environment (`development` / `production`) | All |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (`http://localhost:4000/api/v1`) | Frontend |
| `NEXT_PUBLIC_APP_URL` | Frontend app URL (`http://localhost:3000`) | Frontend |
| `NEXT_PUBLIC_AUTH_MODE` | Auth mode (`local` or `cognito`) | Frontend |
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | Cognito User Pool ID | AWS mode |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID` | Cognito App Client ID | AWS mode |
| `NEXT_PUBLIC_COGNITO_REGION` | Cognito AWS region | AWS mode |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Web Push VAPID public key | Push notifications |
| `PORT` | Backend HTTP port (`4000`) | Backend |
| `CORS_ORIGIN` | Allowed frontend origin (`http://localhost:3000`) | Backend |
| `LOCAL_JWT_SECRET` | Signing secret for local dev JWTs | Local mode |
| `AWS_REGION` | Primary AWS region (`us-east-1`) | AWS mode |
| `DYNAMODB_TABLE_NAME` | DynamoDB single-table name | AWS mode |
| `S3_INVITATIONS_BUCKET` | Private S3 bucket for invitation uploads | AWS mode |
| `COGNITO_USER_POOL_ID` | Server-side Cognito User Pool ID | AWS mode |
| `COGNITO_CLIENT_ID` | Server-side Cognito Client ID | AWS mode |
| `BEDROCK_MODEL_ID` | Bedrock model identifier | AWS mode |
| `BEDROCK_GUARDRAIL_ID` | Optional Bedrock guardrail ID | AWS mode |
| `BEDROCK_GUARDRAIL_VERSION` | Bedrock guardrail version | AWS mode |
| `LOCATION_PLACE_INDEX` | Amazon Location Service place index | AWS mode |
| `LOCATION_ROUTE_CALCULATOR` | Amazon Location Service route calculator | AWS mode |
| `EVENTBRIDGE_SCHEDULER_ROLE_ARN` | IAM role ARN for EventBridge Scheduler | AWS mode |
| `REMINDER_LAMBDA_ARN` | Target Lambda ARN for scheduled reminders | AWS mode |
| `VAPID_PRIVATE_KEY` | Web Push VAPID private key | Push notifications |
| `VAPID_SUBJECT` | Web Push contact URI (`mailto:...`) | Push notifications |

---

## Testing and Quality

```bash
npm run typecheck   # TypeScript check across shared, backend, and frontend
npm run test        # Vitest unit test suite
npm run lint        # ESLint across frontend and backend
npm run build       # Production build for shared, backend, and frontend
npm run test:e2e    # Playwright end-to-end tests
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run build --workspace=shared`, `npm run typecheck`, `npm run test`, and `npm run build` on pushes and pull requests to `main`.

---

## Hackathon Submission & Live Deployment

### Live status (as of submission)

| Item | Status | URL / notes |
| :--- | :--- | :--- |
| Backend (AWS SAM) | BLOCKED | No AWS credentials in this environment; `aws sts get-caller-identity` fails, `sam` CLI not installed |
| Backend (local mode) | VERIFIED | `http://localhost:4000/api/v1` — full adapter set verified with real curl responses |
| Frontend (Vercel/Amplify) | UNVERIFIED | No Vercel token; `vercel whoami` = logged out |
| CORS for frontend origin | Configured in code | `config.corsOrigin` from `CORS_ORIGIN` env; set to live frontend URL at deploy time |

### Manual steps to complete live deployment

1. **AWS credentials**: configure `~/.aws/credentials` (or `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`) with permissions for CloudFormation/SAM/Cognito/DynamoDB/S3/Bedrock/Transcribe/Location/EventBridge/IAM/CloudWatch/Lambda/API Gateway.
2. **Bedrock model access**: request access to `anthropic.claude-3-5-sonnet-20241022-v2:0` (or set `BEDROCK_MODEL_ID` to an enabled model) in the target region.
3. **Amazon Location**: create place index `festisync-places` and route calculator `festisync-routes` (or override `LOCATION_PLACE_INDEX`/`LOCATION_ROUTE_CALCULATOR`).
4. **VAPID keys**: generate a Web Push key pair and set `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY` (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`), `VAPID_SUBJECT`.
5. **SAM deploy**: `cd infrastructure && sam build && sam deploy --guided`; capture stack outputs (API Gateway URL, User Pool ID/Client ID, table name, bucket, reminder Lambda ARN, scheduler role ARN).
6. **Backend env**: set `FESTISYNC_MODE=aws`, `CORS_ORIGIN=<frontend URL>`, and all AWS adapter env vars from stack outputs.
7. **Frontend deploy**: deploy `frontend/` to Vercel/Amplify with `NEXT_PUBLIC_API_URL=<live backend URL>` and the `NEXT_PUBLIC_*` Cognito/VAPID vars.
8. **Re-verify**: re-run each adapter check against live URLs; see `docs/VERIFICATION.md`.

### Demo account & seed data

Demo credentials (see `docs/DEMO.md`):
- Email: `demo@festisync.app`
- Password: `DemoFestiSync2027!`

Seed script: `backend/scripts/seedDemo.ts` (idempotent user create/login). It creates four ceremonies (Haldi, Sangeet, Wedding, Reception) across two days with shortlisted gifts, preparation tasks, departure reminders, and an intentionally overlapping schedule so `/planner` shows a real conflict and optimizer result.

Run against a backend:
```bash
SEED_BASE_URL=http://localhost:4000/api/v1 npx tsx backend/scripts/seedDemo.ts
```

### Documentation

- `docs/PITCH.md` — problem, seven-stage workflow, architecture, AWS services used, demo highlights.
- `docs/DEMO.md` — demo credentials and seed-data overview.
- `docs/DEMO_SCRIPT.md` — 2–3 minute video shot list (Capture → Extract → Confirm → Calendar → Gift Assistant → Attendance Planner → Reminders).
- `docs/VERIFICATION.md` — real curl evidence per deploy/integration item with status codes and response bodies; UNVERIFIED/BLOCKED items flagged with blockers.
- `docs/FestiSync_Pitch.pptx` — slide deck generated from the pitch.

### Architecture notes

`FESTISYNC_MODE=local` uses file/memory adapters (no AWS credentials needed); `FESTISYNC_MODE=aws` targets the SAM-deployed cloud resources (Cognito, DynamoDB, S3, Bedrock, Transcribe, Location, EventBridge Scheduler, CloudWatch) via `infrastructure/template.yaml`. The `DataStore` interface is shared between `LocalJsonDataStore` and `DynamoDbDataStore`.

---

## Implementation Status

Based on [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md):

- **Implemented**: Frontend UI & 2D visual system (Arctic Light & Winter Night themes, desktop & dedicated mobile views, all 16 routes), `@festisync/shared` Zod contracts, backend local mode (`server.ts`, `router.ts`, `dataStore.ts`, `attendanceOptimizer.ts`, `reminderService.ts`), and passing CI checks (`typecheck`, `test`, `build`).
- **Integration-Dependent**: AWS adapters for Cognito (`authAdapter.ts`), DynamoDB (`dynamoDataStore.ts`), S3 (`storageAdapter.ts`), Bedrock/Transcribe (`aiAdapter.ts`), Location Service (`locationAdapter.ts`), and EventBridge/Web Push (`schedulerAdapter.ts`) are coded behind adapter interfaces and require live AWS deployment for verification.
- **Remaining Work**: Live AWS SAM deployment (`infrastructure/template.yaml`), full Playwright E2E suite execution, and production CloudWatch monitoring.

---

## Documentation Links

- [Project Overview](./docs/PROJECT_OVERVIEW.md)
- [Architecture](./docs/ARCHITECTURE.md) & [Mermaid Source](./docs/architecture-diagram.mmd)
- [API Integration](./docs/API_INTEGRATION.md)
- [Development Guide](./docs/DEVELOPMENT_GUIDE.md)
- [Frontend Handover](./docs/FRONTEND_HANDOVER.md)
- [Backend Handover](./docs/BACKEND_HANDOVER.md)
- [Project Status](./docs/PROJECT_STATUS.md)
- [Team Handover](./docs/TEAM_HANDOVER.md)
- [Asset Inventory](./docs/ASSET_INVENTORY.md)

---

## Contribution and Team Development

1. Create a feature or fix branch from `main`.
2. Update `@festisync/shared` schemas and types before modifying backend handlers or frontend API calls.
3. Keep strict TypeScript passing (`npm run typecheck`) and validate all API inputs with Zod.
4. Run `npm run test` and `npm run build` before opening a pull request.

---

## Security and Privacy

- Never commit `.env` files, `.local-data/`, or AWS credentials.
- Keep invitation uploads private in S3 with presigned URLs and strict bucket policies.
- Validate all incoming payloads with `@festisync/shared` Zod schemas and enforce per-user data ownership.
- Avoid logging sensitive invitation content and apply least-privilege IAM permissions in `infrastructure/template.yaml`.

---

<div align="center">
  <img src="./docs/assets/readme/winter-closing.svg" alt="FestiSync — From Invitation to Preparation to Destination" width="100%" />
</div>
