# FestiSync — Asset Inventory

This document records the approved 2D visual assets retained in `frontend/public/` and the legacy 3D assets removed during final cleanup.

## Retained Approved Assets

### Background
| Asset | Path | Purpose | Used By | Approved Design |
| :--- | :--- | :--- | :--- | :--- |
| `winter-alpine-hero-16x9.png` | `frontend/public/assets/backgrounds/winter-alpine-hero-16x9.png` | Hero alpine winter-night background | Landing page (`app/page.tsx`) | Yes |

### 2D Asset Kit (`frontend/public/assets/festisync-2d/`)
All 13 illustrations are retained in both `.svg` and `.png` formats:
| Asset Name | Paths | Purpose | Approved Design |
| :--- | :--- | :--- | :--- |
| `invitation-open` | `.../invitation-open.{svg,png}` | Open invitation illustration | Yes |
| `invitation-closed` | `.../invitation-closed.{svg,png}` | Closed invitation illustration | Yes |
| `gift-box` | `.../gift-box.{svg,png}` | Gift Assistant & gift cards | Yes |
| `event-calendar` | `.../event-calendar.{svg,png}` | Calendar & event scheduling | Yes |
| `attendance-route` | `.../attendance-route.{svg,png}` | Attendance planner & navigation | Yes |
| `preparation-checklist` | `.../preparation-checklist.{svg,png}` | Preparation checklists | Yes |
| `reminder-bell` | `.../reminder-bell.{svg,png}` | Notifications & reminders | Yes |
| `snowflake-crystal-a` | `.../snowflake-crystal-a.{svg,png}` | Snowfall & loader crystal A | Yes |
| `snowflake-crystal-b` | `.../snowflake-crystal-b.{svg,png}` | Snowfall & loader crystal B | Yes |
| `snowflake-crystal-c` | `.../snowflake-crystal-c.{svg,png}` | Snowfall & loader crystal C | Yes |
| `winter-pine-tree` | `.../winter-pine-tree.{svg,png}` | Winter scene accent | Yes |
| `winter-cabin` | `.../winter-cabin.{svg,png}` | Winter scene accent | Yes |
| `ice-sparkles` | `.../ice-sparkles.{svg,png}` | Sparkle accent | Yes |

### Root Public Assets
- `frontend/public/favicon.svg`
- `frontend/public/manifest.json`
- `frontend/public/og-image.svg`

## Removed Legacy 3D Assets
The following obsolete 3D assets and unused packages were removed:
- **Models (`frontend/public/assets/models/*.glb`)**: `alpine-cabin.glb`, `alpine-pine-tree.glb`, `event-calendar.glb`, `gift-box.glb`, `invitation-envelope-closed.glb`, `invitation-envelope.glb`, `map-pin-route.glb`, `notification-bell.glb`, `snowflake-crystal.glb`, `winter-hero-environment.glb` (10 files).
- **Materials (`frontend/public/assets/materials/`)**: `frost-glass.webp`, `ice-blue.webp`, `snow-grain.webp`.
- **Photoreal Renders (`frontend/public/assets/renders/`)**: `photoreal/gift-box-premium.png`, `photoreal/invitation-envelope-premium.png`.
- **NPM Packages**: `@react-three/drei`, `@react-three/fiber`, `three`, `@types/three`.
