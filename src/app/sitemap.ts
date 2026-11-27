import type { MetadataRoute } from 'next';
import { getVisibleProjects } from '@/entities/project';
import { PROFILE } from '@/shared/config';
import { routing } from '@/shared/i18n';

/** Generates localized sitemap entries for home pages and visible project detail pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = PROFILE.siteUrl.replace(/\/$/, '');
  const projects = getVisibleProjects();
  const lastModified = new Date();

  const homeEntries: MetadataRoute.Sitemap = routing.locales.map((locale) => ({
    url: `${baseUrl}/${locale}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 1,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((altLocale) => [altLocale, `${baseUrl}/${altLocale}`]),
      ),
    },
  }));

  const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
    routing.locales.map((locale) => ({
      url: `${baseUrl}/${locale}/projects/${project.slug}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((altLocale) => [
            altLocale,
            `${baseUrl}/${altLocale}/projects/${project.slug}`,
          ]),
        ),
      },
    })),
  );

  return [...homeEntries, ...projectEntries];
}
