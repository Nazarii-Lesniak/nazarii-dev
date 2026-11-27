# Software Engineer Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a statically generated, bilingual (`uk`/`en`), accessible Software Engineer portfolio for Nazarii Lesniak featuring sharp architectural minimalism (Obsidian Dark + Platinum Light), a dynamic interactive 5-logo HTML5 Canvas particle Hero, and a modular Zod-validated JSON project system.

**Architecture:** Next.js 16 App Router (SSG via `generateStaticParams` + `next-intl` `setRequestLocale` and `src/proxy.ts`) structured with pragmatic Feature-Sliced Design (`app`, `views`, `widgets`, `features`, `entities`, `shared`) enforced by Steiger. Zero runtime database or backend API: projects live as validated JSON files under `src/content/projects/`, themes sync `<meta name="color-scheme">`, `.dark`, and `localStorage` with smooth View Transitions, and the Hero Canvas pauses automatically off-screen via `contentvisibilityautostatechange`.

**Tech Stack:** `pnpm`, Next.js 16, React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui primitives (`cva`, `clsx`, `tailwind-merge`), `next-intl`, `motion`, `zod`, `lucide-react`, Biome, Steiger, Vitest, GitHub Actions CI.

**Spec:** `docs/superpowers/specs/2026-11-27-portfolio-design.md`

## Global Constraints

- **Geometry:** Strictly `--radius: 0px` (`rounded-none`) everywhere; `1px` hairline structural borders only (sole exception: `2px` `border-block-end` pseudo-element on active tab for WCAG 1.4.1).
- **CSS Purity:** `src/app/globals.css` contains ONLY `@import`, `@custom-variant dark`, `@theme` / `:root` / `.dark` design tokens, viewport rules (`color-scheme: light dark`, `scrollbar-gutter: stable`), and `@keyframes` / view-transition animations. Zero custom typography or component utility classes (`.heading-*`, `.card-*`) in CSS.
- **Code Craft:** Readable, un-overengineered code; no bloated `className` chains (use short semantic Tailwind tokens + `cva` variants + small subcomponents); **no React component file over 150 lines** (target <= 120 lines).
- **Content Exclusions:** Zero personal photos; zero availability status badges; zero numeric section prefixes (`01 / ...`); `noteprompt` excluded; no contact form backend; no Playwright.
- **Switchers & Stability:** Direct inline segmented controls for Theme (`System / Light / Dark`) and Locale (`UA | EN`) — **no dropdowns**. `scrollbar-gutter: stable` on `html`; stable nav/control/ticker widths and min-heights so toggling `UA <-> EN` causes zero layout jump.
- **Localization:** `locales: ['uk', 'en']`, `defaultLocale: 'uk'`, `localeDetection: true` via Next.js 16 `src/proxy.ts`; call `hasLocale` + `setRequestLocale` in every layout and page.
- **Motion, Theme & A11y:** Smooth theme/view transitions via progressive `document.startViewTransition()` (~220ms cross-fade) + CSS color transition fallback; never animate `scrollbar-color`; never delete stored theme override when OS preference changes to match it; visible Pause/Play control (WCAG 2.2.2) for Hero animations; static SVG fallback under `prefers-reduced-motion: reduce`; semantic HTML5 landmarks and keyboard navigation throughout.

## Review Focus

1. **Malformed or duplicate project JSON / broken cover path:** Adding a new file to `src/content/projects/` with a duplicate `slug`, missing `uk`/`en` translation, invalid URL, or non-existent `coverImage` must fail loudly at build/test time rather than silently rendering broken cards → pinned in **Task 3**.
2. **Hidden (`visible: false`) or unknown project slug requested directly:** Visiting `/uk/projects/hidden-slug` or `/en/projects/does-not-exist` must return localized 404 (`notFound()`) and never leak into `generateStaticParams` or `/sitemap.xml` → pinned in **Task 3 & Task 7**.
3. **Translation drift or unsupported locale:** Missing keys or empty strings between `messages/uk.json` and `messages/en.json`, or hitting `/fr`, must be caught by automated parity tests and `hasLocale` guards → pinned in **Task 2**.
4. **Zero-size Canvas, high DPR (> 2), or rapid logo switching mid-morph:** Resizing the Hero Canvas to `0×0` (mobile/hidden layout), rendering on 3x screens, or rapidly clicking logo buttons must never emit `NaN`/`Infinity` particle coordinates or leak `rAF` loops → pinned in **Task 5**.
5. **Blocked `localStorage` or unsupported modern APIs (`startViewTransition`, `contentVisibility`):** Private browsing throwing on `localStorage`, or older browsers lacking View Transitions / `content-visibility`, must degrade cleanly without uncaught exceptions → pinned in **Task 4 & Task 5**.

---

## File Structure

