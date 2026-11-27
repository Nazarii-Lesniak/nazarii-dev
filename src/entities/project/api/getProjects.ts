import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { type Project, projectSchema } from '../model/schema';

const PROJECTS_CONTENT_DIR = resolve(process.cwd(), 'src', 'content', 'projects');

/**
 * Validates raw project records, enforces unique `slug` and `order` values,
 * and returns the collection sorted ascending by `order`.
 */
export function parseProjectCollection(rawItems: unknown[]): Project[] {
  const projects = rawItems.map((item) => projectSchema.parse(item));
  const seenSlugs = new Set<string>();
  const seenOrders = new Set<number>();

  for (const project of projects) {
    if (seenSlugs.has(project.slug)) {
      throw new Error(`Duplicate project slug "${project.slug}"`);
    }
    seenSlugs.add(project.slug);

    if (seenOrders.has(project.order)) {
      throw new Error(`Duplicate project order "${project.order}" for slug "${project.slug}"`);
    }
    seenOrders.add(project.order);
  }

  return [...projects].sort((a, b) => a.order - b.order);
}

/** Filters a project collection to visible entries sorted ascending by `order`. */
export function filterVisibleProjects(projects: readonly Project[]): Project[] {
  return projects.filter((project) => project.visible).sort((a, b) => a.order - b.order);
}

/** Finds a visible project by `slug`, returning `undefined` for hidden or unknown slugs. */
export function findVisibleProjectBySlug(
  projects: readonly Project[],
  slug: string,
): Project | undefined {
  return filterVisibleProjects(projects).find((project) => project.slug === slug);
}

/** Resolves adjacent visible neighbors (`prev`, `next`) for a given `slug`. */
export function findAdjacentProjects(
  projects: readonly Project[],
  slug: string,
): { prev: Project | null; next: Project | null } {
  const visible = filterVisibleProjects(projects);
  const currentIndex = visible.findIndex((project) => project.slug === slug);

  if (currentIndex === -1) {
    return { prev: null, next: null };
  }

  return {
    prev: visible[currentIndex - 1] ?? null,
    next: visible[currentIndex + 1] ?? null,
  };
}

/**
 * Server-only loader that reads and validates all `src/content/projects/*.json` files.
 */
export function getAllProjects(): Project[] {
  const entries = readdirSync(PROJECTS_CONTENT_DIR)
    .filter((fileName) => fileName.endsWith('.json'))
    .sort();

  const rawItems = entries.map((fileName) => {
    const filePath = join(PROJECTS_CONTENT_DIR, fileName);
    const content = readFileSync(filePath, 'utf8');
    try {
      return JSON.parse(content) as unknown;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid JSON in project file "${fileName}": ${reason}`);
    }
  });

  return parseProjectCollection(rawItems);
}

/** Server-only loader returning all visible projects sorted ascending by `order`. */
export function getVisibleProjects(): Project[] {
  return filterVisibleProjects(getAllProjects());
}

/** Server-only loader returning a visible project by `slug`, or `undefined` if missing/hidden. */
export function getProjectBySlug(slug: string): Project | undefined {
  return findVisibleProjectBySlug(getAllProjects(), slug);
}

/** Server-only loader returning adjacent visible projects around `slug`. */
export function getAdjacentProjects(slug: string): { prev: Project | null; next: Project | null } {
  return findAdjacentProjects(getAllProjects(), slug);
}
