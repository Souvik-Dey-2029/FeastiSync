# FestiSync — Development Guide

## Prerequisites
- **Node.js**: v20+ recommended
- **npm**: v10+ (workspaces support)

## Installation
```bash
npm install
```

## Running Locally
- **Frontend only**: `npm run dev:frontend` (Next.js dev server on `http://localhost:3000`)
- **Backend only**: `npm run dev:backend` (Node HTTP server)
- **Full stack**: `npm run dev`

## Environment Variables
Copy `.env.example` to `.env.local` (or `.env`) and configure:
- `NEXT_PUBLIC_API_URL`: Backend API base URL (e.g., `http://localhost:4000`)
- AWS variables (only required when testing live AWS mode): `AWS_REGION`, `COGNITO_USER_POOL_ID`, `DYNAMODB_TABLE`, `S3_BUCKET`.

## Verification Commands
- **Typecheck**: `npm run typecheck`
- **Unit Tests**: `npm run test` (Vitest)
- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **E2E Tests**: `npm run test:e2e` (Playwright, configuration-dependent)

## Common Issues
- **Next.js build cache errors**: Delete `frontend/.next` and re-run `npm run build`.
- **Local data persistence**: Local backend data is stored in `backend/.local-data/` (gitignored).
