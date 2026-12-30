# Nazarii Lesniak — Software Engineer

**Lviv, Ukraine | Remote** · [Portfolio](https://nazarii-lesniak-dev.vercel.app) · [GitHub](https://github.com/Nazarii-Lesniak) · [LinkedIn](https://www.linkedin.com/in/nazarii-lesniak/) · [Telegram](https://t.me/nazarii_lesniak) · [nazarii.lesniak@gmail.com](mailto:nazarii.lesniak@gmail.com)

Software Engineer focused on building responsive, accessible, production-structured web applications with **TypeScript, React, Next.js, Node.js, and PostgreSQL**. Experienced across full-stack real-time systems, web security (JWT, HTTP-only cookies), performance optimization (Lighthouse up to 100), and maintainable Feature-Sliced Design (FSD) architecture. Prior leadership background managing teams of 10–30 people in fast-paced operations brings strong ownership, reliability under pressure, and structured execution.

---

## Selected Engineering Work

| Project                          | Stack                                                                                                                       | Key Engineering Focus                                                                                                                                                                                                                      | Links                                                                                                                                                  |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **RackLoop**                     | Next.js 16, React 19, TypeScript, Tailwind CSS v4, PostgreSQL, Drizzle ORM, Better Auth, next-intl, Zod, Vitest, Playwright | Bilingual manual-rack WMS across 11 Biome-isolated domain modules; single-transaction ledger + balance tracking (`FOR UPDATE SKIP LOCKED`), 54 paired up/down SQL migrations, 5-level bin addressing, FEFO picking, and blind cycle counts | [Live Demo](https://rackloop.vercel.app) · [Code](https://github.com/Nazarii-Lesniak/wms)                                                              |
| **Chatter**                      | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zustand, Express 5, WebSockets (`ws`), PostgreSQL, JWT, Vitest           | Real-time bidirectional messaging & live presence; FSD frontend enforced by Steiger; layered service/repository backend; same-origin `/api/*` rewrite proxy for HTTP-only cookies + 60s WS auth tickets and backoff reconnects             | [Live Demo](https://chatter-app-io.vercel.app) · [Code](https://github.com/Nazarii-Lesniak/chatter)                                                    |
| **Nice Gadgets — Phone Catalog** | React, TypeScript, SCSS, Context API, React Router                                                                          | E-commerce SPA across 6 routes with 35+ reusable components; URL-synced filtering/sorting/pagination (`useCatalogParams`), debounced search, custom touch/slider hooks, `React.lazy` + `Suspense` splitting, Error Boundaries              | [Live Demo](https://nazarii-lesniak.github.io/advanced-react-phone-catalog/) · [Code](https://github.com/Nazarii-Lesniak/advanced-react-phone-catalog) |
| **Nothing Phone Landing Page**   | HTML5, SCSS, BEM, JavaScript                                                                                                | Pixel-accurate Figma implementation with semantic landmarks, 6-variant responsive WebP media pipeline (`@2x` Retina), and pure CSS/SCSS reveal transitions                                                                                 | [Live Demo](https://nazarii-lesniak.github.io/nothing-phone-landing-page/) · [Code](https://github.com/Nazarii-Lesniak/nothing-phone-landing-page)     |
| **MyBike Landing Page**          | HTML5, SCSS, BEM, JavaScript                                                                                                | Mobile-first showcase achieving 95+ Lighthouse via `<picture>` + WebP + `@2x` Retina assets, `IntersectionObserver` reveals, and zero-reload accessible form validation                                                                    | [Live Demo](https://nazarii-lesniak.github.io/my-bike-landing-page/) · [Code](https://github.com/Nazarii-Lesniak/my-bike-landing-page)                 |
| **2048 Game**                    | JavaScript (ES6+), OOP, SCSS, HTML5, BEM                                                                                    | Classic 2048 puzzle powered by a decoupled OOP `Game` engine class separated from DOM rendering, SCSS `@for` coordinate-grid styling, and `localStorage` score persistence                                                                 | [Live Demo](https://nazarii-lesniak.github.io/game-2048) · [Code](https://github.com/Nazarii-Lesniak/game-2048)                                        |

---

## Technical Stack

- **Frontend:** TypeScript, JavaScript (ES6+), React, Next.js (App Router, SSR/SSG), HTML5, CSS3, SCSS, Tailwind CSS, shadcn/ui, Redux Toolkit, Zustand, React Hook Form, Zod, next-intl
- **Backend & Data:** Node.js, Express.js, REST APIs, WebSockets, PostgreSQL, SQL, Drizzle ORM
- **Security & Architecture:** JWT, Better Auth, HTTP-only Cookies, bcrypt, Feature-Sliced Design (FSD), Web Accessibility (a11y), Web Performance (CWV / Lighthouse)
- **Testing & Tooling:** Vitest, React Testing Library, Playwright, Git & GitHub, GitHub Actions (CI), Biome, ESLint, Prettier, Vite, Vercel, Render

---

## About This Portfolio

Built as an engineering work sample as well as a showcase: statically generated bilingual (`en` / `uk`) Next.js 16 App Router site with `next-intl` + `next/root-params`, custom HTML5 Canvas 2D spring-physics particle logo engine with live controls, zero-FOUC 3-state theming, strict FSD boundaries verified by Steiger, and automated Vitest + Biome CI checks.

- **Resume (PDF):** [CV_Nazarii_Lesniak_Software_Engineer_Lviv.pdf](./public/cv/CV_Nazarii_Lesniak_Software_Engineer_Lviv.pdf)
- **Maintainer & Agent Documentation:** [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md)
