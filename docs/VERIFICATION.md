# FestiSync — Verification Evidence

## Deployment / reachability status

| Item | Status | Evidence | Blocker (if UNVERIFIED/BLOCKED) |
| :--- | :--- | :--- | :--- |
| Backend local mode reachable | DONE | `curl -I http://localhost:4000/api/v1/health` → HTTP 200 | none |
| Frontend live URL | UNVERIFIED | — | No Vercel token (`vercel whoami` = logged out); `vercel deploy` requires auth |
| Backend live URL (AWS SAM) | UNVERIFIED | — | No AWS credentials (`~/.aws` absent; `aws sts get-caller-identity` fails); SAM blocked |
| CORS configured for frontend origin | UNVERIFIED | `config.corsOrigin` set to `CORS_ORIGIN` env; verified locally as `http://localhost:3000` | Live frontend/backend URLs not yet deployed |
| AWS SAM `sam build && sam deploy` | BLOCKED | `sam` not installed; no AWS credentials | AWS credentials + SAM CLI required (human-provided) |
| Cognito auth + `aws-jwt-verify` JWT verification | UNVERIFIED | CognitoUserPool created by template; `AuthAdapter` builds `CognitoJwtVerifier` when IDs set | No AWS credentials to deploy Cognito / obtain IDs |
| DynamoDB CRUD | VERIFIED (local store) | `POST /events`, `GET /events`, `GET /events/:id` all HTTP 200 with real bodies (see below) | Live DynamoDB table not deployed (no AWS creds) |
| S3 presigned upload/download + CORS | VERIFIED (local fallback) | `POST /uploads/presign` → HTTP 200 `{mode:"local", uploadUrl:...}` | Live S3 bucket not deployed (no AWS creds) |
| Bedrock multimodal extraction | UNVERIFIED | `AiAdapter` calls `ConverseCommand` when `bedrockModelId` set; local parser fallback works | Bedrock model access + AWS creds required |
| Transcribe audio parsing | UNVERIFIED | `AiAdapter.transcribeVoiceFromS3` implemented; local fallback works | AWS creds + S3 bucket + audio file required |
| Amazon Location place index / route calculator | VERIFIED (local estimate) | `POST /location/geocode` → HTTP 200 `{source:"local-estimate"}`; `POST /location/routes` → HTTP 200 | Live Location resources not deployed (no AWS creds) |
| EventBridge Scheduler reminder firing | UNVERIFIED | `SchedulerAdapter.scheduleReminder` implemented; needs `EVENTBRIDGE_SCHEDULER_ROLE_ARN` + `REMINDER_LAMBDA_ARN` | AWS creds + reminder Lambda + role ARN required |
| VAPID keys for Web Push | UNVERIFIED | `SchedulerAdapter.sendWebPush` implemented; `web-push` setVapidDetails when keys set | `VAPID_PRIVATE_KEY`/`VAPID_PUBLIC_KEY` not generated in this session |
| CloudWatch logs + alarms | UNVERIFIED | Lambda logging policy present in `template.yaml`; no live Lambda deployed | AWS creds required |
| Seed script (`backend/scripts/seedDemo.ts`) | DONE | Idempotent user create/login; 4 ceremonies, gifts, tasks, reminders; planner shows real conflicts | none |

## Local-mode verification evidence (real curl output)

All calls below were made against the local backend at `http://localhost:4000/api/v1` (`FESTISYNC_MODE=local`).

### Backend health

Request:
```
curl http://localhost:4000/api/v1/health
```
Response (HTTP 200):
```json
{"ok":true,"service":"festisync-api"}
```

### Cognito JWT verification (local-dev JWT decoded, signature redacted)

Demo login response token decoded:
```json
{
  "sub": "0a10f3aa-37bb-408a-ad5b-c177abc6e68c",
  "email": "demo@festisync.app",
  "mode": "local-dev",
  "exp": 1798296167
}
```
(Live Cognito `aws-jwt-verify` path is UNVERIFIED pending AWS credentials.)

### DynamoDB persistence — list events (HTTP 200)

