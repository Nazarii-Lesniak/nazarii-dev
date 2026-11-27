# Software Engineer Portfolio — Design Specification

**Date:** 2026-11-27  
**Owner:** Nazarii Lesniak  
**Status:** Approved (incorporating owner's final engineering & UX constraints)

---

## 1. Intent & The Why

Nazarii Lesniak is a Software Engineer (strong TypeScript / React / Next.js frontend core with practical Node.js / Express / PostgreSQL full-stack capabilities) who started studying in October 2025 and has been job-hunting since July 2026 with zero commercial experience so far.

On the Ukrainian IT market (Djinni, DOU) and globally, generic "Frontend Developer" portfolios filled with tutorial clones get auto-filtered within 60–90 seconds. This portfolio exists to break through that filter honestly:

1. **Positioning:** Present Nazarii cleanly as a **Software Engineer** (covering end-to-end web development in the subtitle without narrow "frontend-only" or hype-driven "AI Engineer" labels).
2. **Proof without fake claims:** Instead of fabricated business metrics, prove engineering maturity through three concrete, verifiable signals:
   - live deployed applications and clean GitHub repositories,
   - structured problem → architectural solution write-ups inside each project page,
   - the engineering craft of the portfolio website itself (speed, strict typing, bilingual i18n, accessibility, zero layout shift, clean FSD architecture, CI).
3. **Primary Audience:** Ukrainian recruiters, engineers, and potential clients/users, while remaining fully natural for international English-speaking teams.
4. **Effortless Long-Term Maintenance:** Adding, reordering, hiding, or editing any future project must take minutes via modular structured files in the repository — zero database, zero auth, zero custom per-project page coding.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Communicate immediately on the first screen who Nazarii is, what he builds, what stack he works with, and how to inspect his work or contact him.
- Provide a **bilingual (`uk` + `en`)** experience with proper locale routing (`next-intl`), defaulting to `uk` (easily changed in one config line) and preserving the exact current route when switching languages.
- Deliver a **strict architectural/engineering minimalist aesthetic** with tasteful interactive micro-effects, **no personal photo**, **sharp `0px` corners**, and **hairline `1px` borders**.
- Support **System (default) / Light (Platinum) / Dark (Obsidian-Navy)** themes smoothly with zero FOUC and zero scrollbar-induced layout shift.
- Make the Hero visually distinctive without a photo via a **dynamic interactive HTML5 Canvas 2D particle figure** that forms Nazarii's tech logos (`TypeScript`, `React`, `Next.js`, `Node.js`, `Tailwind CSS`), reacts to cursor movement, and smoothly morphs between logos on user selection.
- Power all projects from a **unified modular file-based system** (`src/content/projects/*.json` validated by Zod): one unified card component + one universal `/[locale]/projects/[slug]` detail page.
- Maintain a clean, pragmatic **Feature-Sliced Design (FSD)** architecture enforced by Steiger, without over-engineering.

### Non-Goals
- No database, backend API, CMS server, or authentication/admin panel.
- No contact form submission backend (direct channels: Telegram, LinkedIn, GitHub, 1-click copy Email, CV PDF).
- No blog or MDX article engine in v1.
- No Playwright / E2E test suite in v1 (quality verified via Vitest, Biome, TypeScript, Steiger, and `next build`).
- No inclusion of unfinished repositories (`noteprompt` is excluded).

### Anti-Goals (Failure Modes Even If Code Runs)
- **Rounded or chunky UI:** Any `border-radius > 0` or thick (`2px+`) card/container borders breaks the visual identity.
- **Layout shift on scrollbar or hydration:** Scrollbars appearing/disappearing causing horizontal page jump, or theme FOUC flashing white on dark-mode devices.
- **Unresponsive or battery-draining Canvas:** Running `requestAnimationFrame` continuously when Hero is scrolled off-screen, or blocking interaction on low-power / reduced-motion devices.
- **Hardcoded per-project pages:** Requiring code changes to components/routes just to add or reorder a project.
- **Overblown marketing copy or availability badges:** No fake commercial claims and explicitly **no "Open to work / Available" status badge**.
- **Section numbering:** Explicitly **no `01 /`, `02 /` section prefixes** in v1.

---

## 3. Hard Constraints

| Category | Constraint |
|---|---|
| **Geometry** | Strictly sharp right angles globally (`--radius: 0px`); `1px` hairline structural borders only (only exception: `2px` active tab underline indicator via pseudo-element for WCAG 1.4.1 clarity). |
| **CSS Purity** | `src/app/globals.css` contains **only** `@import`, `@custom-variant dark`, design tokens (`@theme`, `:root` / `.dark` custom properties), base viewport rules (`color-scheme`, `scrollbar-gutter: stable`), and `@keyframes` / view-transition animations. **Zero** custom typography or component utility classes (`.heading-*`, `.card-*`) in CSS; styling stays in concise semantic Tailwind utilities / `cva` variants in TSX. |
| **Code Craft** | Keep code clean, readable, and un-overengineered. Avoid bloated `className` strings (use semantic tokens + `cva` variants + small subcomponents). **No React component file over 150 lines** (target ≤ 120 lines). Strict semantic HTML5 landmarks and full WCAG accessibility. |
| **Photo & Status** | Zero personal photographs anywhere on the site; zero availability status badges. |
| **Section Headers** | No numeric section prefixes (`01 / ...`). |
| **Themes & Switchers** | 3-state model: `system` (default), `light` (platinum palette), `dark` (obsidian-navy palette). **No dropdowns** on either Theme Switcher or Locale Switcher — direct inline segmented controls only. Smooth theme transitions via progressive `document.startViewTransition()` (~220ms cross-fade) + CSS color transition fallback (`prefers-reduced-motion: reduce` disables transition). `<meta name="color-scheme" content="light dark">` + `:root { color-scheme: light dark; }` synced with user override and `localStorage` + `storage` cross-tab sync; never auto-delete an explicit override when OS preference changes to match it; never animate `scrollbar-color`. |
| **Layout Stability** | `scrollbar-gutter: stable` on `html` so scrollbar appearance/disappearance never shifts layout horizontally. Header nav, controls, Hero ticker, and tabs reserve stable widths/min-heights so **switching `UA ↔ EN` never causes layout jump or reflow**. |
| **Localization** | `uk` and `en` via `next-intl` with Next.js 16 `src/proxy.ts` and automatic user browser language detection (`localeDetection: true`, fallback `uk`, easily changeable in `routing.ts`), static rendering (`generateStaticParams` + `hasLocale` + `setRequestLocale` in every layout and page), smooth bidirectional switching preserving current route. |
| **Motion & A11y** | Progressive `document.startViewTransition()` for theme/locale/view switches (disabled under `prefers-reduced-motion: reduce`), programmatic focus routing after view transitions (`tabindex="-1"` heading), compositor-only motion (`opacity`/`transform`), WCAG 2.2.2 visible Pause/Play control for continuous Hero animations (Canvas + `BUILDS //` ticker), static SVG fallback for Canvas when `prefers-reduced-motion: reduce`. |
| **Canvas Performance** | Container uses `content-visibility: auto` + `contain-intrinsic-size` with direct `contentvisibilityautostatechange` listener (plus `IntersectionObserver` fallback) to pause the `rAF` loop whenever Hero is off-screen. |
| **Stack & Quality** | `pnpm`, Next.js 16 (App Router, SSG), React 19, TypeScript strict, Tailwind CSS v4, shadcn/ui, `motion`, Zod, Biome, Steiger (pragmatic FSD), Vitest, GitHub Actions CI, Vercel deployment. |

---

## 4. Approaches Considered & Selected

### Approach A: Next.js 16 App Router (SSG) + `next-intl` + Typed JSON Files with Zod *(Selected)*
- **How it works:** Static site generation for all locales (`/uk`, `/en`) and all visible project pages (`/uk/projects/[slug]`, `/en/projects/[slug]`). Zero runtime DB. Modular JSON project files validated at build time with Zod. Custom HTML5 Canvas 2D particle engine for dynamic tech logos. Pragmatic FSD layout validated by Steiger.
- **Trade-offs:** Slightly more client JS than a zero-JS static generator, mitigated by React Server Components and lazy/off-screen-paused Canvas so Lighthouse stays in the 95–100 range.
- **Why selected:** 100% aligned with Nazarii's target hiring stack (making the portfolio repository itself a strong full-modern Next.js/TS/FSD work sample), first-class `next-intl` support, instant static hosting on Vercel, and trivial future extensibility.

### Approach B: Astro + React Islands + Content Collections *(Rejected)*
- **How it works:** Zero-JS static HTML by default with isolated React islands for Hero Canvas, theme/locale switches, and stack tabs.
- **Trade-offs:** Best baseline bundle size, but Astro is not Nazarii's primary job-market stack in Ukraine, lacks `next-intl`, and makes cross-component transitions less cohesive.

### Approach C: Approach A + Git-based CMS (`Keystatic`) *(Deferred)*
- **How it works:** Adds a visual Git-backed editor UI on top of the same repo JSON files (still no DB).
- **Trade-offs:** Adds OAuth config and extra dependency complexity right now; can be layered cleanly onto Approach A later without rewriting anything if Nazarii ever wants browser editing.

---

## 5. Visual Design System

### Palette Tokens (Tailwind CSS v4 `@theme` + CSS Custom Properties)

#### Dark Theme — Obsidian Architectural *(derived from `look-like-style-site.mp4`)*
- **Canvas Background:** `#05070D` (deep obsidian) with subtle architectural grid (`rgba(255, 255, 255, 0.045)`) and ambient radial midnight-navy glow in Hero (`#0B1E4A` → transparent).
- **Elevated Surface / Card:** `#0A0E1A` (hover: `#0E1526`).
- **Hairline Border (`1px`):** `#1B2338` (hover/active: `#2D457A` / accent tint).
- **Primary Ink:** `#F8FAFC`.
- **Secondary / Muted Ink:** `#8B95A8`.
- **Primary Accent:** `#4F7CFF` (electric cobalt blue; hover/bright: `#6B93FF`; subtle tint fill: `rgba(79, 124, 255, 0.10)`).

#### Light Theme — Premium Brushed Platinum
- **Canvas Background:** `#F1F3F6` (cool platinum) with ultra-subtle architectural grid (`rgba(15, 23, 42, 0.045)`) and delicate cool silver-blue ambient sheen in Hero (`rgba(37, 99, 235, 0.06)` → transparent).
- **Elevated Surface / Card:** `#FFFFFF` (hover: `#F8FAFC`).
- **Hairline Border (`1px`):** `#D5DCE6` (hover/active: `#94A8C9` / accent tint).
- **Primary Ink:** `#0B0F19` (deep obsidian graphite).
- **Secondary / Muted Ink:** `#4E5A70` (brushed steel slate).
- **Primary Accent:** `#1D4ED8` (refined sapphire blue; hover: `#1E40AF`; subtle tint fill: `rgba(29, 78, 216, 0.08)`).

### Typography
- **Display & Body Sans:** `Inter` (loaded via `next/font/google`, subsets `["latin", "cyrillic"]`) — sharp, neutral, strong Ukrainian Cyrillic rendering.
- **Technical / Mono:** `JetBrains Mono` (`["latin", "cyrillic"]`) — used for the `BUILDS // ...` capability ticker, stack badges, metadata, and code/engineering callouts.

### Surfaces, Borders & Micro-Interactions
- Global `--radius: 0px`; every button, card, tab, badge, input, and drawer uses `rounded-none`.
- Structural separation uses `1px` borders (`border`) and generous negative space rather than heavy shadows or thick outlines.
- Hover transitions animate `opacity`, `transform`, and subtle border/background color shifts on the compositor without shifting layout geometry.

---

## 6. Information Architecture & Functional Specification

### Routes (All Statically Generated)
- `/` → handled by `src/proxy.ts` (`next-intl`), redirecting/resolving to `/uk` (default fallback) or `/en` based on cookie / `Accept-Language`.
- `/[locale]` — Main landing page (`Hero`, `Projects`, `Tech Stack`, `Contact & Footer`).
- `/[locale]/projects/[slug]` — Universal modular project detail page, generated for every `{ locale, slug }` where `project.visible === true`.
- `/[locale]/not-found.tsx` — Clean localized 404 page with navigation back to `/[locale]`.
- `/sitemap.xml` and `/robots.txt` via Next.js App Router metadata routes (`src/app/sitemap.ts`, `src/app/robots.ts`).

### 6.1 Site Header (`widgets/site-header`)
- Sticky single-row bar with `1px` bottom border and translucent backdrop.
- Left: Minimal wordmark (`Nazarii Lesniak` / `NL` monogram link to `/[locale]`).
- Center/Right (Desktop): Anchor links (`Projects`, `Stack`, `Contact`), `CV` direct PDF action, **`UA | EN` Locale Switcher**, **Theme Switcher (`System / Light / Dark`)**.
- Mobile: Compact bar keeping `UA | EN` + Theme Switcher accessible + crisp flat menu button opening a `0px`-radius slide-over `Sheet` drawer.
- **Locale Switcher (`features/locale-switcher`):** Direct inline `UA | EN` segmented toggle (**no dropdown**). Switches smoothly between `uk` and `en` on any route (home or `/projects/[slug]`), wrapping navigation in progressive `document.startViewTransition` when supported, preserving exact route and scroll without layout jump (fixed button widths + stable nav slots).
- **Theme Switcher (`features/theme-switcher`):** Direct inline 3-segment control (`System` / `Light` / `Dark`, icon buttons with accessible labels and `aria-pressed` — **no dropdown**); syncs `<meta name="color-scheme">`, root `.dark` class (for Tailwind v4 `@custom-variant dark`), and `localStorage` across tabs; wraps state change in progressive `document.startViewTransition` (~220ms smooth cross-fade) with graceful CSS fallback and reduced-motion safeguard.

### 6.2 Hero Section (`widgets/hero`)
Two-column asymmetric grid on desktop (single column stacked cleanly on mobile, with Canvas compactly integrated or gracefully scaled):
- **Left Column (Identity & Value):**
  - Full name (`Назарій Лесняк` / `Nazarii Lesniak`) — H1.
  - Role title: **`Software Engineer`** (no availability badge).
  - Rotating capability ticker (static monospace prefix `BUILDS //` followed by an accented rotating phrase): `FULL-STACK`, `WEB INTERFACES`, `REAL-TIME APPS`, `API & DATA` (localized in `messages/{uk,en}.json`). Transition mechanic *(builder-check call)*: compositor-only vertical fade/slide cross-fade (`opacity` + `translateY` via `motion` `AnimatePresence mode="wait"`, ~2.6s interval), cleanly pausable via the Hero Pause/Play control and frozen on the first capability under `prefers-reduced-motion: reduce`.
  - Universal honest 2-sentence introduction (initial placeholder copy from brainstorming stored in `messages/uk.json` & `messages/en.json` so Nazarii can refine copy anytime without touching components).
  - Primary actions: **View Projects** (scrolls smoothly to `#projects`), **CV (PDF)** (opens/downloads `public/cv/...`), plus crisp square `1px`-bordered icon links for **GitHub** (`https://github.com/Nazarii-Lesniak`), **LinkedIn**, **Telegram**.
- **Right Column — Dynamic Interactive Tech-Logo Particle Canvas (`features/particle-logo-switcher` + `shared/lib/particles`):**
  - Renders an interactive **HTML5 Canvas 2D** particle formation built by sampling clean vector paths of **5 selectable technologies**:
    1. `TypeScript`
    2. `React`
    3. `Next.js`
    4. `Node.js`
    5. `Tailwind CSS`
  - **Physics:** High-density particle cloud settling into the active logo silhouette; radial pointer repulsion smoothly pushes nearby particles outward into a clean circular clearing around the cursor, followed by damped spring return to their target coordinates once the cursor moves away.
  - **Dynamic Switching:** Below the canvas sits a minimal flat selector bar (`TS` · `React` · `Next` · `Node` · `Tailwind`) plus clicking the canvas cycles to the next logo. Switching **morphs the existing particles smoothly** to the target logo coordinates (re-assigning/interpolating targets without hard resets).
  - **Theme Adaptation:** Particle colors read current theme tokens (electric cobalt + ice-white highlights on Dark; deep sapphire + obsidian-platinum tones on Light).
  - **Accessibility & Performance:**
    - Visible, unobtrusive **Pause / Play** button (WCAG 2.2.2) pausing both particle animation and `BUILDS //` ticker rotation.
    - When `prefers-reduced-motion: reduce` is active, renders the selected logo cleanly as a crisp static SVG (selector still switches logos immediately).
    - Container sets `content-visibility: auto; contain-intrinsic-size: auto 420px;` and attaches a direct `contentvisibilityautostatechange` listener (with `IntersectionObserver` fallback) that stops `requestAnimationFrame` when off-screen and resumes on re-entry.
    - Respects `devicePixelRatio` (capped at `2`) and resizes cleanly via `ResizeObserver`.

### 6.3 Modular Projects System (`entities/project`, `widgets/projects-showcase`, `widgets/project-detail-view`)
- **Single Source of Truth:** One JSON file per project in `src/content/projects/<slug>.json`.
- **Zod Schema (`entities/project/model/schema.ts`):**
  ```ts
  {
    slug: string;                // URL-safe kebab-case, unique across files
    order: number;               // Ascending sort order (1 = top priority)
    visible: boolean;            // Toggle visibility without deleting file
    featured: boolean;           // Optional larger/highlighted card treatment in grid
    year: string;                // e.g. "2026"
    stack: string[];             // Tech badges shown on card & detail page
    links: {
      demo?: string;             // Valid URL if deployed
      github: string;            // Valid GitHub repository URL
    };
    coldStartNote?: boolean;     // Optional subtle notice for free-tier sleeping backends (e.g. Chatter)
    coverImage: string;          // Local path under /projects/<slug>/...
    gallery?: string[];          // Additional screenshots for detail page
    locales: {
      uk: {
        title: string;
        tagline: string;         // 1-line summary on card
        description: string;     // Full overview on detail page
        highlights: string[];    // Key features/engineering capabilities
        challenges: Array<{
          problem: string;
          solution: string;
        }>;
      };
      en: { /* identical shape */ };
    };
  }
  ```
- **Modular Rendering:**
  - **Showcase Grid (`#projects`):** Renders all `visible: true` projects sorted by `order` ascending. Uses one unified `ProjectCard` component (sharp `0px` frame, `1px` border, crisp preview image with subtle zoom on hover, title, tagline, stack pills, and direct links to **Details**, **Live Demo**, and **GitHub**). Featured items can optionally span wider on desktop while keeping the exact same modular component API.
  - **Universal Detail Page (`/[locale]/projects/[slug]`):** Renders any project from the JSON schema — Back link, title + year + tagline, primary action buttons (`Live Demo`, `GitHub Repo`, optional concise cold-start note if `coldStartNote: true`), cover/gallery media viewer, full description, stack list, **Key Highlights**, and structured **Engineering Challenges → Solutions** cards, plus Next/Previous project navigation.
- **Initial Seeded Projects — Verified Real Data (Editable/Reorderable Anytime in JSON):**
  All 5 seeded JSON files MUST use verified URLs and factual engineering details from Nazarii's live GitHub repositories (`https://github.com/Nazarii-Lesniak`) — zero invented claims:
  1. **`chatter`** (`order: 1`, `featured: true`, `coldStartNote: true`)
     - Repo: `https://github.com/Nazarii-Lesniak/chatter` · Live Demo: `https://chatter-app-io.vercel.app`
     - Stack: `Next.js 16`, `React 19`, `TypeScript`, `Tailwind CSS v4`, `Zustand`, `Node.js`, `Express 5`, `WebSockets`, `PostgreSQL`, `JWT`, `Vitest`, `Biome`
     - Verified highlights & challenges: Real-time bidirectional messaging & live presence; FSD frontend + Steiger CI lint + Layered/Repository backend; cross-site cookie blocking solved via Next.js same-origin `/api/*` rewrite proxy; Vercel WebSocket auth solved via short-lived 60s WS tickets (`POST /api/auth/ws-ticket`) + 64KB payload validation; free-tier spin-down resilience via exponential backoff + jitter, heartbeat, tab/network reconnect, and missed-message resync; rate limiting on auth + Vitest server tests against in-memory repositories.
  2. **`advanced-react-phone-catalog`** (`order: 2`, `featured: false`)
     - Repo: `https://github.com/Nazarii-Lesniak/advanced-react-phone-catalog` · Live Demo: `https://nazarii-lesniak.github.io/advanced-react-phone-catalog/`
     - Stack: `React`, `TypeScript`, `SCSS`, `Context API`, `React Router`
     - Verified highlights & challenges: Responsive e-commerce SPA with URL-synced filtering/sorting/pagination (`useCatalogParams`), debounced search (`useDebounce`), custom touch/slider hooks (`useSlider`, `useSwipe`), `React.lazy`/`Suspense` code splitting, Error Boundary, persistent light/dark theme, semantic a11y.
  3. **`nothing-phone-landing-page`** (`order: 3`, `featured: false`)
     - Repo: `https://github.com/Nazarii-Lesniak/nothing-phone-landing-page` · Live Demo: `https://nazarii-lesniak.github.io/nothing-phone-landing-page/`
     - Stack: `HTML5`, `SCSS`, `BEM`, `JavaScript`
     - Verified highlights & challenges: Minimalist product landing page implementing pixel-accurate Figma layout; 6 responsive WebP image variants with `@2x` Retina support; pure CSS/SCSS scroll reveal animations avoiding main-thread JS load; strict BEM architecture and accessible semantic HTML.
  4. **`my-bike-landing-page`** (`order: 4`, `featured: false`)
     - Repo: `https://github.com/Nazarii-Lesniak/my-bike-landing-page` · Live Demo: `https://nazarii-lesniak.github.io/my-bike-landing-page/`
     - Stack: `HTML5`, `SCSS`, `BEM`, `JavaScript`
     - Verified highlights & challenges: Responsive product showcase using `<picture>` WebP + `@2x` Retina optimization; `IntersectionObserver`-orchestrated reveal animations; zero-reload accessible client-side form validation; modular BEM SCSS.
  5. **`game-2048`** (`order: 5`, `featured: false`)
     - Repo: `https://github.com/Nazarii-Lesniak/game-2048` · Live Demo: `https://nazarii-lesniak.github.io/game-2048`
     - Stack: `JavaScript`, `OOP`, `SCSS`, `HTML5`, `BEM`
     - Verified highlights & challenges: Independent ES6+ OOP `Game` engine class handling tile movement, merging, and scoring; SCSS `@for` coordinate-grid animation math; persistent state via `localStorage`.
  *(Unfinished `noteprompt` is excluded.)*

### 6.4 Tech Stack Section (`entities/tech-stack`, `widgets/tech-stack`)
- Organized into 3 accessible category tabs with discrete, non-crowded items *(builder-check call: composite items split cleanly)*:
  1. **Frontend:** `JavaScript`, `TypeScript`, `React`, `Next.js`, `HTML5`, `CSS3`, `SCSS`, `Tailwind CSS`, `shadcn/ui`, `Redux / RTK`, `Zustand`, `React Hook Form`, `Zod`
  2. **Backend & Data:** `Node.js`, `Express.js`, `WebSockets`, `JWT`, `SQL`, `PostgreSQL`, `Drizzle ORM`
  3. **Tools & Workflow:** `Git & GitHub`, `Biome`, `ESLint`, `Prettier`, `Vitest`, `GitHub Actions`, `Vercel`, `AI Tooling` *(subtitle/tooltip: Gemini, Codex / Antigravity, Claude)*
- **Accessible Tabs Pattern:**
  - Single-row horizontal tablist (`role="tablist"`) with keyboard arrow navigation; no multi-row wrapping.
  - Active state styled strictly from `aria-selected="true"` with a sharp `2px` `border-block-end` pseudo-element underline (visible in Forced Colors Mode, WCAG 1.4.1).
  - Initial selected panel rendered directly in SSR/SSG HTML (no overlap pre-hydration).
- **Stack Tiles Grid & Hover Mechanics *(builder-check call — self-contained spec)*:**
  - Architectural `1px`-bordered sharp-cornered (`0px`) grid; each tile contains a small flat inner square badge (`36px × 36px`, `1px` border) holding a crisp monochrome short monogram/glyph (`TS`, `JS`, `React`, `Next`, `Node`, `PG`, `SQL`, `TW`, `AI`, etc.) above an uppercase monospace technology label — matching the clean architectural grid aesthetic without clashing multicolored logos.
  - Pure CSS per-tile hover/focus-visible effect (no heavy JS mouse-tracking container): border illuminates in primary accent (`#4F7CFF` Dark / `#1D4ED8` Light), inner badge gets a crisp cobalt/sapphire glow + accent tint, and the tile performs a subtle tactile micro-lift (`transform: translateY(-2px)` on hover, `translateY(1px)` on `:active`), keeping all motion strictly on the compositor (`transform`/`opacity`) and disabled under `prefers-reduced-motion: reduce`.

### 6.5 Contact & Footer (`widgets/contact-section`, `widgets/site-footer`)
- **Contact Block (`#contact`):** Concise call to action + direct channels:
  - **Email** with 1-click Copy button (`features/copy-email`) showing accessible toast/inline confirmation ("Copied" / "Скопійовано") + `mailto:` link.
  - Direct sharp-bordered action tiles for **Telegram**, **LinkedIn**, **GitHub**, and **Download CV (PDF)**.
- **Footer:** Compact single-row bottom strip separated by `1px` border — Ukraine location + live Kyiv time (`Europe/Kyiv`, formatted cleanly on client without hydration mismatch), copyright (`Nazarii Lesniak`), and smooth Back-to-Top button.

---

## 7. Pragmatic FSD Architecture & File Layout

To keep the repository cleanly structured and maintainable without unnecessary ceremony, we use **pragmatic Feature-Sliced Design** compatible with Next.js 16 App Router and checked by **Steiger**:

```text
src/
├── proxy.ts                              # Next.js 16 next-intl locale proxy
├── app/
│   ├── globals.css                       # Tailwind v4 @import, @custom-variant dark, @theme tokens, scrollbar-gutter: stable
│   ├── robots.ts                         # Robots metadata route
│   ├── sitemap.ts                        # Multilingual sitemap (uk/en + all visible projects)
│   └── [locale]/
│       ├── layout.tsx                    # Fonts, <meta color-scheme>, ThemeProvider, NextIntlClientProvider, Header/Footer
│       ├── page.tsx                      # Calls setRequestLocale, renders HomeView
│       ├── not-found.tsx                 # Localized 404 view
│       └── projects/
│           └── [slug]/page.tsx           # generateStaticParams + setRequestLocale + ProjectDetailView
├── views/                                # (FSD pages layer, renamed to avoid Next.js reserved `pages/`)
│   ├── home/
│   │   └── ui/HomeView.tsx
│   └── project-detail/
│       └── ui/ProjectDetailView.tsx
├── widgets/
│   ├── site-header/
│   ├── hero/
│   ├── projects-showcase/
│   ├── project-detail/
│   ├── tech-stack/
│   ├── contact-section/
│   └── site-footer/
├── features/
│   ├── theme-switcher/
│   ├── locale-switcher/
│   ├── copy-email/
│   └── particle-logo-switcher/
├── entities/
│   ├── project/
│   │   ├── model/schema.ts               # Zod schema & TypeScript types
│   │   ├── api/getProjects.ts            # Reads & validates src/content/projects/*.json
│   │   └── ui/ProjectCard.tsx            # Unified modular card
│   └── tech-stack/
│       ├── model/stack.ts                # Typed categorized stack data
│       └── model/canvasLogos.ts          # 5 SVG vector definitions for Hero Canvas (extensible)
├── shared/
│   ├── i18n/
│   │   ├── routing.ts                    # locales: ['uk', 'en'], defaultLocale: 'uk'
│   │   ├── request.ts                    # getRequestConfig
│   │   └── navigation.ts                 # createNavigation wrappers (Link, useRouter, usePathname)
│   ├── config/
│   │   └── profile.ts                    # Social URLs, email, CV paths, site metadata
│   ├── lib/
│   │   ├── cn.ts                         # clsx + tailwind-merge
│   │   ├── viewTransition.ts             # Progressive document.startViewTransition helper
│   │   └── particles/                    # Pure 2D particle sampling & spring-physics engine (unit-testable)
│   └── ui/                               # shadcn/ui primitives styled with rounded-none & 1px borders
└── content/
    └── projects/
        ├── chatter.json
        ├── advanced-react-phone-catalog.json
        ├── nothing-phone-landing-page.json
        ├── my-bike-landing-page.json
        └── game-2048.json
messages/
├── uk.json
└── en.json
public/
├── projects/<slug>/                      # Local optimized WebP/PNG project previews
└── cv/                                   # Local PDF resume file(s)
```

---

## 8. Quality Assurance, Testing & CI

- **Package Manager:** `pnpm`.
- **Lint & Format:** **Biome** (`pnpm lint`, `pnpm format:check`).
- **Type Safety:** `tsc --noEmit` with strict TypeScript config.
- **Architecture Enforcement:** **Steiger** (`pnpm lint:fsd`) configured for Next.js App Router + `views` layer, disabling overly strict "insignificant-slice" noise where helpful so FSD stays lightweight.
- **Automated Unit & Integrity Tests (Vitest — `pnpm test`):**
  1. **Project content integrity:** Every `src/content/projects/*.json` file parses cleanly through the Zod schema, has unique `slug` and unique/valid `order`, valid URLs, non-empty `uk` and `en` fields, and matching referenced image paths under `public/`.
  2. **Project loader & sorting:** `getVisibleProjects()` filters out `visible: false`, sorts ascending by `order`, and `getProjectBySlug()` returns `undefined` for hidden/missing slugs.
  3. **i18n message parity:** `messages/uk.json` and `messages/en.json` have identical nested key trees and zero empty strings.
  4. **Particle engine core:** Pure coordinate sampling, target reassignment/morphing, and pointer repulsion math produce bounded, finite coordinates without NaN/infinities.
- **CI Pipeline (`.github/workflows/ci.yml`):** Runs on push & PR: `pnpm biome check` → `pnpm typecheck` → `pnpm lint:fsd` → `pnpm test` → `pnpm build`.

---

## 9. Left to the Builder

The implementation plan and builder may reasonably settle these details without returning for approval:
- Exact spacing scale, responsive breakpoints, and font size ramp within the sharp minimalist aesthetic.
- Exact particle count, spring stiffness/damping, and cursor repulsion radius for smooth 60fps Canvas rendering.
- Placeholder project preview images / clean generated mock previews and placeholder PDF CV stub until Nazarii drops in final screenshots and his current PDF CV (documented clearly in `README.md` with exact file paths).
- Exact placeholder contact handles (Email, Telegram, LinkedIn URLs) centralized in `src/shared/config/profile.ts` for one-place editing if not yet provided.
- Exact Steiger rule overrides needed so `views/` is recognized cleanly alongside Next.js `app/`.
