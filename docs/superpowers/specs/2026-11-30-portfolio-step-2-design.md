# Software Engineer Portfolio — Step 2 Design Specification

**Date:** 2026-11-30  
**Owner:** Nazarii Lesniak  
**Status:** Implemented & Verified

---

## 1. Scope & Goals

Step 2 refines the portfolio UX, replaces placeholder media/contacts with real assets, introduces interactive physics controls for the Hero particle canvas, adds tailored motion/hover micro-interactions and header scrollspy, and cleans up tooling warnings and repository documentation.

---

## 2. Key Design Decisions

### 2.1 Header & Navigation (`widgets/site-header`, `shared/lib/smoothScroll`, `shared/lib/useActiveSection`)
- Slightly scaled header (`h-16`) and controls (`h-9` switcher segments) for balanced hierarchy.
- Wordmark changes from `[NL] Nazarii Lesniak` to `NL.dev` (and `NL.dev` in `MobileNavDrawer`) with a `.logo-neon-ignite` warm-up flicker (`coming-soon`) settling into a steady luminous glow (static steady glow under `prefers-reduced-motion: reduce`).
- `CV` button is removed from both desktop header and mobile drawer.
- Header navigation links (`Projects`, `Stack`, `Contact`) and Hero `View Projects` / `Socials` CTAs trigger smooth section scrolling (`scrollToSection`) respecting `prefers-reduced-motion: reduce`, falling back cleanly to normal Next.js navigation when invoked from `/projects/[slug]`.
- Desktop header links adopt the `hover-links` sliding translucent highlight and `2px` bottom accent bar (`useSlidingIndicator`), automatically tracking the active section (`useActiveSection` + `aria-current="location"`, with `tabIndex={-1}` on target `<section>` landmarks) and staying active on `Projects` across `/projects/[slug]` routes.

### 2.2 Hero Section (`widgets/hero`)
- **Full-Viewport Framing:** `min-h-[calc(100dvh-4rem)]` centers Hero content so the `Projects` section does not peek into the initial viewport.
- **Action Row:**
  1. `View Projects` (`primary`, `ArrowDown` icon, `.hover-trace`, smooth scroll to `#projects`)
  2. `Socials` / `Соцмережі` (`primary`, `ArrowDown` icon, `.hover-trace`, smooth scroll to `#contact`)
  3. `Preview CV` / `Переглянути CV` (`outline`, `.hover-trace`, `target="_blank"`) + adjacent icon-only download button (`download="CV_Nazarii_Lesniak_Software_Engineer_Lviv.pdf"`, `.hover-trace`).
- **Capability Ticker (`BuildsTicker`):** Character-by-character typing effect with blinking cursor `|` (respects `isPaused` and freezes on the complete first item under `prefers-reduced-motion: reduce`).
- **Motion Pause:** Visible `Pause Motion` button is removed from the UI while `isPaused` state wiring remains intact.

### 2.3 Particle Canvas & Controls (`features/particle-logo-switcher`, `shared/lib/particles`)
- Removed bottom logo pill selector (`LogoSelectorBar`).
- Added subtle left/right (`‹` / `›`) arrow buttons flanking the logo inside the canvas to cycle technologies bidirectionally.
- Clicking anywhere on the canvas triggers a radial particle explosion from the exact click coordinates (`explodeParticles`), adjustable via slider.
- Added a compact 2×2 hairline grid of 4 accessible native `<input type="range">` controls:
  1. **Cursor Radius:** `10%–100%`, default `75%` (`88px` repulsion radius at `75%`).
  2. **Speed:** `10%–100%`, default `31%` (linearly mapped to `0.4x–3.0x` physics speed, with `31%` matching `1.0x` baseline).
  3. **Particles:** `1x–10x` (`step 0.5`), default `1x` (`540` up to `5400` particles via `resizeParticleField` without resetting positions).
  4. **Explosion:** `10%–100%`, default `50%`.

