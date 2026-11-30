import { locale as rootLocale } from 'next/root-params';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ locale: overrideLocale }) => {
  let candidate = overrideLocale;

  if (!candidate) {
    try {
      candidate = await rootLocale();
    } catch {
      // Fallback for non-[locale] routes such as root not-found or static metadata.
      candidate = routing.defaultLocale;
    }
  }

  const locale = hasLocale(routing.locales, candidate) ? candidate : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../../messages/${locale}.json`)).default,
  };
});
