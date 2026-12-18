<div align="center">
  <img src="frontend/public/assets/festisync-2d/snowflake-crystal-a.svg" alt="FestiSync Crystal" width="64" height="64" />
  <h1>FestiSync</h1>
  <p><strong>Intelligent Invitation-to-Attendance Optimization Platform</strong></p>
  <p>From Invitation to Preparation to Destination — every ceremony, gift, preparation task, and journey organized in one connected experience.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-0B1F33?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-18-173B57?style=flat-square&logo=react&logoColor=69C9DF" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-0B1F33?style=flat-square&logo=typescript&logoColor=69C9DF" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-173B57?style=flat-square&logo=tailwindcss&logoColor=69C9DF" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Motion-12-0B1F33?style=flat-square" alt="Motion for React" />
  </p>
</div>

---

## <img src="frontend/public/assets/festisync-2d/ice-sparkles.svg" width="22" height="22" align="absmiddle" /> Overview

**FestiSync** is a full-stack monorepo (`shared`, `backend`, `frontend`) designed to turn unstructured event invitations (images, PDFs, text, or voice) into a structured, conflict-free attendance plan—complete with multi-ceremony extraction, event-specific gift assistance, preparation checklists, route-aware scheduling, and smart departure reminders.

---

## <img src="frontend/public/assets/festisync-2d/invitation-open.svg" width="22" height="22" align="absmiddle" /> Core Workflow

| Stage | Module | What It Does |
| :--- | :--- | :--- |
| <img src="frontend/public/assets/festisync-2d/invitation-closed.svg" width="18" height="18" align="absmiddle" /> **01 · Capture** | `/events/new` | Upload invitation images, PDFs, forwarded text, or voice notes. |
| <img src="frontend/public/assets/festisync-2d/invitation-open.svg" width="18" height="18" align="absmiddle" /> **02 · Extract** | `/events/[id]` | AI parses ceremony names, dates, times, and venues into editable drafts. |
| <img src="frontend/public/assets/festisync-2d/event-calendar.svg" width="18" height="18" align="absmiddle" /> **03 · Confirm** | `/calendar` | Sync confirmed ceremonies to your unified celebration calendar. |
| <img src="frontend/public/assets/festisync-2d/gift-box.svg" width="18" height="18" align="absmiddle" /> **04 · Prepare** | `/assistant`, `/gifts` | Shortlist event-specific gifts within budget and track preparation tasks. |
| <img src="frontend/public/assets/festisync-2d/attendance-route.svg" width="18" height="18" align="absmiddle" /> **05 · Plan Travel** | `/planner` | Optimize overlapping ceremonies around travel time, buffers, and priorities. |
| <img src="frontend/public/assets/festisync-2d/reminder-bell.svg" width="18" height="18" align="absmiddle" /> **06 · Arrive** | `/notifications` | Receive timely preparation and departure reminders. |

---

## <img src="frontend/public/assets/festisync-2d/preparation-checklist.svg" width="22" height="22" align="absmiddle" /> Architecture & Repository Structure

```text
FestiSync/
├── shared/          # Shared TypeScript domain types & Zod schemas
├── backend/         # Express/Lambda-ready API router, optimizer, reminder service, local & AWS adapters
├── frontend/        # Next.js 15 App Router (Desktop & dedicated Mobile UI, Arctic Light & Winter Night themes)
├── infrastructure/  # AWS SAM template & IAM policies
├── tests/           # Vitest unit tests & Playwright E2E tests
└── docs/            # Visual research, QA reports, and team handover documentation
```

### Frontend Highlights
- **Cinematic Multi-Section Homepage (`/`)**: Sticky alpine backdrop (`winter-alpine-hero-16x9.png`), crystalline 2D snowfall (`Snowfall2D`), and scroll-driven chapter transitions (`CinematicPageReveal`, `ScrollChapterPanel`, automated `WorkflowStepper`, and `ProductPreview`).
- **Dedicated Mobile Experience**: Purpose-built `MobileLandingPage` (`md:hidden`) and mobile app shell (`MobileAppShell`) with bottom navigation and touch-friendly agenda views.
- **Arctic Light & Winter Night Themes**: Persistent `ThemeToggle` (`festisync-theme` in `localStorage`) with layered snow/cyan surfaces in Light mode and subtle twinkling stars in Winter Night mode.

---

## <img src="frontend/public/assets/festisync-2d/event-calendar.svg" width="22" height="22" align="absmiddle" /> Getting Started

### Prerequisites
- Node.js `>= 18`
- npm `>= 9`

### Install & Run Locally

```bash
# Install workspace dependencies
npm install

# Run backend (port 4000) and frontend (port 3000)
npm run dev
```

Or run them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

### Quality & Verification Commands

```bash
npm run typecheck   # TypeScript check across shared, backend, and frontend
npm run test        # Vitest unit test suite
npm run lint        # ESLint across workspaces
npm run build       # Production build for all workspaces
npm run test:e2e    # Playwright end-to-end tests
```

---

## <img src="frontend/public/assets/festisync-2d/snowflake-crystal-b.svg" width="22" height="22" align="absmiddle" /> Documentation

- [Team Handover](docs/TEAM_HANDOVER.md)
- [Frontend Handover](docs/FRONTEND_HANDOVER.md)
- [Frontend QA Report](docs/FRONTEND_QA_REPORT.md)
- [Frontend Visual Research](docs/FRONTEND_VISUAL_RESEARCH.md)
- [Hozon Reference Analysis](docs/HOZON_REFERENCE_ANALYSIS.md)