| Path | Responsibility |
|---|---|
| `package.json`, `tsconfig.json`, `next.config.ts`, `biome.json`, `steiger.config.ts`, `vitest.config.ts` | Project config, strict TS, `next-intl` plugin, Biome, pragmatic FSD Steiger rules, Vitest |
| `src/proxy.ts` | Next.js 16 `next-intl` locale routing & browser language detection |
| `src/app/globals.css` | Tokens (`@theme`, Dark Obsidian & Light Platinum vars), `@custom-variant dark`, `scrollbar-gutter: stable`, animations ONLY |
| `src/app/[locale]/layout.tsx` | Fonts (`Inter`, `JetBrains Mono`), `<meta color-scheme>` + FOUC script, providers, semantic shell |
| `src/app/[locale]/page.tsx`, `projects/[slug]/page.tsx`, `not-found.tsx` | Thin App Router SSG wrappers (`generateStaticParams`, `setRequestLocale`, `generateMetadata`) |
| `src/app/sitemap.ts`, `src/app/robots.ts` | Multilingual sitemap (visible projects only) and robots rules |
| `src/views/home/ui/HomeView.tsx`, `src/views/project-detail/ui/ProjectDetailView.tsx` | Page compositions assembling widgets |
| `src/widgets/site-header/ui/SiteHeader.tsx`, `MobileNavDrawer.tsx` | Sticky flat header, stable nav links, inline switchers, mobile `0px` drawer |
| `src/widgets/hero/ui/HeroSection.tsx`, `BuildsTicker.tsx` | Hero layout, Pause/Play control, `BUILDS //` cross-fade ticker |
| `src/widgets/projects-showcase/ui/ProjectsShowcase.tsx` | Sorted modular project grid |
| `src/widgets/project-detail/ui/ProjectDetailBody.tsx`, `ProjectChallengeList.tsx`, `ProjectPager.tsx` | Universal detail page sections (each < 120 lines) |
| `src/widgets/tech-stack/ui/TechStackSection.tsx`, `StackTile.tsx` | Accessible single-row tabs + pure-CSS illuminated stack grid |
| `src/widgets/contact-section/ui/ContactSection.tsx` | Direct Ukrainian/international contact tiles (Telegram, LinkedIn, GitHub, Email, CV) |
| `src/widgets/site-footer/ui/SiteFooter.tsx`, `KyivClock.tsx` | Footer strip, live `Europe/Kyiv` time island, back-to-top |
| `src/features/theme-switcher/model/theme.ts`, `ui/ThemeSwitcher.tsx` | 3-state theme store, `<meta color-scheme>` sync, inline segmented switcher (no dropdown) |
| `src/features/locale-switcher/ui/LocaleSwitcher.tsx` | Inline `UA \| EN` segmented switcher preserving exact route (no dropdown) |
| `src/features/particle-logo-switcher/ui/ParticleLogoCanvas.tsx`, `LogoSelectorBar.tsx` | Off-screen-pausing HTML5 Canvas 2D logo morpher + static SVG reduced-motion fallback |
| `src/features/copy-email/model/copyText.ts`, `ui/CopyEmailButton.tsx` | Clipboard copy helper + inline button with accessible confirmation |
| `src/entities/project/model/schema.ts`, `api/getProjects.ts`, `ui/ProjectCard.tsx` | Zod schema, file loader/sorter/validator, unified modular card |
| `src/entities/tech-stack/model/stack.ts`, `canvasLogos.ts` | Categorized stack items + 5 extensible Canvas SVG logo paths |
| `src/shared/i18n/routing.ts`, `request.ts`, `navigation.ts` | `next-intl` config (`uk`/`en`, `localeDetection: true`) |
| `src/shared/config/profile.ts` | Centralized links, email, GitHub handle, CV path |
| `src/shared/lib/cn.ts`, `viewTransition.ts`, `particles/engine.ts` | Class merger, View Transitions wrapper, pure 2D particle physics engine |
| `src/shared/ui/Button.tsx`, `Badge.tsx`, `Surface.tsx` | `0px`-radius `1px`-bordered `cva` primitives |
| `src/content/projects/*.json`, `messages/{uk,en}.json`, `public/{projects,cv}/` | 5 verified project JSONs, localized copy, local visual previews & CV stub |

---

### Task 1: Project Scaffold, Design Tokens, Shared UI Primitives & FSD Gate

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `biome.json`, `steiger.config.ts`, `vitest.config.ts`, `.gitignore`
- Create: `src/app/globals.css`
- Create: `src/shared/lib/cn.ts`, `src/shared/config/profile.ts`
- Create: `src/shared/ui/Button.tsx`, `src/shared/ui/Badge.tsx`, `src/shared/ui/Surface.tsx`, `src/shared/ui/index.ts`
- Create: `public/cv/nazarii-lesniak-cv.pdf` (minimal valid PDF stub clearly marked for replacement)
- Test: `src/shared/lib/cn.test.ts`

