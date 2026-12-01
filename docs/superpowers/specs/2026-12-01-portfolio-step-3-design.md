# Software Engineer Portfolio — Step 3 Design Specification

**Date:** 2026-12-01  
**Owner:** Nazarii Lesniak  
**Branch:** `feat/favicons-animations-ux-polish`  
**Status:** Implemented & Verified

---

## 1. Scope & Goals

Step 3 adds an adaptive Light/Dark icon kit across browsers and installable devices, eliminates the React 19 client `<script>` warning via `next/script`, introduces cohesive micro-animations for the mobile navigation menu and tech stack badges, refines cursor/selection behavior, and improves card/contact/project-detail ergonomics.

---

## 2. Key Design Decisions

### 2.1 Adaptive Favicon & Device Icon Kit (`public/icons/`, `src/app/manifest.ts`, `theme.ts`)
- Built custom vector SVGs (`favicon-dark.svg`, `favicon-light.svg`) with explicit `<path>` geometry for `NL dev` and rasterized multi-resolution PNGs (`16x16` through `512x512`), multi-size `.ico` bundles (`favicon-dark.ico`, `favicon-light.ico`, `public/favicon.ico`), `apple-touch-icon.png` (`180x180`), and `icon-maskable-512x512.png`.
- Configured `metadata.icons` (media-query-aware SVG + PNG links, shortcut `.ico`, Apple touch icon) and `viewport.themeColor` in `src/app/[locale]/layout.tsx`.
- Added `src/app/manifest.ts` serving `/manifest.webmanifest` with dark mobile/PWA icons.
- Extended `applyThemeToDocument` and `buildThemeInitScript` in `src/features/theme-switcher/model/theme.ts` with `syncThemeFavicons` so switching `System` / `Light` / `Dark` updates browser tab favicons immediately without removing Next-managed `<link>` tags.

### 2.2 Zero-Warning Theme Init Script (`src/app/[locale]/layout.tsx`)
- Replaced raw `<script dangerouslySetInnerHTML=...>` in `<head>` with `<Script id="theme-init" strategy="beforeInteractive">` from `next/script`, eliminating the React 19 client-component `<script>` warning while running theme/favicon initialization before hydration.

### 2.3 Animated Mobile Menu & Icon (`widgets/site-header`, `src/app/globals.css`)
- Added `AnimatedMenuIcon` (`≡ ↔ X` 3-bar CSS morph).
- Upgraded `MobileNavDrawer` and `useModalDialog` with `@starting-style` + `transition-behavior: allow-discrete` top-layer entry/exit transitions (plus `data-closing` + `getAnimations()` fallback for browsers without `overlay` exit support and synchronous close in reduced-motion / jsdom environments) and staggered link entrance/exit (`--item-index`, `--item-count`), keeping the right-edge drawer placement intact.

### 2.4 Tech Badges, Global Cursor & Selection (`shared/ui/Badge.tsx`, `src/app/globals.css`)
- Added `.badge-float` to `Badge` for subtle upward lift and theme-tuned glow shadow on hover (respecting `prefers-reduced-motion`).
- Set `cursor: default` globally on `body` (keeping `cursor: text` on text inputs/textareas/contenteditable) without disabling text selection (`user-select` remains enabled).
- Styled `::selection` with `--palette-accent` background and `--palette-on-accent` foreground for Light and Dark themes.

### 2.5 Card, Contact & Project Detail Layout Refinements
- **`ProjectCard`:** Made the upper region (cover, metadata, title, tagline, stack badges) clickable to open `/projects/[slug]` with `cursor-pointer` (ignoring active text selections), while keeping the bottom action bar starting at the hairline divider `cursor-default` with interactive links inside.
- **`ContactSection` & `CopyEmailButton`:** Unified all 5 contact tiles (`Telegram`, `LinkedIn`, `GitHub`, `CV`, `Email`) into a single left-aligned responsive grid (`grid-cols-1 sm:grid-cols-2 md:grid-cols-3`) of equal size, and moved the `Copy` / `CheckCheck` icon to the bottom-right corner of the Email tile to mirror the CV download action.
- **`ProjectDetailBody`:** Updated the hero header into a 2-column split (`lg:grid-cols-[1fr_1.05fr]`) placing the cover screenshot to the right of the title, tagline, stack badges, and CTA buttons.
- **MyBike Copy:** Updated title to `"MyBike — Вітрина велосипедів"` (`uk`) / `"MyBike — Bike Showcase"` (`en`) and removed `"міських"` from `uk.description`.
- **Header Logo Scroll & Hero Contacts CTA:** Clicking `NL.dev` on `/` smoothly scrolls back to the top (via shared `scrollToTop` in `smoothScroll.ts` respecting `prefers-reduced-motion` and clearing any section hash), and renamed the Hero `#contact` CTA from `Socials` / `Соцмережі` to `Contacts` / `Контакти`.
