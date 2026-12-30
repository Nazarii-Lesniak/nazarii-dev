import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AppLocale } from '@/shared/i18n';
import { type Project, projectSchema } from '../model/schema';
import {
  filterVisibleProjects,
  findAdjacentProjects,
  findVisibleProjectBySlug,
  getAdjacentProjects,
  getAllProjects,
  getProjectBySlug,
  getVisibleProjects,
  parseProjectCollection,
} from './getProjects';

function makeValidProject(overrides: Partial<Project> = {}): Project {
  return {
    slug: 'sample-project',
    order: 1,
    visible: true,
    year: '2026',
    stack: ['TypeScript'],
    links: {
      github: 'https://github.com/Nazarii-Lesniak/sample-project',
      demo: 'https://example.com/sample-project',
    },
    coverImage: '/projects/chatter/cover.png',
    locales: {
      uk: {
        title: 'Тестовий проєкт',
        tagline: 'Короткий опис тестового проєкту',
        description: 'Повний опис тестового проєкту українською мовою.',
        highlights: ['Ключова особливість'],
        challenges: [{ problem: 'Проблема', solution: 'Рішення' }],
      },
      en: {
        title: 'Sample Project',
        tagline: 'Short tagline for the sample project',
        description: 'Full description of the sample project in English.',
        highlights: ['Key architectural highlight'],
        challenges: [{ problem: 'Problem', solution: 'Solution' }],
      },
    },
    ...overrides,
  };
}

describe('project entity schema and loader', () => {
  it('loads and validates all 6 seeded project JSON files in ascending order', () => {
    const projects = getAllProjects();
    const visibleProjects = getVisibleProjects();

    expect(projects.map((project) => project.slug)).toEqual([
      'rackloop-wms',
      'chatter',
      'advanced-react-phone-catalog',
      'nothing-phone-landing-page',
      'my-bike-landing-page',
      'game-2048',
    ]);
    expect(visibleProjects).toEqual(projects);

    const first = projects[0];
    expect(first?.slug).toBe('rackloop-wms');
    expect(first?.order).toBe(1);
    expect(first?.coldStartNote).toBeUndefined();

    const second = projects[1];
    expect(second?.slug).toBe('chatter');
    expect(second?.order).toBe(2);
    expect(second?.coldStartNote).toBe(true);

    const serialized = JSON.stringify(projects).toLowerCase();
    expect(serialized).not.toContain('noteprompt');

    const locales: AppLocale[] = ['uk', 'en'];
    for (const project of projects) {
      for (const locale of locales) {
        const content = project.locales[locale];
        expect(content.title.trim().length).toBeGreaterThan(0);
        expect(content.tagline.trim().length).toBeGreaterThan(0);
        expect(content.description.trim().length).toBeGreaterThan(0);
        expect(content.highlights.length).toBeGreaterThan(0);
        expect(content.challenges.length).toBeGreaterThan(0);
      }
    }
  });

  it('verifies every seeded coverImage and gallery path exists and is non-empty under public/', () => {
    const projects = getAllProjects();

    for (const project of projects) {
      const assetPaths = [project.coverImage, ...(project.gallery ?? [])];
      for (const assetPath of assetPaths) {
        expect(assetPath.startsWith('/projects/')).toBe(true);
        const absolutePath = resolve(process.cwd(), 'public', assetPath.slice(1));
        expect(existsSync(absolutePath), `Missing asset: ${assetPath}`).toBe(true);
        expect(statSync(absolutePath).size, `Empty asset: ${assetPath}`).toBeGreaterThan(0);
      }
    }
  });

  it('throws clearly on malformed project JSON, invalid URL, empty localized string, duplicate slug, or duplicate order', () => {
    expect(() => projectSchema.parse({ slug: 'Invalid Slug!' })).toThrow();

    expect(() =>
      parseProjectCollection([
        makeValidProject({
          links: { github: 'not-a-valid-url' },
        }),
      ]),
    ).toThrow();

    const base = makeValidProject();
    expect(() =>
      parseProjectCollection([
        {
          ...base,
          locales: {
            ...base.locales,
            uk: { ...base.locales.uk, title: '   ' },
          },
        },
      ]),
    ).toThrow();

    expect(() =>
      parseProjectCollection([
        makeValidProject({ slug: 'dup-slug', order: 1 }),
        makeValidProject({ slug: 'dup-slug', order: 2 }),
      ]),
    ).toThrow(/duplicate.*slug/i);

    expect(() =>
      parseProjectCollection([
        makeValidProject({ slug: 'first-project', order: 1 }),
        makeValidProject({ slug: 'second-project', order: 1 }),
      ]),
    ).toThrow(/duplicate.*order/i);
  });

  it('sorts parsed projects ascending by order', () => {
    const parsed = parseProjectCollection([
      makeValidProject({ slug: 'third', order: 3 }),
      makeValidProject({ slug: 'first', order: 1 }),
      makeValidProject({ slug: 'second', order: 2 }),
    ]);

    expect(parsed.map((project) => project.slug)).toEqual(['first', 'second', 'third']);
  });

  it('excludes visible: false projects and returns undefined for hidden or unknown slugs', () => {
    expect(getProjectBySlug('chatter')?.slug).toBe('chatter');
    expect(getProjectBySlug('does-not-exist')).toBeUndefined();

    const sample = parseProjectCollection([
      makeValidProject({ slug: 'visible-one', order: 1, visible: true }),
      makeValidProject({ slug: 'hidden-two', order: 2, visible: false }),
      makeValidProject({ slug: 'visible-three', order: 3, visible: true }),
    ]);

    expect(filterVisibleProjects(sample).map((project) => project.slug)).toEqual([
      'visible-one',
      'visible-three',
    ]);
    expect(findVisibleProjectBySlug(sample, 'visible-one')?.slug).toBe('visible-one');
    expect(findVisibleProjectBySlug(sample, 'hidden-two')).toBeUndefined();
    expect(findVisibleProjectBySlug(sample, 'unknown')).toBeUndefined();
  });

  it('returns exact prev/next neighbors for first, middle, last, hidden, and unknown slugs', () => {
    const firstAdj = getAdjacentProjects('rackloop-wms');
    expect(firstAdj.prev).toBeNull();
    expect(firstAdj.next?.slug).toBe('chatter');

    const secondAdj = getAdjacentProjects('chatter');
    expect(secondAdj.prev?.slug).toBe('rackloop-wms');
    expect(secondAdj.next?.slug).toBe('advanced-react-phone-catalog');

    const middleAdj = getAdjacentProjects('advanced-react-phone-catalog');
    expect(middleAdj.prev?.slug).toBe('chatter');
    expect(middleAdj.next?.slug).toBe('nothing-phone-landing-page');

    const lastAdj = getAdjacentProjects('game-2048');
    expect(lastAdj.prev?.slug).toBe('my-bike-landing-page');
    expect(lastAdj.next).toBeNull();

    expect(getAdjacentProjects('does-not-exist')).toEqual({ prev: null, next: null });

    const sample = parseProjectCollection([
      makeValidProject({ slug: 'first', order: 1, visible: true }),
      makeValidProject({ slug: 'hidden', order: 2, visible: false }),
      makeValidProject({ slug: 'last', order: 3, visible: true }),
    ]);

    expect(findAdjacentProjects(sample, 'first')).toEqual({
      prev: null,
      next: sample[2],
    });
    expect(findAdjacentProjects(sample, 'hidden')).toEqual({
      prev: null,
      next: null,
    });
  });
});
