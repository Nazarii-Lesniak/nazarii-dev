import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getVisibleProjects } from '@/entities/project';
import { routing } from '@/shared/i18n';
import { HomeView } from '@/views/home';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

/** Generates localized metadata for the portfolio home route. */
export async function generateMetadata({
  params,
}: Pick<HomePageProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('homeTitle'),
    description: t('siteDescription'),
    alternates: { canonical: `/${locale}`, languages: { uk: '/uk', en: '/en' } },
  };
}

/** Static localized home route rendering Hero, Projects Showcase, Tech Stack, and Contact. */
export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const projects = getVisibleProjects();

  return <HomeView locale={locale} projects={projects} />;
}
