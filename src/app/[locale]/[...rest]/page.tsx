import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { routing } from '@/shared/i18n';

interface CatchAllPageProps {
  params: Promise<{ locale: string; rest: string[] }>;
}

export default async function CatchAllPage({ params }: CatchAllPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  notFound();
}
