# Portfolio Step 2 Implementation Plan

**Spec:** [2026-11-30-portfolio-step-2-design.md](./2026-11-30-portfolio-step-2-design.md)  
**Branch:** `feat/portfolio-step-2`  
**Status:** Completed

## Steps

1. **Branch, IDE Config & SDD Docs:** Switch to `feat/portfolio-step-2`, configure `.vscode/settings.json`, write Step 2 spec and plan.
2. **i18n Migration:** Migrate `setRequestLocale` to `next/root-params` in `src/shared/i18n/request.ts`, isolate `routing` in `src/shared/config/routing.ts`, and verify SSG in `next build`.
3. **Assets & Projects:** Copy real CV PDF, move/rename 5 project screenshots to `public/projects/<slug>/cover.png`, update `PROFILE`, remove `featured` everywhere.
4. **Header & Scrollspy:** Add `scrollToSection`, `useActiveSection`, `useSlidingIndicator` (`hover-links`), `NL.dev` neon ignition logo (`coming-soon`), scaled `h-16` header, remove Header `CV`.
5. **Hero & Ambient Glow:** Make Hero full-viewport (`min-h-[calc(100dvh-4rem)]`), add `Socials` primary button (`ArrowDown` → `#contact`), `Preview CV` + icon-only download button, `.hover-trace` button borders, typing-only `BuildsTicker`, hidden `isPaused` state, and page-wide drifting `AmbientGlow`.
6. **Particle Canvas & Sliders:** Add `getPrevCanvasLogoId`, `speedMultiplier`, `explodeParticles`, `resizeParticleField`, dynamic sampling up to `5400`, left/right canvas arrows, click-point burst, and 4 styled range sliders (`speed` `10%–100%` mapped to `0.4x–3.0x`).
7. **Projects & Tech Stack Effects:** Share `useCardTilt` + diagonal sheen (`hover-tech`) across `StackTile` and `ProjectCard` (no cover zoom), apply `hover-links` to Tech Stack tabs, and reveal switched tab panels bottom-to-top.
8. **Contacts:** Left-align section heading/subtitle, render centered 3+2 equal-height tiles, remove `Send email`, place CV download icon in bottom-right corner, upgrade `CopyEmailButton` with `click-me` burst + 2s green state + `CheckCheck` icon.
9. **Footer & ScrollToTop:** Remove `KyivClock` and footer back-to-top; add fixed bottom-right `ScrollToTopButton` appearing after `#projects` starts.
10. **Page Reveal:** Add `src/app/[locale]/template.tsx` for smooth bottom-to-top entrance on load, locale switch, and navigation.
11. **Comments, Docs & README:** Strip redundant comments across `src/`, write `docs/DEVELOPMENT.md`, and rewrite `README.md`.
12. **Verification & Delivery:** Run `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm lint:fsd`, `pnpm test`, and `pnpm build`, commit logically, and push `feat/portfolio-step-2`.
