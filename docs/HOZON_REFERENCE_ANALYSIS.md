# Hozon Reference Analysis (`https://aestudio.studio/hozon`)

## 1. Inspected Viewports & Scope
- Inspected live at `https://aestudio.studio/hozon` across desktop (`1280×800`), mid-width (`878×730`), and mobile (`390×844`).
- HTTP 200, no blocking or loading errors.

## 2. Effective Design Principles Extracted for FestiSync
1. **Header & Navigation Discipline:**
   - Clean 3-zone header: Brand mark on the left, concise centered navigation links, and primary CTA + utility toggle on the right.
   - Mobile header wraps cleanly into two balanced rows without overlapping controls.
2. **Oversized Display Typography & Eyebrow Framing:**
   - High-contrast pairing of bold neo-grotesk display typography with tracked uppercase micro-labels (`01 / ...`, `02 / ...`) and intentional 2-line display breaks.
   - Large display wordmark/headline acts as the primary visual anchor rather than a generic centered card.
3. **Structured Section Rhythm:**
   - Full-width hairline dividers and left/right eyebrow pairs clearly separate sections (`Hero` → `01` → `02` → `03` → `Footer`).
   - Interactive 3-tab accordion (`01`–`03`) swaps product previews smoothly.
4. **Ambient Motion & Accessibility:**
   - Subtle ambient motion with an explicit pause/reduced-motion respect.
   - *Lesson learned from Hozon defect:* Avoid fixed bottom-right floating buttons colliding with footer links at `1280×800` and `390×844`; ensure FestiSync's mobile bottom nav and floating controls never overlap footer or content.
   - *Lesson learned from Hozon clipping:* Keep FestiSync's primary hero headline, supporting copy, and primary CTA comfortably above the fold on `1280×800` / `1440×900` desktop viewports.