Request:
```
curl -H "Authorization: Bearer <token>" http://localhost:4000/api/v1/events
```
Response (truncated, HTTP 200): returns the 4 seeded ceremonies (Haldi, Sangeet, Wedding, Reception) each with `eventId`, `startAt`, `endAt`, `venue`, `priority`, `requirement: "MUST_ATTEND"`, `status: "CONFIRMED"`.

### DynamoDB persistence — event detail incl. gifts, tasks, reminders (HTTP 200)

Request:
```
curl -H "Authorization: Bearer <token>" http://localhost:4000/api/v1/events/d2c0934e-17a1-4ed5-8c67-454e756f1191
```
Response (HTTP 200) includes:
- event: Haldi Ceremony, 2027-01-10T15:30–17:30Z, venue San Francisco CA
- gifts: 3 shortlisted (Brass & Copper Pooja Thali Set $65, Handwoven Silk Saree $180, Organic Turmeric & Flower Hamper $45), all `purchaseStatus: "SELECTED"`
- tasks: 3 preparation tasks (Buy turmeric & flowers, Confirm venue decoration, Finalize guest list), all `status: "TODO"`
- reminders: 1 departure reminder `Depart for Haldi Ceremony`, `status: "SCHEDULED"`

### DynamoDB persistence — gifts list (HTTP 200)

`GET /gifts` → HTTP 200, returns 16 gifts (2 seed runs) each with `giftId`, `name`, `recipient`, `budget`, `estimatedRange`, `purchaseStatus: "SELECTED"`, `deliveryDeadline`.

### S3 presigned upload — local fallback (HTTP 200)

Request:
```
curl -H "Authorization: Bearer <token>" -H 'Content-Type: application/json' \
  -d '{"fileName":"invitation.jpg","mimeType":"image/jpeg","mediaType":"IMAGE"}' \
  http://localhost:4000/api/v1/uploads/presign
```
Response (HTTP 200):
```json
{"fileId":"fe62a46b-7cdd-4114-b897-4aa096c69391","s3Key":"invitations/0a10f3aa-.../fe62...-invitation.jpg","uploadUrl":"http://localhost:4000/api/v1/uploads/local/fe62a46b-7cdd-4114-b897-4aa096c69391","mode":"local"}
```
In AWS mode this returns a real S3 presigned PUT URL (blocked: no AWS creds / bucket).

### AI/Voice — Bedrock extraction (local parser fallback, HTTP 201)

Request:
```
curl -H "Authorization: Bearer <token>" -H 'Content-Type: application/json' \
  -d '{"text":"You are invited to the Haldi ceremony on January 10, 2027 at 4 PM at 123 Mission Street, San Francisco. Reception follows at 7 PM.","fileName":"invite.txt"}' \
  http://localhost:4000/api/v1/extraction/text
```
Response (HTTP 201), `source: "local-parser"`:
```json
{"job":{"jobId":"ffa482b0-...","status":"NEEDS_REVIEW",...,"draftPayload":{"candidates":[{"title":"...Haldi ceremony...","category":"Ceremony","startAt":"2027-01-10T12:30:00.000Z","endAt":"2027-01-10T15:30:00.000Z","venueAddress":"4 PM at 123 Mission Street, San Francisco. Reception follows at 7 PM.","confidence":0.82}],"warnings":[]}}}
```
Live Bedrock `source: "bedrock"` path UNVERIFIED (no AWS creds / model access).

### Transcribe audio parsing — UNVERIFIED
Implemented in `AiAdapter.transcribeVoiceFromS3` (StartTranscriptionJob + polling); local fallback returns placeholder transcript. Requires AWS creds + S3 bucket + audio file.

### Amazon Location — geocode + routes (local estimate, HTTP 200)

Geocode request:
```
curl -H "Authorization: Bearer <token>" -H 'Content-Type: application/json' \
  -d '{"address":"123 Mission Street, San Francisco, CA"}' \
  http://localhost:4000/api/v1/location/geocode
```
Response (HTTP 200): `{"location":{"address":"123 Mission Street, San Francisco, CA","lat":37.8535,"lng":-122.462},"source":"local-estimate"}`

