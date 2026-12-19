# FestiSync — Demo Script (2–3 minute video shot list)

Demo account: `demo@festisync.app` / `DemoFestiSync2027!` (see `docs/DEMO.md`).

The demo follows the seven-stage journey: **Capture → Extract → Confirm → Organize → Prepare → Optimize → Arrive**. Each shot lists the exact click path and the expected on-screen result.

---

## Shot 1 — Sign in (≈10s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 1.1 | Open the live frontend URL. | Landing page (`/`) with the seven-stage workflow overview and Arctic Light theme. |
| 1.2 | Click **Sign in** → `/login`. | Login form with email + password fields. |
| 1.3 | Enter `demo@festisync.app` / `DemoFestiSync2027!`, click **Sign in**. | Redirect to `/dashboard`; session token stored; dashboard shows upcoming events, tasks, and alerts. |

---

## Shot 2 — Invitation Capture (Stage 01: Capture) (≈20s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 2.1 | From the dashboard, click **+ New event** → `/events/new`. | Invitation capture page: tabs for Image, PDF, Text, Voice, Manual. |
| 2.2 | Choose the **Text** tab and paste a multi-ceremony invitation (e.g. Haldi + Sangeet + Wedding + Reception with dates, times, venues). | Text area populated; **Extract** button enabled. |
| 2.3 | Click **Extract**. | A loading state, then the AI extraction draft appears (Stage 02). |

---

## Shot 3 — AI Extraction (Stage 02: Extract) (≈20s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 3.1 | Review the extraction draft. | Multiple ceremony candidates listed: Haldi Ceremony, Sangeet Night, Wedding Ceremony, Wedding Reception — each with date/time, venue address, confidence, and flagged uncertain/missing fields. |
| 3.2 | Correct any field (e.g. fix a venue or time) inline. | Edited values reflected in the candidate card. |
| 3.3 | Click **Confirm all** → `/events/[id]`. | Events persisted; redirected to event details showing ceremonies, gifts, tasks, reminders. |

---

## Shot 4 — Calendar (Stage 04: Organize) (≈20s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 4.1 | Click **Calendar** → `/calendar`. | FullCalendar day/week/month view showing all four ceremonies across the two days with venue and priority badges. |
| 4.2 | Switch between day/week/month/list views. | View changes instantly; events render in each view. |
| 4.3 | Click one ceremony card. | Event detail slide-over opens showing title, date/time, venue, gifts, tasks, reminders. |

---

## Shot 5 — Gift Assistant (Stage 05: Prepare) (≈30s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 5.1 | From an event detail, click **Gift Assistant** → `/assistant/[eventId]`. | Conversation opens; assistant greets: "Hello! I'm your Gift Assistant for '[event]'." |
| 5.2 | Type: "I need a gift under $100 for the couple." | Assistant replies with tailored recommendations and estimated price ranges (e.g. Bluetooth speaker, song-lyrics frame). |
| 5.3 | Click **Shortlist** on a recommendation. | Gift added to `/gifts` with `purchaseStatus: SELECTED`, budget, and delivery deadline. |

---

## Shot 6 — Attendance Planner (Stage 06: Optimize) (≈30s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 6.1 | Click **Planner** → `/planner`. | Planner opens with the four seeded ceremonies and origin "San Francisco, CA". |
| 6.2 | Click **Optimize** (strategy MAX_ATTENDANCE, 15 min buffer). | Optimizer result: attends 2 of 4 events; two real conflicts flagged — "Sangeet Night could not fit with travel & 15m buffer" and "Wedding Reception could not fit with travel & 15m buffer." |
| 6.3 | Review included vs. skipped items with arrival/leave times and travel minutes. | Included events show arrivalAt/leaveAt; skipped events show the conflict reason. |

---

## Shot 7 — Reminders (Stage 07: Arrive) (≈20s)

| Step | Action | Expected on-screen result |
| :--- | :--- | :--- |
| 7.1 | Click **Reminders** → `/notifications`. | Reminder history list shows departure notifications (`Depart for Haldi Ceremony`, etc.), each `SCHEDULED`, scheduled 45 min before the event. |
| 7.2 | Click **Deliver** on one reminder. | Notification log updated to `DELIVERED` (Web Push / in-app) with timestamp. |
| 7.3 | Toggle theme (Arctic Light ↔ Winter Night) via settings. | App theme switches instantly; no layout change. |

---

## Expected end state

- `/dashboard`: upcoming Haldi, Sangeet, Wedding, Reception with tasks and alerts.
- `/gifts`: 8–9 shortlisted gifts across events with budgets and deadlines.
- `/planner`: conflict-aware plan (attend 2 / 4) with optimizer result visible.
- `/notifications`: scheduled departure reminders with delivery status.

## Notes for recording

- Record against the deployed frontend/backend (live URLs in README). If running locally, backend is `http://localhost:4000/api/v1`.
- Do not re-theme or restyle anything; the UI is frozen (zero UI changes).
- If an AWS-backed path (Bedrock, Location, EventBridge) is not live due to missing credentials, the local fallback still produces a coherent demo; mark those shots `UNVERIFIED` in `docs/VERIFICATION.md`.
