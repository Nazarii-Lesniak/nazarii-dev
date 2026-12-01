import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { getVisibleProjects } from '@/entities/project';
import { PROFILE } from '@/shared/config';
import { routing } from '@/shared/i18n';
import { HomeView } from '@/views/home';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: Pick<HomePageProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });
  const title = t('homeTitle');
  const description = t('siteDescription');
  const ogLocale = locale === 'uk' ? 'uk_UA' : 'en_US';
  const alternateLocale = locale === 'uk' ? ['en_US'] : ['uk_UA'];

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: '/en', uk: '/uk', 'x-default': '/en' },
    },
    openGraph: {
      type: 'website',
      siteName: PROFILE.name,
      locale: ogLocale,
      alternateLocale,
      title,
      description,
      url: `/${locale}`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const projects = getVisibleProjects();

  return <HomeView locale={locale} projects={projects} />;
}
