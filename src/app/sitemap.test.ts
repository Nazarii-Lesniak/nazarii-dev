import { describe, expect, it, vi } from 'vitest';
import { PROFILE } from '@/shared/config';
import { routing } from '@/shared/i18n';
import robots from './robots';
import sitemap from './sitemap';

vi.mock('next-intl/navigation', () => ({
  createNavigation: () => ({
    Link: 'a',
    redirect: vi.fn(),
    usePathname: vi.fn(),
    useRouter: vi.fn(),
    getPathname: vi.fn(),
  }),
}));

const EXPECTED_VISIBLE_SLUGS = [
  'chatter',
  'advanced-react-phone-catalog',
  'nothing-phone-landing-page',
  'my-bike-landing-page',
  'game-2048',
] as const;

describe('sitemap and robots metadata routes', () => {
  it('emits localized home and detail URLs for all 5 visible projects and excludes noteprompt', () => {
    const entries = sitemap();
    const baseUrl = PROFILE.siteUrl.replace(/\/$/, '');
    const urls = entries.map((entry) => entry.url);

    for (const locale of routing.locales) {
      expect(urls).toContain(`${baseUrl}/${locale}`);
      for (const slug of EXPECTED_VISIBLE_SLUGS) {
        expect(urls).toContain(`${baseUrl}/${locale}/projects/${slug}`);
      }
    }

    expect(entries).toHaveLength(routing.locales.length * (1 + EXPECTED_VISIBLE_SLUGS.length));
    expect(JSON.stringify(entries).toLowerCase()).not.toContain('noteprompt');

    for (const entry of entries) {
      expect(entry.alternates?.languages).toEqual(
        expect.objectContaining({
          uk: expect.stringContaining(`${baseUrl}/uk`),
          en: expect.stringContaining(`${baseUrl}/en`),
        }),
      );
    }
  });

  it('excludes hidden (visible: false) projects from sitemap entries', async () => {
    vi.resetModules();

    vi.doMock('@/entities/project', async () => {
      const actual =
        await vi.importActual<typeof import('@/entities/project')>('@/entities/project');
      const mixed = actual.parseProjectCollection([
        {
          slug: 'visible-sample',
          order: 1,
          visible: true,
          featured: false,
          year: '2026',
          stack: ['TypeScript'],
          links: { github: 'https://github.com/Nazarii-Lesniak/visible-sample' },
          coverImage: '/projects/chatter/cover.svg',
          locales: {
            uk: {
              title: 'Видимий',
              tagline: 'Опис',
              description: 'Детальний опис',
              highlights: ['Пункт'],
              challenges: [{ problem: 'Проблема', solution: 'Рішення' }],
            },
            en: {
              title: 'Visible',
              tagline: 'Summary',
              description: 'Full description',
              highlights: ['Point'],
              challenges: [{ problem: 'Problem', solution: 'Solution' }],
            },
          },
        },
        {
          slug: 'hidden-secret-project',
          order: 2,
          visible: false,
          featured: false,
          year: '2026',
          stack: ['TypeScript'],
          links: { github: 'https://github.com/Nazarii-Lesniak/hidden-secret-project' },
          coverImage: '/projects/chatter/cover.svg',
          locales: {
            uk: {
              title: 'Прихований',
              tagline: 'Опис',
              description: 'Детальний опис',
              highlights: ['Пункт'],
              challenges: [{ problem: 'Проблема', solution: 'Рішення' }],
            },
            en: {
              title: 'Hidden',
              tagline: 'Summary',
              description: 'Full description',
              highlights: ['Point'],
              challenges: [{ problem: 'Problem', solution: 'Solution' }],
            },
          },
        },
      ]);

      return {
        ...actual,
        getVisibleProjects: () => actual.filterVisibleProjects(mixed),
        getAllProjects: () => mixed,
      };
    });

    const { default: isolatedSitemap } = await import('./sitemap');
    const entries = isolatedSitemap();
    const serialized = JSON.stringify(entries);

    expect(serialized).toContain('/uk/projects/visible-sample');
    expect(serialized).toContain('/en/projects/visible-sample');
    expect(serialized).not.toContain('hidden-secret-project');

    vi.doUnmock('@/entities/project');
    vi.resetModules();
  });

  it('returns robots rules referencing the canonical sitemap.xml URL', () => {
    const result = robots();
    const baseUrl = PROFILE.siteUrl.replace(/\/$/, '');

    expect(result.sitemap).toBe(`${baseUrl}/sitemap.xml`);
    expect(result.rules).toEqual({
      userAgent: '*',
      allow: '/',
    });
  });
});
