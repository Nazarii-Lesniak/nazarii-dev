import { defineRouting } from 'next-intl/routing';

/** Supported locales and default routing configuration for the portfolio. */
export const routing = defineRouting({
  locales: ['uk', 'en'],
  defaultLocale: 'uk',
  localeDetection: true,
});

/** Narrow union of supported application locales. */
export type AppLocale = (typeof routing.locales)[number];
