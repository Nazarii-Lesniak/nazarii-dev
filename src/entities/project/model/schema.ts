import { z } from 'zod';
import type { AppLocale } from '@/shared/i18n';

const nonEmptyTextSchema = z.string().trim().min(1);

const httpUrlSchema = z.url({
  protocol: /^https?$/,
  error: 'Must be a valid http(s) URL',
});

const projectAssetPathSchema = z
  .string()
  .trim()
  .startsWith('/projects/')
  .refine((value) => !value.includes('..') && !value.includes('\\'), {
    error: 'Project asset path must stay within /projects/',
  });

/** Schema for a single engineering challenge and its implemented solution. */
export const projectChallengeSchema = z.object({
  problem: nonEmptyTextSchema,
  solution: nonEmptyTextSchema,
});

/** Schema for locale-specific portfolio copy of a project. */
export const projectLocaleContentSchema = z.object({
  title: nonEmptyTextSchema,
  tagline: nonEmptyTextSchema,
  description: nonEmptyTextSchema,
  highlights: z.array(nonEmptyTextSchema).min(1),
  challenges: z.array(projectChallengeSchema).min(1),
});

/** Schema validating a single project entry loaded from `src/content/projects/*.json`. */
export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: 'Slug must be non-empty kebab-case',
  }),
  order: z.number().int().positive(),
  visible: z.boolean(),
  featured: z.boolean(),
  year: nonEmptyTextSchema,
  stack: z.array(nonEmptyTextSchema).min(1),
  links: z.object({
    demo: httpUrlSchema.optional(),
    github: httpUrlSchema,
  }),
  coldStartNote: z.boolean().optional(),
  coverImage: projectAssetPathSchema,
  gallery: z.array(projectAssetPathSchema).optional(),
  locales: z.object({
    uk: projectLocaleContentSchema,
    en: projectLocaleContentSchema,
  } satisfies Record<AppLocale, typeof projectLocaleContentSchema>),
});

export type ProjectChallenge = z.infer<typeof projectChallengeSchema>;
export type ProjectLocaleContent = z.infer<typeof projectLocaleContentSchema>;
export type Project = z.infer<typeof projectSchema>;
