import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'uk'],
  defaultLocale: 'en',
  localeDetection: true,
});

export type AppLocale = (typeof routing.locales)[number];

const OG_LOCALE_BY_APP_LOCALE: Record<AppLocale, string> = {
  en: 'en_US',
  uk: 'uk_UA',
};

export function getOpenGraphLocales(locale: AppLocale): {
  locale: string;
  alternateLocale: string[];
} {
  return {
    locale: OG_LOCALE_BY_APP_LOCALE[locale],
    alternateLocale: routing.locales
      .filter((item) => item !== locale)
      .map((item) => OG_LOCALE_BY_APP_LOCALE[item]),
  };
}