**Interfaces:**
- Produces:
  - `cn(...inputs: ClassValue[]): string` from `@/shared/lib/cn`
  - `PROFILE` (`name`, `githubHandle`, `githubUrl`, `linkedinUrl`, `telegramUrl`, `email`, `cvPath`, `siteUrl`) from `@/shared/config/profile`
  - `Button` (`variant: 'primary' | 'outline' | 'ghost'`, `size: 'sm' | 'md' | 'icon'`), `Badge`, `Surface` from `@/shared/ui`
  - Semantic Tailwind v4 tokens in `globals.css`: `--color-canvas`, `--color-surface`, `--color-surface-hover`, `--color-hairline`, `--color-hairline-strong`, `--color-ink`, `--color-muted`, `--color-accent`, `--color-accent-hover`, `--color-accent-tint`

- [ ] **Step 1: Initialize git repo and install dependencies with `pnpm`**
  Initialize git (`git init`), create `package.json` with scripts (`dev`, `build`, `start`, `typecheck`, `lint`, `format:check`, `lint:fsd`, `test`), and install Next.js 16, React 19, React DOM 19, `next-intl`, `zod`, `motion`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, plus devDependencies (`typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `@biomejs/biome`, `steiger`, `@feature-sliced/steiger-plugin`, `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`).

- [ ] **Step 2: Configure TypeScript (`tsconfig.json`), Biome (`biome.json`), Steiger (`steiger.config.ts`), Vitest (`vitest.config.ts`), PostCSS (`postcss.config.mjs`), and `.gitignore`**
  - `tsconfig.json`: strict mode, `@/*` → `./src/*` path alias.
  - `steiger.config.ts`: pragmatic FSD config recognizing Next.js `app` + `views` (pages equivalent) and relaxing `fsd/insignificant-slice` so small focused slices stay clean without boilerplate.
  - `biome.json`: Next.js + React + TypeScript rules, formatting enabled, ignoring `.next`, `docs`, `node_modules`.

- [ ] **Step 3: Write failing test for `cn` and `globals.css` purity**
  Create `src/shared/lib/cn.test.ts`:
  ```ts
  import { readFileSync } from 'node:fs';
  import { resolve } from 'node:path';
  import { describe, expect, it } from 'vitest';
  import { cn } from './cn';

  describe('cn and globals.css constraints', () => {
    it('merges conflicting Tailwind classes cleanly', () => {
      expect(cn('px-2 border', 'px-4')).toBe('border px-4');
    });

    it('keeps globals.css free of custom typography/component utility classes and enforces 0px radius and scrollbar-gutter', () => {
      const css = readFileSync(resolve(process.cwd(), 'src/app/globals.css'), 'utf8');
      expect(css).toContain('scrollbar-gutter: stable');
      expect(css).toContain('color-scheme: light dark');
      expect(css).toContain('--radius: 0px');
      expect(css).not.toMatch(/^\.(heading|title|card|btn|text-body)/m);
    });
  });
  ```

- [ ] **Step 4: Run test to verify it fails**
  Run: `pnpm test src/shared/lib/cn.test.ts`
  Expected: FAIL (`cn` and `src/app/globals.css` do not exist yet).

- [ ] **Step 5: Implement `src/app/globals.css`, `src/shared/lib/cn.ts`, `src/shared/config/profile.ts`, `src/shared/ui/*`, and `public/cv/nazarii-lesniak-cv.pdf`**
  - `src/app/globals.css`: `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, `:root` Light Platinum tokens (`#F1F3F6`, `#FFFFFF`, `#D5DCE6`, `#0B0F19`, `#4E5A70`, `#1D4ED8`) and `.dark` Obsidian tokens (`#05070D`, `#0A0E1A`, `#1B2338`, `#F8FAFC`, `#8B95A8`, `#4F7CFF`), `<meta name="color-scheme">` `:has()` mapping, `@theme inline` semantic color/font/radius (`--radius: 0px`) tokens, `html { scrollbar-gutter: stable; }`, `::view-transition-old(root)` / `::view-transition-new(root)` 220ms cross-fade disabled under `@media (prefers-reduced-motion: reduce)`, architectural background grid custom property (NO `.heading-*` or `.card-*` classes, NO `scrollbar-color` animation).
  - `Button.tsx`, `Badge.tsx`, `Surface.tsx`: each < 60 lines using `cva`, strictly `rounded-none` and `border` (`1px`) with visible `focus-visible:outline-2 focus-visible:outline-accent`.
  - `profile.ts`: `githubHandle: 'Nazarii-Lesniak'`, `githubUrl: 'https://github.com/Nazarii-Lesniak'`, centralized placeholder `email`, `telegramUrl`, `linkedinUrl`, `cvPath: '/cv/nazarii-lesniak-cv.pdf'`.

- [ ] **Step 6: Verify tests, typecheck, Biome, and Steiger pass**
  Run: `pnpm test && pnpm typecheck && pnpm lint`
  Expected: PASS (0 errors).

- [ ] **Step 7: Commit**
  ```bash
  git add -A
  git commit -m "chore: scaffold Next.js 16 FSD project with design tokens and shared UI"
  ```

---

### Task 2: Bilingual i18n (`next-intl` + Next.js 16 `src/proxy.ts`) & Message Parity

**Files:**
- Create: `src/shared/i18n/routing.ts`, `src/shared/i18n/request.ts`, `src/shared/i18n/navigation.ts`, `src/shared/i18n/index.ts`
- Create: `src/proxy.ts`
- Create: `messages/uk.json`, `messages/en.json`
- Modify: `next.config.ts`
- Test: `src/shared/i18n/messages.test.ts`

**Interfaces:**
- Produces:
  - `routing` (`locales: readonly ['uk', 'en']`, `defaultLocale: 'uk'`, `localeDetection: true`) and `AppLocale = 'uk' | 'en'` from `@/shared/i18n`
  - `Link`, `useRouter`, `usePathname`, `redirect`, `getPathname` from `@/shared/i18n`
  - Next.js 16 proxy middleware in `src/proxy.ts`

- [ ] **Step 1: Write failing parity and routing test**
  Create `src/shared/i18n/messages.test.ts`:
  - Recursively extracts all leaf key paths from `messages/uk.json` and `messages/en.json` and asserts exact set equality and zero empty/whitespace-only leaf strings.
  - Asserts `routing.locales` equals `['uk', 'en']`, `routing.defaultLocale` equals `'uk'`, and `routing.localeDetection` equals `true`.
  - Asserts `hasLocale(routing.locales, 'uk')` and `hasLocale(routing.locales, 'en')` are `true`, while `hasLocale(routing.locales, 'fr')` is `false` *(Review Focus #3)*.

- [ ] **Step 2: Run test to verify it fails**
  Run: `pnpm test src/shared/i18n/messages.test.ts`
  Expected: FAIL (missing i18n config and message files).

- [ ] **Step 3: Implement `src/shared/i18n/*`, `src/proxy.ts`, `next.config.ts`, and `messages/{uk,en}.json`**
  - Wire `createNextIntlPlugin('./src/shared/i18n/request.ts')` in `next.config.ts`.
  - `src/proxy.ts`: `export default createMiddleware(routing)` with matcher `'/((?!api|trpc|_next|_vercel|.*\\..*).*)'`.
  - Populate complete `uk.json` and `en.json` namespaces: `meta`, `nav`, `hero` (name, `Software Engineer`, 4 `buildsItems`, universal placeholder intro, CTAs, pause/play labels), `projects` (section heading, buttons, `coldStartNote`, detail headings, pager), `stack` (tab labels), `contact`, `footer`, `theme`, `notFound`. Keep nav & button label lengths tightly balanced across `uk` and `en` to prevent layout shift.

- [ ] **Step 4: Run tests and checks**
  Run: `pnpm test src/shared/i18n/messages.test.ts && pnpm typecheck && pnpm lint`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add next.config.ts src/proxy.ts src/shared/i18n messages
  git commit -m "feat(i18n): configure next-intl proxy routing and bilingual uk/en messages"
  ```

---

### Task 3: Modular Project Entity, Zod Schema & 5 Verified Project JSONs

**Files:**
- Create: `src/entities/project/model/schema.ts`
- Create: `src/entities/project/api/getProjects.ts`
- Create: `src/entities/project/index.ts`
- Create: `src/content/projects/chatter.json`
- Create: `src/content/projects/advanced-react-phone-catalog.json`
- Create: `src/content/projects/nothing-phone-landing-page.json`
- Create: `src/content/projects/my-bike-landing-page.json`
- Create: `src/content/projects/game-2048.json`
- Create: `public/projects/<slug>/cover.svg` (5 crisp sharp-edged dark/cobalt architectural placeholder previews — easily replaced with real WebP screenshots later)
- Test: `src/entities/project/api/getProjects.test.ts`

**Interfaces:**
- Consumes: `AppLocale` from `@/shared/i18n`
- Produces:
  - `projectSchema`, `Project`, `ProjectLocaleContent` from `@/entities/project`
  - `parseProjectCollection(rawItems: unknown[]): Project[]` (validates via Zod, enforces unique `slug`, sorts ascending by `order`)
  - `getAllProjects(): Project[]`
  - `getVisibleProjects(): Project[]`
  - `getProjectBySlug(slug: string): Project | undefined` (returns `undefined` if missing or `visible === false`)
  - `getAdjacentProjects(slug: string): { prev: Project | null; next: Project | null }`

- [ ] **Step 1: Write failing tests covering schema, asset integrity, visibility, and failure modes**
  Create `src/entities/project/api/getProjects.test.ts`:
  - `loads and validates all 5 seeded project JSON files in ascending order with chatter first`
  - `verifies every seeded coverImage and gallery path exists under public/` *(Review Focus #1)*
  - `throws on malformed project JSON or duplicate slug in parseProjectCollection` *(Review Focus #1)*
  - `excludes visible: false projects from getVisibleProjects and returns undefined from getProjectBySlug for hidden or unknown slugs` *(Review Focus #2)*
  - `returns correct prev/next neighbors from getAdjacentProjects`

- [ ] **Step 2: Run test to verify it fails**
  Run: `pnpm test src/entities/project/api/getProjects.test.ts`
  Expected: FAIL (missing schema and loader).

- [ ] **Step 3: Implement Zod schema, loader, 5 verified project JSONs, and local cover previews**
  - Author all 5 JSON files using **only verified repo URLs, live demo URLs, tech stacks, highlights, and engineering challenges** documented in Section 6.3 of the Spec (zero invented claims; `chatter` has `order: 1`, `featured: true`, `coldStartNote: true`; `noteprompt` omitted).
  - Create crisp local SVG covers in `public/projects/<slug>/cover.svg` so every project renders cleanly out of the box with zero external hotlinks.

- [ ] **Step 4: Run tests and checks**
  Run: `pnpm test src/entities/project/api/getProjects.test.ts && pnpm typecheck && pnpm lint`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/entities/project src/content/projects public/projects
  git commit -m "feat(projects): add Zod-validated modular JSON project entity and 5 verified repos"
  ```

---

### Task 4: Zero-FOUC Theme System, Inline Switchers (No Dropdowns) & App Shell

**Files:**
- Create: `src/shared/lib/viewTransition.ts`
- Create: `src/features/theme-switcher/model/theme.ts`, `ui/ThemeSwitcher.tsx`, `index.ts`
- Create: `src/features/locale-switcher/ui/LocaleSwitcher.tsx`, `index.ts`
- Create: `src/widgets/site-header/ui/SiteHeader.tsx`, `MobileNavDrawer.tsx`, `index.ts`
- Create: `src/widgets/site-footer/ui/SiteFooter.tsx`, `KyivClock.tsx`, `index.ts`
- Create: `src/app/[locale]/layout.tsx`
- Test: `src/features/theme-switcher/model/theme.test.ts`

**Interfaces:**
- Consumes: `routing`, `AppLocale`, `Link`, `usePathname`, `useRouter` from `@/shared/i18n`; `PROFILE` from `@/shared/config/profile`; `Button` from `@/shared/ui`
- Produces:
  - `runWithViewTransition(update: () => void, options?: { onFinish?: () => void }): void` from `@/shared/lib/viewTransition`
  - `ThemePreference = 'system' | 'light' | 'dark'`, `THEME_STORAGE_KEY`, `readStoredTheme()`, `applyThemeToDocument(pref, systemIsDark)`, `buildThemeInitScript()` from `@/features/theme-switcher`
  - `ThemeSwitcher`, `LocaleSwitcher`, `SiteHeader`, `SiteFooter`

- [ ] **Step 1: Write failing tests for theme model and view transition fallback**
  Create `src/features/theme-switcher/model/theme.test.ts`:
  - `readStoredTheme returns 'system' when storage is empty, invalid, or throws SecurityError` *(Review Focus #5)*
  - `applyThemeToDocument sets meta[name="color-scheme"] to 'light dark' for system, 'light' for light, 'dark' for dark, and toggles .dark class accurately`
  - `explicit 'dark' preference is never deleted when OS prefers-color-scheme changes to match dark`
  - `runWithViewTransition calls update immediately when document.startViewTransition is unavailable or prefers-reduced-motion matches` *(Review Focus #5)*

- [ ] **Step 2: Run test to verify it fails**
  Run: `pnpm test src/features/theme-switcher/model/theme.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `viewTransition.ts`, `ThemeSwitcher`, `LocaleSwitcher`, `SiteHeader` + `MobileNavDrawer`, `SiteFooter` + `KyivClock`, and `src/app/[locale]/layout.tsx`**
  - **`ThemeSwitcher` (< 90 lines):** Direct 3-button inline segmented control (`Monitor` = System, `Sun` = Light, `Moon` = Dark; `role="group"`, `aria-pressed`, **no dropdown**), wraps changes in `runWithViewTransition`, listens to `storage` event for cross-tab sync and `matchMedia('(prefers-color-scheme: dark)')` `change` event (updating `.dark` ONLY when preference is `'system'`).
  - **`LocaleSwitcher` (< 65 lines):** Direct inline `UA | EN` segmented buttons (**no dropdown**), fixed width per button (`w-10`), calls `router.replace(pathname, { locale })` inside `runWithViewTransition` preserving current page cleanly.
  - **`SiteHeader` (< 110 lines) & `MobileNavDrawer` (< 95 lines):** Sticky `1px` bottom border, skip-to-content `<a href="#main-content">`, stable nav link min-widths (`min-w-[...] text-center`) so `UA <-> EN` produces zero header reflow, flat `0px` mobile drawer with `Escape` close & focus return.
  - **`SiteFooter` (< 75 lines) & `KyivClock` (< 45 lines):** `Europe/Kyiv` time rendered cleanly post-mount (`tabular-nums`, reserved width to avoid CLS) + smooth Back-to-Top button.
  - **`src/app/[locale]/layout.tsx` (< 90 lines):** `generateStaticParams()`, `hasLocale` + `notFound()`, `setRequestLocale(locale)`, `Inter` + `JetBrains_Mono` (`cyrillic` subset), `<meta name="color-scheme" content="light dark">` followed immediately by the tiny inline FOUC-prevention `<script>` from `buildThemeInitScript()`, `suppressHydrationWarning` on `<html>`, `NextIntlClientProvider`, `<SiteHeader />`, `<main id="main-content">`, `<SiteFooter />`.

- [ ] **Step 4: Run tests and checks**
  Run: `pnpm test src/features/theme-switcher/model/theme.test.ts && pnpm typecheck && pnpm lint`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/shared/lib/viewTransition.ts src/features/theme-switcher src/features/locale-switcher src/widgets/site-header src/widgets/site-footer src/app/[locale]/layout.tsx
  git commit -m "feat(shell): add zero-FOUC theme system, inline switchers, header, and footer"
  ```

---

### Task 5: Dynamic 5-Logo Particle Canvas Engine & Hero Widget

**Files:**
- Create: `src/entities/tech-stack/model/canvasLogos.ts`
- Create: `src/shared/lib/particles/engine.ts`
- Create: `src/features/particle-logo-switcher/ui/ParticleLogoCanvas.tsx`, `LogoSelectorBar.tsx`, `index.ts`
- Create: `src/widgets/hero/ui/BuildsTicker.tsx`, `HeroSection.tsx`, `index.ts`
- Test: `src/shared/lib/particles/engine.test.ts`

**Interfaces:**
- Consumes: `Button` from `@/shared/ui`; `PROFILE` from `@/shared/config/profile`
- Produces:
  - `CanvasLogoId = 'typescript' | 'react' | 'nextjs' | 'nodejs' | 'tailwind'`, `CANVAS_LOGOS` (array of 5 `{ id, label, shortLabel, viewBox, paths }`) from `@/entities/tech-stack/model/canvasLogos`
  - `Particle`, `Point2D`, `PointerState`, `createParticleField(targets, count)`, `reassignParticleTargets(particles, nextTargets)`, `stepParticles(particles, pointer, dt)`, `clampDevicePixelRatio(dpr)` from `@/shared/lib/particles/engine`
  - `ParticleLogoCanvas` (`{ activeId, onCycle, isPaused }`), `HeroSection`

- [ ] **Step 1: Write failing tests for particle physics engine and edge cases**
  Create `src/shared/lib/particles/engine.test.ts`:
  - `clampDevicePixelRatio caps values > 2 to 2 and non-positive values to 1` *(Review Focus #4)*
  - `createParticleField handles empty target arrays without NaN/Infinity` *(Review Focus #4)*
  - `reassignParticleTargets preserves particle count and produces finite targets across rapid switches` *(Review Focus #4)*
  - `stepParticles repels particles inside pointer radius and converges them back toward targets when pointer leaves`
  - `CANVAS_LOGOS contains exactly the 5 approved logos (typescript, react, nextjs, nodejs, tailwind)`

- [ ] **Step 2: Run test to verify it fails**
  Run: `pnpm test src/shared/lib/particles/engine.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `canvasLogos.ts`, `particles/engine.ts`, `ParticleLogoCanvas.tsx`, `LogoSelectorBar.tsx`, `BuildsTicker.tsx`, and `HeroSection.tsx`**
  - `canvasLogos.ts`: crisp minimal vector paths for `TypeScript`, `React`, `Next.js`, `Node.js`, `Tailwind CSS` (extensible array — adding a 6th logo later is 1 object entry).
  - `ParticleLogoCanvas.tsx` (< 140 lines): rasterizes active logo SVG onto an offscreen canvas (`width > 0 && height > 0` guard) to sample target points, morphs live particles on `activeId` change, clicks cycle logo, adapts particle colors to current theme via CSS variables, applies `content-visibility: auto; contain-intrinsic-size: auto 400px;` + direct `contentvisibilityautostatechange` listener with `IntersectionObserver` fallback *(Review Focus #5)*, pauses `rAF` when off-screen or `isPaused`, and renders clean static SVG when `prefers-reduced-motion: reduce`.
  - `LogoSelectorBar.tsx` (< 70 lines): sharp `0px` segmented selector bar (`TS | React | Next | Node | Tailwind`).
  - `BuildsTicker.tsx` (< 75 lines): static `BUILDS //` monospace prefix + `motion` `AnimatePresence mode="wait"` (`opacity` + `translateY` only, 2.6s interval), fixed min-height/width preventing `UA <-> EN` jump, respects `isPaused` and reduced motion.
  - `HeroSection.tsx` (< 120 lines): owns `isPaused` + `activeLogoId`, renders H1 name, `Software Engineer` role, `BuildsTicker`, universal 2-sentence intro, Projects + CV PDF + GitHub/LinkedIn/Telegram actions, visible Pause/Play button (WCAG 2.2.2, without `aria-pressed` when label toggles Pause/Play), and right-column `ParticleLogoCanvas` + `LogoSelectorBar`. Zero photo, zero availability badge.

- [ ] **Step 4: Run tests and checks**
  Run: `pnpm test src/shared/lib/particles/engine.test.ts && pnpm typecheck && pnpm lint`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/entities/tech-stack/model/canvasLogos.ts src/shared/lib/particles src/features/particle-logo-switcher src/widgets/hero
  git commit -m "feat(hero): add 5-logo interactive particle canvas engine and Hero widget"
  ```

---

### Task 6: Modular Projects Showcase, Tech Stack Tabs, Contact & Home Page

**Files:**
- Create: `src/entities/project/ui/ProjectCard.tsx` (export from `src/entities/project/index.ts`)
- Create: `src/widgets/projects-showcase/ui/ProjectsShowcase.tsx`, `index.ts`
- Create: `src/entities/tech-stack/model/stack.ts`, `index.ts`
- Create: `src/widgets/tech-stack/ui/StackTile.tsx`, `TechStackSection.tsx`, `index.ts`
- Create: `src/features/copy-email/model/copyText.ts`, `ui/CopyEmailButton.tsx`, `index.ts`
- Create: `src/widgets/contact-section/ui/ContactSection.tsx`, `index.ts`
- Create: `src/views/home/ui/HomeView.tsx`, `index.ts`
- Create: `src/app/[locale]/page.tsx`
- Test: `src/entities/tech-stack/model/stack.test.ts`

**Interfaces:**
- Consumes: `getVisibleProjects`, `Project` from `@/entities/project`; `HeroSection` from `@/widgets/hero`; `Button`, `Badge`, `Surface` from `@/shared/ui`; `Link`, `AppLocale` from `@/shared/i18n`; `PROFILE` from `@/shared/config/profile`
- Produces:
  - `ProjectCard({ project, locale })` from `@/entities/project`
  - `STACK_CATEGORIES`, `TechStackCategoryId = 'frontend' | 'backend' | 'tools'` from `@/entities/tech-stack`
  - `HomeView({ locale, projects })` from `@/views/home`
  - Static Home route `src/app/[locale]/page.tsx`

- [ ] **Step 1: Write failing test for tech stack data integrity and clipboard helper**
  Create `src/entities/tech-stack/model/stack.test.ts`:
  - Verifies `STACK_CATEGORIES` has `'frontend'`, `'backend'`, `'tools'`, each with non-empty unique `id`s and monochrome `monogram` strings (max 4 chars) matching Nazarii's discrete stack list.
  - Verifies `copyTextToClipboard` returns `true` via `navigator.clipboard.writeText` and returns `false` cleanly without throwing when clipboard API is unavailable/rejected.

- [ ] **Step 2: Run test to verify it fails**
  Run: `pnpm test src/entities/tech-stack/model/stack.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `ProjectCard`, `ProjectsShowcase`, `stack.ts`, `StackTile`, `TechStackSection`, `CopyEmailButton`, `ContactSection`, `HomeView`, and `src/app/[locale]/page.tsx`**
  - `ProjectCard.tsx` (< 105 lines): unified `0px`-radius `1px`-bordered card with crisp preview image (`next/image` with explicit dimensions), title, tagline, stack badges, Details link (`/projects/[slug]`), Live Demo, and GitHub links. Featured cards span wider cleanly via grid column class.
  - `TechStackSection.tsx` (< 120 lines) & `StackTile.tsx` (< 55 lines): single-row horizontal `role="tablist"` with keyboard ArrowLeft/ArrowRight/Home/End roving focus, active tab indicated by `aria-selected="true"` + `2px` `border-block-end` pseudo-element underline (WCAG 1.4.1), initial panel rendered in HTML, pure-CSS per-tile cobalt/sapphire border/badge glow + tactile `hover:-translate-y-0.5 active:translate-y-px` (`motion-reduce:transform-none`).
  - `ContactSection.tsx` (< 85 lines) & `CopyEmailButton.tsx` (< 65 lines): Email with 1-click copy + `aria-live="polite"` feedback, Telegram, LinkedIn, GitHub, CV PDF download (zero backend form).
  - `src/app/[locale]/page.tsx` (< 45 lines): `setRequestLocale(locale)`, `generateMetadata`, reads `getVisibleProjects()`, renders `<HomeView locale={locale} projects={projects} />`.

- [ ] **Step 4: Run tests and checks**
  Run: `pnpm test && pnpm typecheck && pnpm lint`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/entities/project src/entities/tech-stack src/features/copy-email src/widgets/projects-showcase src/widgets/tech-stack src/widgets/contact-section src/views/home src/app/[locale]/page.tsx
  git commit -m "feat(home): add modular project cards, accessible stack tabs, contact, and home page"
  ```

---

### Task 7: Universal Project Detail Page, Localized 404, SEO Sitemap, CI & Full Verification

**Files:**
- Create: `src/widgets/project-detail/ui/ProjectDetailBody.tsx`, `ProjectChallengeList.tsx`, `ProjectPager.tsx`, `index.ts`
- Create: `src/views/project-detail/ui/ProjectDetailView.tsx`, `index.ts`
- Create: `src/app/[locale]/projects/[slug]/page.tsx`
- Create: `src/app/[locale]/not-found.tsx`
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`
- Create: `.github/workflows/ci.yml`
- Create: `README.md`
- Test: `src/app/sitemap.test.ts`

**Interfaces:**
- Consumes: `getVisibleProjects`, `getProjectBySlug`, `getAdjacentProjects`, `Project` from `@/entities/project`; `routing`, `AppLocale`, `Link` from `@/shared/i18n`; `PROFILE` from `@/shared/config/profile`; `Button`, `Badge`, `Surface` from `@/shared/ui`
- Produces:
  - Static routes `/[locale]/projects/[slug]` for all `locales × visibleProjects`
  - Multilingual `sitemap()` and `robots()` metadata routes
  - Automated CI workflow `.github/workflows/ci.yml`

- [ ] **Step 1: Write failing test for multilingual sitemap and hidden-project exclusion**
  Create `src/app/sitemap.test.ts`:
  - Asserts `sitemap()` includes `/uk`, `/en`, and `/uk/projects/<slug>` + `/en/projects/<slug>` for every visible project.
  - Asserts `sitemap()` contains zero entries for any hidden (`visible: false`) project or `noteprompt` *(Review Focus #2)*.

- [ ] **Step 2: Run test to verify it fails**
  Run: `pnpm test src/app/sitemap.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement Project Detail widgets/view/route, `not-found.tsx`, `sitemap.ts`, `robots.ts`, `.github/workflows/ci.yml`, and `README.md`**
  - `ProjectDetailBody.tsx` (< 120 lines), `ProjectChallengeList.tsx` (< 60 lines), `ProjectPager.tsx` (< 65 lines): Back-to-projects link, focusable `<h1 tabIndex={-1}>`, year, tagline, Live Demo & GitHub buttons, subtle `coldStartNote` callout when `project.coldStartNote === true`, cover/gallery preview, full description, highlights list, structured Problem → Solution challenge cards, and Prev/Next project navigation.
  - `src/app/[locale]/projects/[slug]/page.tsx` (< 65 lines): `generateStaticParams()` over `routing.locales × getVisibleProjects()`, `hasLocale` + `setRequestLocale`, `getProjectBySlug(slug)` → `notFound()` if missing/hidden *(Review Focus #2)*, localized `generateMetadata` with OpenGraph.
  - `.github/workflows/ci.yml`: runs `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm lint:fsd`, `pnpm test`, `pnpm build`.
  - `README.md`: concise guide documenting how to add/edit/reorder projects in `src/content/projects/*.json`, replace preview images in `public/projects/<slug>/` and CV in `public/cv/`, update contacts in `src/shared/config/profile.ts`, add logos to `canvasLogos.ts`, and change `defaultLocale`.

- [ ] **Step 4: Run complete verification suite (including < 150-line component check)**
  Run:
  ```powershell
  pnpm lint; pnpm format:check; pnpm typecheck; pnpm lint:fsd; pnpm test; pnpm build
  ```
  And verify no `.tsx` file under `src/` exceeds 150 lines:
  ```powershell
  Get-ChildItem -Recurse src -Filter *.tsx | ForEach-Object { $c = (Get-Content $_.FullName).Count; if ($c -gt 150) { Write-Error "$($_.FullName): $c lines (>150)" } }
  ```
  Expected: All 6 pipeline checks PASS and zero `.tsx` files exceed 150 lines.

- [ ] **Step 5: Commit**
  ```bash
  git add -A
  git commit -m "feat(detail): add universal project detail page, sitemap, CI pipeline, and docs"
  ```
