# FestiSync Frontend API Integration

All frontend requests go through `apiFetch` in `frontend/src/lib/api.ts` targeting `/api/v1/*`, aligned with `@festisync/shared` Zod schemas.

| Endpoint | Method | Purpose | Auth | Backend Owner / Status |
|---|---|---|---|---|
| `/api/v1/auth/login` | POST | Sign in | Public | Local Dev Auth / Cognito pending |
| `/api/v1/auth/register` | POST | Register account | Public | Local Dev Auth / Cognito pending |
| `/api/v1/events` | GET, POST | List / create events | Required | LocalStore / DynamoDB pending |
| `/api/v1/events/:id` | GET, PATCH, DELETE | Event detail & CRUD | Required | LocalStore / DynamoDB pending |
| `/api/v1/invitations/upload` | POST | Upload invitation media | Required | LocalStore / S3 presigned pending |
| `/api/v1/extractions/:jobId` | GET | Poll extraction job | Required | Local adapter / Bedrock+Transcribe pending |
| `/api/v1/gifts` | GET, POST | List / create gifts | Required | LocalStore / DynamoDB pending |
| `/api/v1/tasks` | GET, POST | List / create prep tasks | Required | LocalStore / DynamoDB pending |
| `/api/v1/tasks/:id` | PATCH | Update task status | Required | LocalStore / DynamoDB pending |
| `/api/v1/assistant/:eventId` | GET, POST | Event-scoped gift chat | Required | Local adapter / Bedrock pending |
| `/api/v1/attendance-plans` | GET, POST | Generate & list plans | Required | Deterministic optimizer + Location pending |
| `/api/v1/reminders` | GET, POST | Manage reminders | Required | LocalStore / EventBridge pending |

> [!NOTE]
> Local development adapters are active so the frontend runs end-to-end without live AWS credentials. Do not treat local dev adapters as live AWS integrations.
