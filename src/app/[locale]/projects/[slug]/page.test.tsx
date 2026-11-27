import { beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../../messages/en.json';
import ukMessages from '../../../../../messages/uk.json';

const notFoundMock = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
);
const setRequestLocaleMock = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  notFound: notFoundMock,
}));

vi.mock('next-intl/navigation', () => ({
  createNavigation: () => ({
    Link: 'a',
    redirect: vi.fn(),
    usePathname: vi.fn(),
    useRouter: vi.fn(),
    getPathname: vi.fn(),
  }),
}));

vi.mock('next-intl/server', () => ({
  setRequestLocale: setRequestLocaleMock,
  getTranslations: vi.fn(async ({ locale }: { locale: 'uk' | 'en' }) => {
    const messages = locale === 'uk' ? ukMessages : enMessages;
    return (key: keyof typeof messages.meta) => messages.meta[key];
  }),
}));

import ProjectDetailPage, { generateMetadata, generateStaticParams } from './page';

describe('ProjectDetailPage route', () => {
  beforeEach(() => {
    notFoundMock.mockClear();
    setRequestLocaleMock.mockClear();
  });

  it('generates static params exclusively for the 5 visible projects across both locales', () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(10);

    const serialized = JSON.stringify(params).toLowerCase();
    expect(serialized).not.toContain('noteprompt');
    expect(params).toContainEqual({ locale: 'uk', slug: 'chatter' });
    expect(params).toContainEqual({ locale: 'en', slug: 'game-2048' });
  });

  it('builds localized metadata for valid slugs and empty metadata for missing slugs', async () => {
    const enMeta = await generateMetadata({
      params: Promise.resolve({ locale: 'en', slug: 'chatter' }),
    });
    expect(enMeta.title).toBe(`Chatter | ${enMessages.meta.projectTitleSuffix}`);
    expect(enMeta.alternates?.canonical).toBe('/en/projects/chatter');

    const ukMeta = await generateMetadata({
      params: Promise.resolve({ locale: 'uk', slug: 'chatter' }),
    });
    expect(ukMeta.title).toBe(`Chatter | ${ukMessages.meta.projectTitleSuffix}`);
    expect(ukMeta.alternates?.canonical).toBe('/uk/projects/chatter');

    expect(
      await generateMetadata({ params: Promise.resolve({ locale: 'en', slug: 'missing-slug' }) }),
    ).toEqual({});
    expect(
      await generateMetadata({ params: Promise.resolve({ locale: 'fr', slug: 'chatter' }) }),
    ).toEqual({});
  });

  it('calls setRequestLocale and returns view props for valid slug, and invokes notFound() for invalid locale or unknown slug', async () => {
    const element = await ProjectDetailPage({
      params: Promise.resolve({ locale: 'en', slug: 'chatter' }),
    });
    expect(setRequestLocaleMock).toHaveBeenCalledWith('en');
    expect(element.props.project.slug).toBe('chatter');
    expect(element.props.prev).toBeNull();
    expect(element.props.next?.slug).toBe('advanced-react-phone-catalog');

    await expect(
      ProjectDetailPage({ params: Promise.resolve({ locale: 'fr', slug: 'chatter' }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    await expect(
      ProjectDetailPage({ params: Promise.resolve({ locale: 'uk', slug: 'non-existent' }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    expect(notFoundMock).toHaveBeenCalledTimes(2);
  });

  it('invokes notFound() when a project exists with visible: false', async () => {
    vi.resetModules();
    vi.doMock('@/entities/project', async () => {
      const actual =
        await vi.importActual<typeof import('@/entities/project')>('@/entities/project');
      const withHidden = actual.parseProjectCollection([
        ...actual.getAllProjects(),
        {
          slug: 'hidden-experiment',
          order: 99,
          visible: false,
          featured: false,
          year: '2026',
          stack: ['TypeScript'],
          links: { github: 'https://github.com/Nazarii-Lesniak/hidden-experiment' },
          coverImage: '/projects/chatter/cover.svg',
          locales: {
            uk: {
              title: 'Прихований',
              tagline: 'Опис',
              description: 'Повний опис',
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
        getVisibleProjects: () => actual.filterVisibleProjects(withHidden),
        getProjectBySlug: (slug: string) => actual.findVisibleProjectBySlug(withHidden, slug),
        getAdjacentProjects: (slug: string) => actual.findAdjacentProjects(withHidden, slug),
      };
    });

    const isolatedPage = await import('./page');
    expect(isolatedPage.generateStaticParams()).toHaveLength(10);
    expect(JSON.stringify(isolatedPage.generateStaticParams())).not.toContain('hidden-experiment');

    await expect(
      isolatedPage.default({
        params: Promise.resolve({ locale: 'en', slug: 'hidden-experiment' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    vi.doUnmock('@/entities/project');
    vi.resetModules();
  });
});
