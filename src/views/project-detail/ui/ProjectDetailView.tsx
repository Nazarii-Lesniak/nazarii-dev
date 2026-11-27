import type { Project } from '@/entities/project';
import type { AppLocale } from '@/shared/i18n';
import { ProjectChallengeList, ProjectDetailBody, ProjectPager } from '@/widgets/project-detail';

export interface ProjectDetailViewProps {
  project: Project;
  prev: Project | null;
  next: Project | null;
  locale: AppLocale;
}

/** Case-study detail view composing project overview, engineering challenges, and pager. */
export function ProjectDetailView({ project, prev, next, locale }: ProjectDetailViewProps) {
  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <ProjectDetailBody project={project} locale={locale} />
      <ProjectChallengeList challenges={project.locales[locale].challenges} />
      <ProjectPager prev={prev} next={next} locale={locale} />
    </article>
  );
}
