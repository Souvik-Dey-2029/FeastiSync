# FestiSync — Demo Credentials

## Demo Account

| Field | Value |
| :--- | :--- |
| Email | `demo@festisync.app` |
| Password | `DemoFestiSync2027!` |
| Auth mode | `local-dev` (local JWT) |

## How to sign in

1. Open the frontend at the live URL (see `docs/VERIFICATION.md` / README).
2. Go to `/login`.
3. Enter the demo email and password above.
4. You are redirected to `/dashboard` with a valid session token.

## Seed data overview (created by `backend/scripts/seedDemo.ts`)

The seed script is idempotent at the user level (logs in if the demo user exists, otherwise registers). It creates four ceremonies across two days with an intentionally overlapping schedule:

| # | Ceremony | Date (UTC) | Venue | Min. attendance | Requirement |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Haldi Ceremony | 2027-01-10 10:00–12:00 | 123 Mission Street, San Francisco, CA | 90 min | MUST_ATTEND |
| 2 | Sangeet Night | 2027-01-10 11:00–12:30 | 456 Market Street, San Francisco, CA | 60 min | MUST_ATTEND |
| 3 | Wedding Ceremony | 2027-01-11 16:00–19:00 | 789 Geary Boulevard, San Francisco, CA | 120 min | MUST_ATTEND |
| 4 | Wedding Reception | 2027-01-11 18:00–20:00 | 321 Valencia Street, San Francisco, CA | 120 min | MUST_ATTEND |

Pairs 1+2 overlap (11:00–12:00) and pairs 3+4 overlap (18:00–19:00), so `/planner` shows real conflicts with travel + 15 min buffer.

For each ceremony the seed also creates:
- **Shortlisted gifts** (2–3 per event, `SELECTED`, with budget ranges and delivery deadlines).
- **Preparation tasks** (3 per event, `TODO`, with due dates before the ceremony).
- **Departure reminders** (scheduled 45 min before each event start, `SCHEDULED`).

## Running the seed against a live backend

```bash
# Local dev backend (http://localhost:4000/api/v1)
SEED_BASE_URL=http://localhost:4000/api/v1 npx tsx backend/scripts/seedDemo.ts

# Deployed backend
SEED_BASE_URL=https://<api-gateway-url>/api/v1 npx tsx backend/scripts/seedDemo.ts
```

Re-running appends new events (user creation is idempotent; event UUIDs are fresh each run). For a clean demo, clear the DB (`backend/.local-data/festisync-db.json` in local mode) before re-seeding.

## Deployment note

Live AWS (SAM) and Vercel/Amplify deployment are **BLOCKED** in this environment: no AWS credentials (`~/.aws` absent, `aws sts get-caller-identity` fails) and no Vercel token (`vercel whoami` = logged out). The backend was verified in `FESTISYNC_MODE=local` against `http://localhost:4000`. See `docs/VERIFICATION.md` for the item → status table and the manual steps required to complete live deployment.
