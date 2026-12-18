<div align="center">
  <img src="./docs/assets/readme/festisync-logo.svg" width="76" height="76" alt="FestiSync logo" />
  <h1>FestiSync</h1>
  <p><strong>From Invitation to Preparation to Destination.</strong></p>
  <p>
    An intelligent event management platform that transforms invitations into organized ceremonies,
    thoughtful gift plans, preparation tasks, and travel-aware attendance schedules.
  </p>
</div>

---

<details>
<summary><strong>Table of Contents</strong></summary>

- [Introduction](#introduction)
- [Key Features](#key-features)
- [How FestiSync Works](#how-festisync-works)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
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

## Introduction

**FestiSync** is an **Intelligent Invitation-to-Attendance Optimization Platform** built as a TypeScript monorepo (`shared`, `backend`, `frontend`). It helps users manage celebrations and multi-ceremony events from the moment an invitation arrives until they reach the venue.

Traditional calendars treat every event as an isolated time block. They do not parse multi-ceremony wedding or festival invitations, track event-specific gift ideas and budgets, manage pre-event preparation checklists, or calculate whether overlapping ceremonies are physically reachable given real travel times and minimum attendance durations.

FestiSync connects the entire lifecycle in one system:
**Invitation Capture → AI Extraction → Event Confirmation → Calendar Management → Gift Planning → Preparation → Attendance Optimization → Reminders → Arrival.**

---

## Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/invitation.svg" width="28" align="absmiddle" alt="Invitation management" /> 1. Multimodal Invitation Management</h3>
      <ul>
        <li>Image uploads (PNG, JPEG, WebP).</li>
        <li>PDF invitation uploads.</li>
        <li>Forwarded text-based event entry.</li>
        <li>Voice input support (local/Transcribe adapter).</li>
        <li>Manual event and ceremony creation.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/ai-extraction.svg" width="28" align="absmiddle" alt="Intelligent extraction" /> 2. Intelligent Invitation Extraction</h3>
      <ul>
        <li>Extracts event names, dates, times, and venues.</li>
        <li>Identifies multiple ceremonies from a single invitation.</li>
        <li>Provides editable extraction drafts.</li>
        <li>Requires user confirmation before event persistence.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/calendar.svg" width="28" align="absmiddle" /> 3. Smart Event Calendar</h3>
      <ul>
        <li>Centralized event and ceremony management.</li>
        <li>FullCalendar day, week, month, and list views.</li>
        <li>Event creation, editing, and priority levels.</li>
        <li>Multi-ceremony grouping under parent celebrations.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/gift-assistant.svg" width="28" align="absmiddle" alt="Gift assistant" /> 4. Event-Specific Gift Assistant</h3>
      <ul>
        <li>Dedicated assistant conversations per event.</li>
        <li>Context-aware gift suggestions.</li>
        <li>Budget-range consideration.</li>
        <li>Gift shortlist and lifecycle tracking.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/preparation.svg" width="28" align="absmiddle" alt="Preparation management" /> 5. Preparation Management</h3>
      <ul>
        <li>Event-linked preparation task lists.</li>
        <li>Task due dates and gift deadlines.</li>
        <li>Progress tracking across ceremonies.</li>
        <li>Completion state toggles.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/attendance-planner.svg" width="28" align="absmiddle" alt="Attendance planner" /> 6. Intelligent Attendance Planner</h3>
      <ul>
        <li>Multi-event schedule optimization.</li>
        <li>Travel-time and buffer calculations.</li>
        <li>Event priority and minimum attendance duration.</li>
        <li>Conflict detection and attendance strategies.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/reminders.svg" width="28" align="absmiddle" alt="Smart reminders" /> 7. Smart Reminders</h3>
      <ul>
        <li>Event start reminders.</li>
        <li>Preparation and gift deadline alerts.</li>
        <li>Travel-aware departure notifications.</li>
        <li>Notification status and history view.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3><img src="./docs/assets/readme/frontend.svg" width="28" align="absmiddle" alt="Dedicated user experiences" /> 8. Dedicated User Experiences</h3>
      <ul>
        <li>Public landing page and onboarding flow.</li>
        <li>Desktop application layout with sidebar navigation.</li>
        <li>Dedicated mobile presentation and bottom navigation.</li>
        <li>Arctic Light and Winter Night dark themes.</li>
      </ul>
    </td>
  </tr>
</table>

---

## How FestiSync Works

| Stage | Step | Description |
| :--- | :--- | :--- |
| <img src="./docs/assets/readme/invitation.svg" width="24" align="absmiddle" alt="Capture" /> | **01 — Capture Invitation** | Upload an invitation image or PDF, paste forwarded text, record voice, or enter details manually. |
| <img src="./docs/assets/readme/ai-extraction.svg" width="24" align="absmiddle" alt="Extract" /> | **02 — Extract Details** | The extraction pipeline parses event titles, ceremonies, dates, times, and venue addresses. |
| <img src="./docs/assets/readme/ai-extraction.svg" width="24" align="absmiddle" alt="Confirm" /> | **03 — Review and Confirm** | Edit any extracted field or ceremony and confirm before saving to your schedule. |
| <img src="./docs/assets/readme/calendar.svg" width="24" align="absmiddle" alt="Organize" /> | **04 — Organize Events** | Manage confirmed ceremonies on the unified calendar with priorities and venue details. |
| <img src="./docs/assets/readme/gift-assistant.svg" width="24" align="absmiddle" alt="Gifts and Prepare" /> | **05 — Select Gifts and Prepare** | Use the event-specific Gift Assistant to shortlist gifts and track preparation tasks. |
| <img src="./docs/assets/readme/attendance-planner.svg" width="24" align="absmiddle" alt="Optimize" /> | **06 — Optimize Attendance** | Run the attendance planner to resolve overlaps using travel time, priority, and minimum stay. |
| <img src="./docs/assets/readme/reminders.svg" width="24" align="absmiddle" alt="Arrive" /> | **07 — Receive Reminders and Arrive** | Get preparation, gift, and departure reminders and navigate to the destination. |

---

## Technology Stack

### <img src="./docs/assets/readme/frontend.svg" width="22" align="absmiddle" alt="Frontend" /> Frontend (`@festisync/frontend`)
- **Framework**: Next.js 15 (App Router), React 18, TypeScript 5.7
- **Styling & Motion**: Tailwind CSS 3.4, Motion for React (`motion`), Lucide React icons
- **Calendar & Maps**: FullCalendar (`daygrid`, `timegrid`, `list`, `interaction`), MapLibre GL (`maplibre-gl`)
- **State, Data & Validation**: TanStack Query (`@tanstack/react-query`), Zustand, Zod, Luxon

### <img src="./docs/assets/readme/backend.svg" width="22" align="absmiddle" alt="Backend" /> Backend (`@festisync/backend`) & Shared (`@festisync/shared`)
- **Runtime**: Node.js, TypeScript 5.7, `tsx` (local dev server)
- **AWS SDK v3**: `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `@aws-sdk/client-bedrock-runtime`, `@aws-sdk/client-transcribe`, `@aws-sdk/client-location`, `@aws-sdk/client-scheduler`
- **Auth & Notifications**: `aws-jwt-verify` (Cognito JWT verification), `web-push` (VAPID Web Push)
- **Contracts**: `@festisync/shared` Zod schemas and TypeScript domain types

### <img src="./docs/assets/readme/aws-cloud.svg" width="22" align="absmiddle" alt="AWS" /> AWS Services (Configured via `infrastructure/template.yaml`)
> **Note**: In `FESTISYNC_MODE=local`, the backend uses local file/memory adapters. AWS integrations are coded behind adapter interfaces and require live AWS deployment and credentials for production verification.
- **Identity & API**: Amazon Cognito, Amazon API Gateway, AWS Lambda
- **Data & Storage**: Amazon DynamoDB, Amazon S3
- **AI & Voice**: Amazon Bedrock, Amazon Transcribe
- **Routing & Scheduling**: Amazon Location Service, Amazon EventBridge Scheduler, Amazon CloudWatch

### Testing
- **Type Checking & Build**: TypeScript (`tsc --noEmit`), Next.js / `tsc` builds
- **Unit Testing**: Vitest (`vitest run`)
- **E2E Testing**: Playwright (`@playwright/test` configured in `playwright.config.ts`; full suite pending)

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer (Next.js 15)"]
        Web["Public Website (/)"]
        Desktop["Desktop App Shell"]
        Mobile["Mobile App Shell"]
        UI["Shared UI & Theme Components"]
    end

    subgraph Integration["Frontend Integration Layer"]
        ApiClient["API Client (/api/v1)"]
        AuthClient["Auth Context (Local / Cognito)"]
        SharedTypes["@festisync/shared Types"]
        ZodVal["Zod Schema Validation"]
    end

    subgraph Application["Backend Application Layer (Node.js / Lambda)"]
        Events["Events & Profile"]
        Extract["Invitation Extraction"]
        Gift["Gift Assistant"]
        Prep["Preparation Tasks"]
        Planner["Attendance Planner"]
        Remind["Reminder Handler"]
    end

    subgraph DataAWS["Data & AWS Services (Adapter-Backed)"]
        Cognito["Amazon Cognito (Auth)"]
        APIGW["API Gateway / Local HTTP"]
        Lambda["AWS Lambda"]
        DDB["DynamoDB / Local JSON Store"]
        S3["Amazon S3 / Local Uploads"]
        Bedrock["Amazon Bedrock (AI)"]
        Transcribe["Amazon Transcribe (Voice)"]
        Location["Amazon Location Service"]
        Scheduler["EventBridge Scheduler"]
        CloudWatch["Amazon CloudWatch"]
    end

    Presentation -->|"user actions & state"| Integration
    Integration -->|"HTTPS / REST JSON"| APIGW
    APIGW -->|"routes requests"| Application
    Lambda -.->|"hosts in AWS mode"| Application

    Events -->|"persists"| DDB
    Extract -->|"reads uploads"| S3
    Extract -->|"parses text/image"| Bedrock
    Extract -->|"transcribes audio"| Transcribe
    Gift -->|"generates suggestions"| Bedrock
    Gift -->|"persists"| DDB
    Prep -->|"persists"| DDB
    Planner -->|"calculates routes"| Location
    Remind -->|"schedules alerts"| Scheduler
    AuthClient -.->|"verifies tokens"| Cognito
    Application -.->|"logs & metrics"| CloudWatch
```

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
├── tests/                    # Automated test suites
│   ├── unit/                 # Vitest unit tests
│   └── e2e/                  # Playwright end-to-end tests
├── docs/                     # Architecture, handover, QA, and API documentation
│   └── assets/readme/        # Arctic Blue SVG icons for README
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

The backend exposes a RESTful `/api/v1` API defined in `backend/src/router.ts`. Endpoint groups include:

- **Authentication**: Sign-up, login, session/profile retrieval.
- **Events**: CRUD operations for celebrations and nested ceremonies.
- **Calendar**: Date-range queries and calendar-formatted event feeds.
- **Uploads**: Presigned upload URLs (S3 in AWS mode, local upload handler in local mode).
- **Extraction**: Multimodal invitation parsing and draft confirmation.
- **Gift Assistant**: Event-scoped chat and gift recommendation endpoints.
- **Gifts**: Gift shortlist CRUD and status updates.
- **Preparation Tasks**: Task creation, due dates, and completion toggles.
- **Location**: Place search and travel-time/route calculations.
- **Planner**: Multi-event attendance optimization and conflict analysis.
- **Reminders**: Reminder scheduling, listing, and status updates.
- **Push Subscriptions**: Web Push VAPID subscription registration.

For full request/response contracts, see [docs/API_INTEGRATION.md](./docs/API_INTEGRATION.md).

---

## Installation and Local Setup

### Prerequisites
- **Node.js**: `>= 18` (CI runs on Node.js `22`)
- **npm**: `>= 9`

### 1. Clone the Repository

```bash
git clone https://github.com/Souvik-Dey-2029/FeastiSync.git
cd FeastiSync
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and adjust values as needed. For local development, `FESTISYNC_MODE=local` works out of the box without AWS credentials.

```bash
cp .env.example .env
```

### 4. Run Locally

Start both the backend (port `4000`) and frontend (port `3000`):

```bash
npm run dev
```

Or run each workspace in a separate terminal:

```bash
npm run dev:backend
npm run dev:frontend
```

### 5. Build and Verify

```bash
npm run build --workspace=shared
npm run typecheck
npm run test
npm run build
```

---

## Environment Variables

All variables are documented in [`.env.example`](./.env.example).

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

The repository includes the following verification scripts in `package.json`:

```bash
npm run typecheck   # TypeScript check across shared, backend, and frontend
npm run test        # Vitest unit test suite
npm run lint        # ESLint across frontend and backend
npm run build       # Production build for shared, backend, and frontend
npm run test:e2e    # Playwright end-to-end tests
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run build --workspace=shared`, `npm run typecheck`, `npm run test`, and `npm run build` on pushes and pull requests to `main`.

---

## Implementation Status

Based on [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md):

### Implemented
- **Frontend UI & 2D Visual System**: Public landing page, desktop dashboard, dedicated mobile components, Arctic Light and Winter Night themes, and all 16 application routes.
- **Shared Contracts**: Zod schemas and TypeScript domain types in `@festisync/shared`.
- **Backend Local Mode**: Local HTTP server, `/api/v1` router, JSON data store, `attendanceOptimizer.ts`, and `reminderService.ts`.
- **Automated Verification**: `typecheck`, Vitest unit tests, and workspace builds pass in CI.

### Integration-Dependent
- **Authentication (`authAdapter.ts`)**: Local dev auth works; Amazon Cognito integration is coded but not live-verified.
- **Persistence (`dynamoDataStore.ts`)**: DynamoDB store is implemented but not live-verified against AWS.
- **File Storage (`storageAdapter.ts`)**: Local file handling works; S3 presigned URL integration is not live-verified.
- **AI Extraction (`aiAdapter.ts`)**: Local extraction works; Amazon Bedrock and Transcribe integrations are not live-verified.
- **Location & Routing (`locationAdapter.ts`)**: Local/mocked route calculations work; Amazon Location Service is not live-verified.
- **Reminders & Push (`schedulerAdapter.ts`)**: Local reminder service works; EventBridge Scheduler and production Web Push are not live-verified.

### Remaining Work
- Live AWS deployment via `infrastructure/template.yaml` (AWS SAM) and environment configuration.
- Full Playwright E2E test suite execution (`playwright.config.ts` is configured; full suite pending).
- Production CloudWatch monitoring and alerting setup.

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

1. **Branching**: Create a feature or fix branch from `main` (e.g., `feat/attendance-buffer` or `docs/api-update`).
2. **Shared Contracts First**: Update `@festisync/shared` schemas and types before modifying backend handlers or frontend API calls.
3. **Validation & Types**: Keep strict TypeScript passing (`npm run typecheck`) and validate all API inputs with Zod.
4. **Testing**: Run `npm run test` and `npm run build` before opening a pull request.

---

## <img src="./docs/assets/readme/security.svg" width="24" align="absmiddle" alt="Security and privacy" /> Security and Privacy

- Never commit `.env` files, local data stores (`.local-data/`), or AWS credentials.
- Keep invitation uploads private in S3 with presigned URLs and strict bucket policies.
- Validate all incoming request payloads using `@festisync/shared` Zod schemas.
- Enforce per-user data ownership on all event, gift, task, and reminder queries.
- Avoid logging sensitive invitation content or personal details in application logs.
- Apply least-privilege IAM permissions in `infrastructure/template.yaml`.

---

<div align="center">
  <img src="./docs/assets/readme/festisync-logo.svg" width="36" height="36" alt="FestiSync" />
  <p><strong>FestiSync</strong> — Intelligent Invitation-to-Attendance Optimization Platform</p>
</div>
