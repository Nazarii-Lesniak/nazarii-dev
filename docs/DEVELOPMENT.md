# Development & Maintenance Guide

Technical documentation and maintainer/agent playbook for the portfolio repository.

---

## Commands

Requires **Node.js 22+** and **pnpm**:

```bash
pnpm dev           # Start local Next.js development server
pnpm test          # Run Vitest + React Testing Library suite
pnpm lint          # Run Biome lint & static checks
pnpm format:check  # Verify Biome formatting
pnpm lint:fsd      # Validate Feature-Sliced Design boundaries with Steiger
pnpm typecheck     # Run TypeScript type checking (tsc --noEmit)
pnpm build         # Generate production SSG/App Router build
```

CI (`.github/workflows/ci.yml`) runs `biome check`, `typecheck`, `lint:fsd`, `test`, and `build` on every push and pull request. Pull requests follow `.github/pull_request_template.md`, and automated AI reviews are configured via `.coderabbit.yaml` — wait for both CI (`verify`) and CodeRabbit to finish and triage review comments before squash-merging into `main`.

---

## Architecture Overview

- **Framework:** Next.js 16 App Router (SSG), React 19, TypeScript (strict), Tailwind CSS v4 (`--radius: 0px`, `@custom-variant dark`).
- **Themes, Icons, Analytics & Manifest:** `src/app/[locale]/layout.tsx` initializes theme and light/dark favicons before hydration via `next/script` (`strategy="beforeInteractive"`), mounts `@vercel/analytics` + `@vercel/speed-insights`, and exposes `metadata.icons`, `openGraph`/`twitter` metadata, and `viewport.themeColor`; `src/app/[locale]/opengraph-image.tsx` statically generates localized `1200x630` PNG OpenGraph cards; `src/app/manifest.ts` serves `/manifest.webmanifest` backed by `public/icons/` (`favicon-light.*`, `favicon-dark.*`, `apple-touch-icon.png`, `icon-192x192.png`, `icon-512x512.png`, `icon-maskable-512x512.png`) and `public/favicon.ico`.
- **Security Headers:** `next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and `Strict-Transport-Security` across all routes.
- **Localization (`next-intl` v4 + `next/root-params`):** Routes under `src/app/[locale]/` (`en` default, `uk` secondary). `src/shared/i18n/request.ts` reads the active `[locale]` segment via `next/root-params` so pages remain statically prerendered without `setRequestLocale`. `src/proxy.ts` handles locale detection and routing.
- **Feature-Sliced Design (FSD):**
  - `src/app/` — Next.js routes, `opengraph-image.tsx`, `manifest.ts`, `template.tsx` (keyed bottom-to-top reveal), `globals.css`, `robots.ts`, `sitemap.ts`
  - `src/views/` — Page-level compositions (`HomeView`, `ProjectDetailView`)
  - `src/widgets/` — Independent page sections (`site-header`, `hero`, `projects-showcase`, `project-detail`, `tech-stack`, `contact-section`, `site-footer`)
  - `src/features/` — User interactions (`theme-switcher`, `locale-switcher`, `copy-email`, `particle-logo-switcher`)
  - `src/entities/` — Domain models, content loaders, and UI (`project`, `tech-stack`)
  - `src/shared/` — Cross-cutting config (`profile.ts`, `routing.ts`), i18n, utilities (`particles/`, `smoothScroll.ts`, `useActiveSection.ts`, `useCardTilt.ts`, `useSlidingIndicator.ts`), and UI primitives (`AmbientGlow`, `Badge`, `Button`, `Surface`)
- **Particle Canvas:** `src/shared/lib/particles/engine.ts` implements damped spring physics, pointer repulsion, radial click explosions, and dynamic `1x–10x` field resizing (`540–5400` particles) controlled by 4 live sliders (cursor radius `10%–100%`, speed `10%–100%` mapped to `0.4x–3.0x`, particles `1x–10x`, explosion `10%–100%`) with off-screen `rAF` suspension (`content-visibility: auto` + `IntersectionObserver` fallback).

---

## Agent & Maintainer Playbook

### 1. Add a New Project

1. **Add cover image (and optional gallery screenshots):**
   Place PNG/WebP/JPG assets under `public/projects/<slug>/`, e.g.:
   - `public/projects/<slug>/cover.png` (16:9 recommended, e.g. `1200x675`)
2. **Create project JSON file:**
   Create `src/content/projects/<slug>.json` matching `projectSchema` in `src/entities/project/model/schema.ts`:
   ```json
   {
     "slug": "my-new-project",
     "order": 6,
     "visible": true,
     "coldStartNote": false,
     "year": "2026",
     "stack": ["Next.js", "TypeScript", "PostgreSQL"],
     "links": {
       "demo": "https://example.com",
       "github": "https://github.com/Nazarii-Lesniak/my-new-project"
     },
     "coverImage": "/projects/my-new-project/cover.png",
     "gallery": [],
     "locales": {
       "uk": {
         "title": "Назва проєкту",
         "tagline": "Короткий опис в один рядок для картки",
         "description": "Повний інженерний опис для сторінки проєкту.",
         "highlights": ["Ключова архітектурна перевага"],
         "challenges": [
           {
             "problem": "Опис технічної проблеми",
             "solution": "Реалізоване інженерне рішення"
           }
         ]
       },
       "en": {
         "title": "Project Title",
         "tagline": "Concise one-line summary shown on the card",
         "description": "Full engineering overview displayed on the detail page.",
         "highlights": ["Key architectural highlight"],
         "challenges": [
           {
             "problem": "Technical constraint or challenge",
             "solution": "Implemented engineering solution"
           }
         ]
       }
     }
   }
   ```
3. **Field rules enforced by Zod & `getProjects.test.ts`:**
   - `slug`: unique kebab-case identifier across all `src/content/projects/*.json` files.
   - `order`: unique positive integer controlling display order (`1` = first) and Prev/Next pager sequence.
   - `visible`: `true` publishes the project everywhere (Home grid, `/[locale]/projects/[slug]` SSG + runtime, and `sitemap.xml`); `false` hides it completely.
   - `links.demo`: optional; omit if there is no live deployment.
   - `coverImage` & `gallery`: must start with `/projects/` and exist as non-empty files under `public/`.
   - Both `locales.uk` and `locales.en` must have non-empty strings and at least 1 item in `highlights` and `challenges`.
4. **Verify:** Run `pnpm test`, `pnpm typecheck`, `pnpm lint`, and `pnpm build` — new routes and sitemap entries generate automatically without editing any React component.

### 2. Reorder, Edit, or Hide an Existing Project

- **Reorder:** Swap or shift the integer `order` values in `src/content/projects/*.json` (must remain unique).
- **Hide temporarily:** Set `"visible": false` in the project JSON without deleting the file.

### 3. Replace the CV PDF or Update Contact Links

- **CV PDF:** Replace the file in `public/cv/` and update `cvFileName` / `cvPath` in `src/shared/config/profile.ts` if the filename changes.
- **Contact details:** Edit `PROFILE` in `src/shared/config/profile.ts` (`email`, `githubHandle`, `githubUrl`, `linkedinUrl`, `telegramUrl`, `siteUrl`). Set `NEXT_PUBLIC_SITE_URL` in deployment environment variables for canonical metadata and `sitemap.xml`.

### 4. Add a Technology Logo to the Hero Particle Canvas

1. Open `src/entities/tech-stack/model/canvasLogos.ts`.
2. Add the new ID to `CanvasLogoId` and append a `CanvasLogoSpec` (`id`, `label`, `shortLabel`, `viewBox`, `paths`) to `CANVAS_LOGOS`.
3. Update the expected ID list in `src/entities/tech-stack/model/canvasLogos.test.ts`.

### 5. Update Tech Stack Tiles & Bilingual UI Copy

- **Tech Stack:** Edit `STACK_CATEGORIES` in `src/entities/tech-stack/model/stack.ts` (`frontend`, `backend`, `tools`).
- **UI Copy:** Edit `messages/uk.json` and `messages/en.json`. Both files must keep identical nested leaf keys (`src/shared/i18n/messages.test.ts` enforces exact parity).
- **Default Locale:** Change `defaultLocale` in `src/shared/config/routing.ts` (and update `src/shared/i18n/messages.test.ts`).
