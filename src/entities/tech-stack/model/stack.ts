export type TechStackCategoryId = 'frontend' | 'backend' | 'tools';

export interface TechStackItem {
  id: string;
  name: string;
  monogram: string;
  subtitle?: string;
}

export interface TechStackCategory {
  id: TechStackCategoryId;
  items: readonly TechStackItem[];
}

export const STACK_CATEGORIES: readonly TechStackCategory[] = [
  {
    id: 'frontend',
    items: [
      { id: 'javascript', name: 'JavaScript', monogram: 'JS' },
      { id: 'typescript', name: 'TypeScript', monogram: 'TS' },
      { id: 'react', name: 'React', monogram: 'RCT' },
      { id: 'nextjs', name: 'Next.js', monogram: 'NEXT' },
      { id: 'html5', name: 'HTML5', monogram: 'HTML' },
      { id: 'css3', name: 'CSS3', monogram: 'CSS' },
      { id: 'scss', name: 'SCSS', monogram: 'SCSS' },
      { id: 'tailwind-css', name: 'Tailwind CSS', monogram: 'TW' },
      { id: 'shadcn-ui', name: 'shadcn/ui', monogram: 'UI' },
      { id: 'redux-rtk', name: 'Redux / RTK', monogram: 'RTK' },
      { id: 'zustand', name: 'Zustand', monogram: 'ZST' },
      { id: 'react-hook-form', name: 'React Hook Form', monogram: 'RHF' },
      { id: 'zod', name: 'Zod', monogram: 'ZOD' },
      { id: 'next-intl', name: 'next-intl', monogram: 'I18N' },
    ],
  },
  {
    id: 'backend',
    items: [
      { id: 'nodejs', name: 'Node.js', monogram: 'NODE' },
      { id: 'expressjs', name: 'Express.js', monogram: 'EXP' },
      { id: 'websockets', name: 'WebSockets', monogram: 'WS' },
      { id: 'jwt', name: 'JWT', monogram: 'JWT' },
      { id: 'better-auth', name: 'Better Auth', monogram: 'AUTH' },
      { id: 'sql', name: 'SQL', monogram: 'SQL' },
      { id: 'postgresql', name: 'PostgreSQL', monogram: 'PG' },
      { id: 'drizzle-orm', name: 'Drizzle ORM', monogram: 'DRZ' },
    ],
  },
  {
    id: 'tools',
    items: [
      { id: 'git-github', name: 'Git & GitHub', monogram: 'GIT' },
      { id: 'biome', name: 'Biome', monogram: 'BIO' },
      { id: 'eslint', name: 'ESLint', monogram: 'ESL' },
      { id: 'prettier', name: 'Prettier', monogram: 'PRT' },
      { id: 'vitest', name: 'Vitest', monogram: 'VT' },
      { id: 'playwright', name: 'Playwright', monogram: 'PW' },
      { id: 'github-actions', name: 'GitHub Actions', monogram: 'GHA' },
      { id: 'vercel', name: 'Vercel', monogram: 'VCL' },
      {
        id: 'ai-tooling',
        name: 'AI Tooling',
        monogram: 'AI',
        subtitle: 'Gemini · Codex · Claude',
      },
    ],
  },
];
