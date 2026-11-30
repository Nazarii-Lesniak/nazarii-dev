import { useTranslations } from 'next-intl';
import { type Project, ProjectCard } from '@/entities/project';
import type { AppLocale } from '@/shared/i18n';

export interface ProjectsShowcaseProps {
  projects: readonly Project[];
  locale: AppLocale;
}

export function ProjectsShowcase({ projects, locale }: ProjectsShowcaseProps) {
  const t = useTranslations('projects');

  return (
    <section
      id="projects"
      tabIndex={-1}
      aria-labelledby="projects-heading"
      className="scroll-mt-20 border-b border-hairline outline-none"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2
          id="projects-heading"
          className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
        >
          {t('sectionTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {t('sectionSubtitle')}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}
