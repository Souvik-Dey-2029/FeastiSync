# FestiSync — Backend Handover

## Folder Structure (`backend/src/`)
- `server.ts`: Local Node.js HTTP server entry point.
- `lambda.ts`: AWS Lambda handler entry point for API Gateway.
- `router.ts`: Central route dispatcher.
- `config.ts`: Environment and mode configuration (local vs AWS).
- `adapters/`: External service adapters (`aiAdapter.ts`, `authAdapter.ts`, `locationAdapter.ts`, `schedulerAdapter.ts`, `storageAdapter.ts`).
- `services/`: Core business logic (`attendanceOptimizer.ts`, `reminderService.ts`).
- `store/`: Persistence layer (`dataStore.ts` for local JSON, `dynamoDataStore.ts` for DynamoDB).

## Local Mode vs AWS Mode
- **Local Development Mode**: Uses `server.ts`, `dataStore.ts` (persisting to `backend/.local-data/`), and local simulation fallbacks in each adapter.
- **AWS Mode**: Uses `lambda.ts`, `dynamoDataStore.ts`, and AWS SDK calls in `adapters/` (Cognito, S3, Bedrock, Transcribe, Location Service, EventBridge Scheduler).

## Remaining Backend Responsibilities
1. Configure and verify live AWS Cognito user pool and JWT validation.
2. Verify `dynamoDataStore.ts` against a deployed DynamoDB table.
3. Configure S3 bucket and presigned URLs in `storageAdapter.ts`.
4. Test `aiAdapter.ts` against live Amazon Bedrock and Amazon Transcribe.
5. Test `locationAdapter.ts` against Amazon Location Service.
6. Wire `schedulerAdapter.ts` to live EventBridge Scheduler and production Web Push.