### 2.4 Projects (`entities/project`, `widgets/projects-showcase`, `widgets/project-detail`)
- Removed `featured` schema field, `md:col-span-2` grid span, and `Featured` badge across cards, detail pages, JSON files, and localization bundles.
- Replaced SVG cover placeholders with real screenshots (`public/projects/<slug>/cover.png`), with `chatter` ordered first (`order: 1`).
- `ProjectCard` uses static cover framing (no image zoom on hover) paired with the shared `useCardTilt` 3D tilt + diagonal light-sheen sweep (`hover-tech`) and `.hover-trace` on card action buttons.

### 2.5 Tech Stack (`widgets/tech-stack`)
- Category tabs (`Frontend`, `Backend`, `Tools`) adopt the `hover-links` sliding highlight + `2px` bottom accent bar while maintaining roving keyboard focus and `aria-selected` Forced Colors Mode support.
- Tab panel changes trigger a smooth bottom-to-top reveal (`animate-page-reveal`) on the technology grid.
- `StackTile` uses shared `useCardTilt` pointer-driven 3D tilt and the `hover-tech` diagonal light-sheen sweep, disabled on touch and `prefers-reduced-motion: reduce`.

### 2.6 Contacts & Footer (`widgets/contact-section`, `features/copy-email`, `widgets/site-footer`)
- Updated email to `nazarii.lesniak@gmail.com` and CV asset to `public/cv/CV_Nazarii_Lesniak_Software_Engineer_Lviv.pdf`.
- Section heading and subtitle align left consistently with `Projects` and `Tech Stack`, while the 3+2 contact tiles remain centered underneath.
- Removed `Send email` action and visible `Copied` / `Скопійовано` badge (retaining `sr-only` live region for screen readers).
- `CopyEmailButton` renders as a contact tile matching social cards: clicking copies email, switches icon to double checkmarks (`CheckCheck`), plays the `click-me` green particle burst, and smoothly turns the entire tile green for `2000ms`.
- Row 1 has 3 tiles (`Telegram`, `LinkedIn`, `GitHub`); Row 2 has 2 equal-height tiles (`CV` on the left with preview link + icon-only download action in the bottom-right corner, `Email` copy tile on the right).
- Removed `KyivClock` and inline footer back-to-top button; added a fixed bottom-right `ScrollToTopButton` that smoothly appears after scrolling past the start of `#projects` without overlapping footer/content layout flow.

### 2.7 Page Reveal & Ambient Background (`app/[locale]/template.tsx`, `shared/ui/AmbientGlow`)
- `LocaleTemplate` (`src/app/[locale]/template.tsx`) keys content on `${locale}:${pathname}` with `.animate-page-reveal` to animate content smoothly bottom-to-top (`opacity` + `translateY`) on initial load/refresh, locale switch, project navigation, and return home, guarded by `@media (prefers-reduced-motion: no-preference)`.
- `AmbientGlow` (`src/shared/ui/AmbientGlow.tsx`) renders a fixed full-viewport dual-layer radial glow behind the grid (`--palette-hero-glow` and `--palette-ambient-secondary`) that slowly drifts and morphs continuously regardless of scroll, tuned for visibility in both Dark and Light themes.

### 2.8 Tooling, Comments, and Documentation
- Migrated deprecated `setRequestLocale` to Next.js 16 `next/root-params` in `src/shared/i18n/request.ts` with `routing` isolated in `src/shared/config/routing.ts` so SSG static output stays intact.
- Added `.vscode/settings.json` ignoring Tailwind v4 `@custom-variant` / `@theme` CSS lint warnings.
- Removed redundant comments that restated obvious names/JSX; retained only *why* comments.
- Moved command and maintenance guides to `docs/DEVELOPMENT.md`; rewrote `README.md` as a concise personal engineering portfolio overview aligned with the CV without duplication.
