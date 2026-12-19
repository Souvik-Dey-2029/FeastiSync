# FestiSync Frontend Visual Research & Design Decisions

## 1. Awwwards — Editorial Typography & Asymmetric Hero Composition
- **Reference:** Awwwards Site of the Day / Typography Honors (editorial layouts, typographic heroes, asymmetric grids).
- **What was studied:** Oversized fluid typography (`clamp(...)`), asymmetric left-aligned/offset hero compositions, clean top-level navigation with strong brand placement at the far left, and deliberate negative space.
- **Useful technique:** Using display typography as the primary visual anchor rather than a centered SaaS card, paired with subtle compositional overlays over full-bleed photography.
- **Where used in FestiSync:** Public homepage (`/`) header and hero section (`FROM INVITATION TO ARRIVAL.`), and editorial capability sections.
- **Why it improves the product:** Replaces the generic centered SaaS hero with an art-directed winter editorial identity while keeping the approved `winter-alpine-hero-16x9.png` background intact.
- **Performance & Accessibility:** Pure CSS fluid `clamp()` typography, high-contrast scrims for WCAG AA readability, zero WebGL overhead.

## 2. React Bits — Interactive Workflow & Motion Primitives
- **Reference:** `reactbits.dev` (`SplitText`, `AnimatedContent`, `Stepper`, `SpotlightCard`).
- **What was studied:** Staggered word/line reveals, viewport-triggered content entrances, connected multi-step workflow rails, and subtle cursor-reactive surface highlights.
- **Useful technique:** Customizing lightweight, dependency-free React + Motion equivalents of `SplitText` (word/line reveal) and `Stepper` (connected 6-step interactive workflow rail) without importing heavy third-party wrappers.
- **Where used in FestiSync:**
  - Hero headline staggered reveal (`SplitText` pattern).
  - "One invitation. A complete plan." 6-step interactive workflow (`Stepper` + scroll-linked progress rail).
  - Subtle surface hover highlights on dashboard action panels.
- **Why it improves the product:** Replaces the generic 6-card "How FestiSync Works" grid with an interactive, connected product journey.
- **Performance & Accessibility:** Respects `useReducedMotion()`, uses GPU-composited `transform` and `opacity` only.

## 3. Motion for React — Scroll Storytelling & State Transitions
- **Reference:** `motion.dev/docs/react` (`AnimatePresence`, `whileInView`, `useScroll`, `useTransform`, `useReducedMotion`).
- **What was studied:** Hardware-accelerated scroll progress tracking, viewport-triggered reveals with `viewport={{ once: true }}`, and accessible motion fallbacks.
- **Useful technique:** `useScroll` + `useTransform` for subtle hero depth and workflow progress rail; `AnimatePresence` for smooth step transitions and invitation open/closed state; `useReducedMotion` for instant fallback.
- **Where used in FestiSync:** Homepage scroll progress, workflow step transitions, invitation reveal, and `SnowflakeLoader`.
- **Why it improves the product:** Creates coherent visual rhythm while scrolling without scroll-jacking or blocking readability.
