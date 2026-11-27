# Nazarii Lesniak — Software Engineer Portfolio

Bilingual (`uk` / `en`) software engineering portfolio built with Next.js App Router, React 19, TypeScript, Tailwind CSS v4, and Feature-Sliced Design (FSD).

## Stack & Commands

- **Framework & Styling:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 (`--radius: 0px`), `next-intl` v4, `lucide-react`
- **Validation & Tooling:** Zod, Vitest + React Testing Library, Biome, Steiger (FSD), pnpm

```bash
pnpm dev           # Start local development server
pnpm test          # Run Vitest test suite
pnpm lint          # Run Biome lint & checks
pnpm format:check  # Verify Biome formatting
pnpm typecheck     # Run TypeScript type checking
pnpm lint:fsd      # Validate Feature-Sliced Design boundaries with Steiger
pnpm build         # Create production static + app build
```

## Content & Maintenance Guide

### 1. Add, Edit, Reorder, or Hide a Project

Project entries live in `src/content/projects/*.json` and are validated at build/test time by the Zod schema in `src/entities/project/model/schema.ts`:

- **`visible`** (`boolean`): Set to `false` to hide a project everywhere (Home showcase, `/[locale]/projects/[slug]` static params + runtime route, and `sitemap.xml`).
- **`order`** (`number`, positive integer, unique): Controls ascending display order and Prev/Next project pager order.
- **`featured`** (`boolean`): Spans two columns on desktop (`md:col-span-2`) and renders the localized Featured badge on the card and detail page.
- **`coldStartNote`** (`boolean`, optional): Displays the free-tier cold-start note banner on the project detail page.
- **`locales.uk` / `locales.en`**: Both locales are required (`title`, `tagline`, `description`, `highlights[]`, `challenges[]`).

### 2. Replace Project Covers and CV PDF

- **Project covers / galleries:** Place assets under `public/projects/<slug>/` (e.g. `public/projects/chatter/cover.svg` or `.webp`/`.png`) and reference them in the project JSON via `/projects/<slug>/cover.svg` (and optional `gallery: [...]` paths).
- **CV PDF:** Replace `public/cv/nazarii-lesniak-cv.pdf` directly (or update `PROFILE.cvPath` in `src/shared/config/profile.ts`).

### 3. Update Contact Handles & Hero Intro Copy

- **Profile & links:** Edit `PROFILE` in `src/shared/config/profile.ts` (`email`, `githubHandle`, `githubUrl`, `linkedinUrl`, `telegramUrl`, `siteUrl`). Set `NEXT_PUBLIC_SITE_URL` in deployment environment variables for production canonical/sitemap URLs.
- **UI & Hero copy:** Edit `messages/uk.json` and `messages/en.json` (e.g. `hero.intro`, `hero.buildsItems`, `meta`). Keep leaf keys identical across both files (`messages.test.ts` enforces exact parity).

### 4. Add a 6th Logo to the Hero Particle Canvas

1. Open `src/entities/tech-stack/model/canvasLogos.ts`.
2. Add the new ID to `CanvasLogoId` and append a `CanvasLogoSpec` entry (`id`, `label`, `shortLabel`, `viewBox`, `paths`) to `CANVAS_LOGOS`.
3. Update the expected ID list assertion in `src/entities/tech-stack/model/canvasLogos.test.ts` (the Hero canvas and selector bar read `CANVAS_LOGOS` dynamically).

### 5. Change the Default Locale

Edit `defaultLocale` in `src/shared/i18n/routing.ts` (currently `'uk'`; supported locales are `'uk'` and `'en'`), and update `src/shared/i18n/messages.test.ts` if you change routing expectations.