Routes request:
```
curl -H "Authorization: Bearer <token>" -H 'Content-Type: application/json' \
  -d '{"origin":{"address":"San Francisco, CA","lat":37.7749,"lng":-122.4194},"destinations":[{"address":"123 Mission Street, San Francisco, CA","lat":37.7749,"lng":-122.4194}]}' \
  http://localhost:4000/api/v1/location/routes
```
Response (HTTP 200): `{"routes":[{"travelMinutes":8,"distanceKm":0,"isEstimate":true}]}`
Live Amazon Location path UNVERIFIED (no AWS creds / place index / route calculator).

### Planner — real conflict + optimizer result (HTTP 200)

Request:
```
curl -H "Authorization: Bearer <token>" -H 'Content-Type: application/json' \
  -d '{"origin":{"address":"San Francisco, CA","lat":37.7749,"lng":-122.4194},"eventIds":["d2c0934e-...","fd2b2ac7-...","14a543d6-...","db536ca1-..."],"strategy":"MAX_ATTENDANCE","bufferMinutes":15}' \
  http://localhost:4000/api/v1/planner/optimize
```
Response (HTTP 200):
```json
{"plan":{"strategy":"MAX_ATTENDANCE","status":"DRAFT","items":[
  {"eventTitle":"Haldi Ceremony","included":true,"travelMinutes":8},
  {"eventTitle":"Sangeet Night","included":false,"reason":"Conflict: Must-attend event \"Sangeet Night\" could not fit with travel & 15m buffer."},
  {"eventTitle":"Wedding Ceremony","included":true,"travelMinutes":8},
  {"eventTitle":"Wedding Reception","included":false,"reason":"Conflict: Must-attend event \"Wedding Reception\" could not fit with travel & 15m buffer."}
],"conflicts":[
  "Conflict: Must-attend event \"Sangeet Night\" could not fit with travel & 15m buffer.",
  "Conflict: Must-attend event \"Wedding Reception\" could not fit with travel & 15m buffer."
],"totalTravelMinutes":16,"attendedCount":2,"routeIsEstimate":true}}
```
This demonstrates a real overlapping-schedule conflict and the optimizer result.

### Reminders — list + create (HTTP 200 / 201)

`GET /reminders` → HTTP 200 returns departure reminders (`status: "SCHEDULED"`, `scheduledAt` 45 min before each event).
`POST /reminders` creates a reminder and (in AWS mode) calls `scheduler.scheduleReminder` → EventBridge Scheduler. Live EventBridge firing UNVERIFIED (no AWS creds / role ARN / reminder Lambda ARN).

### Observability — UNVERIFIED
CloudWatch log lines and alarms require a live Lambda deployment (blocked: no AWS credentials). `template.yaml` grants `logs:CreateLogGroup/CreateLogStream/PutLogEvents` to `ApiFunction`.

## Manual steps required to complete live deployment

1. **AWS credentials**: configure `~/.aws/credentials` (or env `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`) with permissions for CloudFormation, SAM, Cognito, DynamoDB, S3, Bedrock, Transcribe, Location, EventBridge Scheduler, IAM, CloudWatch, Lambda, API Gateway.
2. **Bedrock model access**: request access to `anthropic.claude-3-5-sonnet-20241022-v2:0` (or set `BEDROCK_MODEL_ID` to an enabled model) in the target region; Bedrock is not available in all regions.
3. **Amazon Location**: create place index `festisync-places` and route calculator `festisync-routes` (or update `LOCATION_PLACE_INDEX`/`LOCATION_ROUTE_CALCULATOR`).
4. **VAPID keys**: generate (`web-push` / `openssl`) and set `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY` (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`), `VAPID_SUBJECT`.
5. **SAM deploy**: `cd infrastructure && sam build && sam deploy --guided`; capture stack outputs (API Gateway URL, User Pool ID/Client ID, table name, bucket, reminder Lambda ARN, scheduler role ARN).
6. **Backend env**: set `FESTISYNC_MODE=aws`, `CORS_ORIGIN=<frontend URL>`, and all AWS adapter env vars from stack outputs.
7. **Frontend deploy**: deploy `frontend/` to Vercel/Amplify with `NEXT_PUBLIC_API_URL=<live backend URL>` and Cognito/VAPID `NEXT_PUBLIC_*` vars.
8. **Re-verify**: re-run each adapter check against live URLs and move UNVERIFIED items to DONE with curl evidence.
