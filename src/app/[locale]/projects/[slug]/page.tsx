import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { getAdjacentProjects, getProjectBySlug, getVisibleProjects } from '@/entities/project';
import { getOpenGraphLocales, PROFILE } from '@/shared/config';
import { routing } from '@/shared/i18n';
import { ProjectDetailView } from '@/views/project-detail';

interface ProjectDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const visibleProjects = getVisibleProjects();
  return routing.locales.flatMap((locale) =>
    visibleProjects.map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: Pick<ProjectDetailPageProps, 'params'>): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const project = getProjectBySlug(slug);
  if (!project) {
    return {};
  }

  const tMeta = await getTranslations({ locale, namespace: 'meta' });
  const content = project.locales[locale];
  const title = `${content.title} | ${tMeta('projectTitleSuffix')}`;
  const path = `/projects/${project.slug}`;

  return {
    title,
    description: content.tagline,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`])),
    },
    openGraph: {
      title,
      description: content.tagline,
      type: 'article',
      url: `/${locale}${path}`,
      siteName: PROFILE.name,
      ...getOpenGraphLocales(locale),
      images: [{ url: project.coverImage, width: 1200, height: 675, alt: content.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: content.tagline,
      images: [project.coverImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(project.slug);
  return <ProjectDetailView project={project} prev={prev} next={next} locale={locale} />;
}
