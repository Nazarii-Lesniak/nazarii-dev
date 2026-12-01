import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['uk', 'en'],
  defaultLocale: 'uk',
  localeDetection: true,
});

export type AppLocale = (typeof routing.locales)[number];
