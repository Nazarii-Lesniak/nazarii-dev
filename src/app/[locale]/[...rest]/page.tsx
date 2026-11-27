import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/shared/i18n';

interface CatchAllPageProps {
  params: Promise<{ locale: string; rest: string[] }>;
}

/** Catches unmatched localized subpaths so Next.js renders the localized `[locale]/not-found.tsx`. */
export default async function CatchAllPage({ params }: CatchAllPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  notFound();
}
