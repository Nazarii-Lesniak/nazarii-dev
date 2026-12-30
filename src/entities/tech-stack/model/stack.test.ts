import { describe, expect, it } from 'vitest';
import { STACK_CATEGORIES, type TechStackCategoryId } from './stack';

describe('STACK_CATEGORIES catalog', () => {
  it('defines frontend, backend, and tools categories in exact order with discrete stack items', () => {
    const categoryIds: TechStackCategoryId[] = STACK_CATEGORIES.map((category) => category.id);
    expect(categoryIds).toEqual(['frontend', 'backend', 'tools']);

    const byId = Object.fromEntries(
      STACK_CATEGORIES.map((category) => [category.id, category.items]),
    );

    expect(byId.frontend?.map((item) => item.name)).toEqual([
      'JavaScript',
      'TypeScript',
      'React',
      'Next.js',
      'HTML5',
      'CSS3',
      'SCSS',
      'Tailwind CSS',
      'shadcn/ui',
      'Redux / RTK',
      'Zustand',
      'React Hook Form',
      'Zod',
      'next-intl',
    ]);

    expect(byId.backend?.map((item) => item.name)).toEqual([
      'Node.js',
      'Express.js',
      'WebSockets',
      'JWT',
      'Better Auth',
      'SQL',
      'PostgreSQL',
      'Drizzle ORM',
    ]);

    expect(byId.tools?.map((item) => item.name)).toEqual([
      'Git & GitHub',
      'Biome',
      'ESLint',
      'Prettier',
      'Vitest',
      'Playwright',
      'GitHub Actions',
      'Vercel',
      'AI Tooling',
    ]);

    const aiTooling = byId.tools?.find((item) => item.name === 'AI Tooling');
    expect(aiTooling?.subtitle).toBe('Gemini · Codex · Claude');
  });

  it('gives every stack item a unique id, non-empty name, and concise uppercase monogram (<= 4 chars)', () => {
    const seenIds = new Set<string>();

    for (const category of STACK_CATEGORIES) {
      for (const item of category.items) {
        expect(item.id.trim().length).toBeGreaterThan(0);
        expect(seenIds.has(item.id), `Duplicate stack id: ${item.id}`).toBe(false);
        seenIds.add(item.id);

        expect(item.name.trim().length).toBeGreaterThan(0);
        expect(item.monogram.trim().length).toBeGreaterThan(0);
        expect(item.monogram.length).toBeLessThanOrEqual(4);
        expect(item.monogram).toBe(item.monogram.toUpperCase());
      }
    }
  });
});
