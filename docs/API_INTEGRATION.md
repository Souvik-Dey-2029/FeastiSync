# FestiSync — API Integration Reference

All request and response payloads are validated against Zod schemas in `shared/src/schemas.ts` and typed in `shared/src/types.ts`.

## Endpoints (`backend/src/router.ts`)
| Method | Path | Purpose | Auth | Status |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service health check | Public | Local & Lambda ready |
| `POST` | `/auth/login` | Local dev login / token issue | Public | Local simulation |
| `POST` | `/auth/register` | Local dev registration | Public | Local simulation |
| `GET` | `/profile` | Fetch current user profile | Bearer | Local ready / Cognito pending |
| `PUT` | `/profile` | Update user profile & preferences | Bearer | Local ready / Cognito pending |
| `GET` | `/events` | List user events | Bearer | Local ready / DynamoDB unverified |
| `POST` | `/events` | Create event | Bearer | Local ready / DynamoDB unverified |
| `GET` | `/events/:id` | Get event details | Bearer | Local ready / DynamoDB unverified |
| `PUT` | `/events/:id` | Update event | Bearer | Local ready / DynamoDB unverified |
| `DELETE` | `/events/:id` | Delete event | Bearer | Local ready / DynamoDB unverified |
| `POST` | `/invitations/extract` | Extract structured fields from text/image/audio | Bearer | Local simulation / Bedrock unverified |
| `GET` | `/gifts` | List gifts / suggestions | Bearer | Local ready / DynamoDB unverified |
| `POST` | `/gifts` | Add gift item | Bearer | Local ready / DynamoDB unverified |
| `POST` | `/planner/optimize` | Optimize multi-event attendance route | Bearer | Local ready / Location unverified |
| `GET` | `/reminders` | List scheduled reminders | Bearer | Local ready / EventBridge unverified |
| `POST` | `/reminders` | Schedule reminder | Bearer | Local ready / EventBridge unverified |
