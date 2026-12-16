# FestiSync

Invitation-to-attendance planner with AI invitation extraction, event-scoped gift assistant, preparation tracking, route-aware attendance optimization, and EventBridge-backed reminders.

## Architecture

- `shared/` — TypeScript domain models & Zod schemas aligned with the FestiSync UML Class Diagram.
- `backend/` — Node.js / TypeScript API (`/api/v1`) with AWS Lambda handler (`src/lambda.ts`), local dev HTTP server (`src/server.ts`), and AWS/local adapters for Cognito, S3, Bedrock, Location Service, EventBridge Scheduler, and Web Push.
- `frontend/` — Next.js App Router PWA with Arctic Blue theme, dedicated desktop sidebar & mobile bottom-nav layouts, 3D landing page (`WinterHeroEnvironment`, `EnvelopeReveal3D`), FullCalendar, and MapLibre GL JS.
- `infrastructure/` — AWS SAM template (`template.yaml`).
- `tests/` — Vitest unit tests (`tests/unit/`).

## Local Development

1. Copy `.env.example` to `.env` (defaults to `FESTISYNC_MODE=local`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build shared schemas:
   ```bash
   npm run build --workspace=shared
   ```
4. Start backend & frontend:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
   Frontend: `http://localhost:3000` | Backend API: `http://localhost:4000/api/v1`

## Verification

```bash
npm run typecheck
npm run test
npm run build
```

## AWS Deployment

Deploy `infrastructure/template.yaml` using AWS SAM (`sam build && sam deploy --guided`) and set `FESTISYNC_MODE=aws` with your Cognito, DynamoDB, S3, Bedrock, Location Service, and EventBridge Scheduler environment variables.
