# FestiSync — Team Handover

## What Was Completed (Frontend & Repo Cleanup)
- Full Next.js App Router frontend with desktop and dedicated mobile landing/dashboard experiences.
- Approved 2D visual system (`winter-alpine-hero-16x9.png`, 13 SVG/PNG illustrations in `frontend/public/assets/festisync-2d/`, `Snowfall2D`, `InvitationReveal2D`, `SnowflakeLoader`).
- Legacy 3D `.glb` models, unused materials/renders, and Three.js/R3F/Drei dependencies removed.
- Shared Zod schemas and TypeScript types in `@festisync/shared`.

## How to Run
```bash
npm install
npm run dev
```

## Documentation Map
- `docs/PROJECT_OVERVIEW.md` — Product summary and stack
- `docs/ARCHITECTURE.md` — System architecture & `docs/architecture-diagram.mmd`
- `docs/FRONTEND_HANDOVER.md` — Frontend structure, routes, and themes
- `docs/BACKEND_HANDOVER.md` — Backend structure, local mode, and AWS adapters
- `docs/API_INTEGRATION.md` — Endpoint reference
- `docs/DEVELOPMENT_GUIDE.md` — Setup, scripts, and troubleshooting
- `docs/ASSET_INVENTORY.md` — Approved 2D assets and removed 3D assets
- `docs/PROJECT_STATUS.md` — Verified vs pending status
- `docs/FestiSync_Team_Handover.pdf` — Shareable 6-page handover report

## Suggested Next Steps for Teammates
1. Deploy `infrastructure/template.yaml` via AWS SAM to a dev/staging AWS account.
2. Wire and live-test Cognito, DynamoDB (`dynamoDataStore.ts`), S3, Bedrock, Transcribe, Location Service, and EventBridge Scheduler.
3. Expand Playwright E2E tests (`playwright.config.ts`).
