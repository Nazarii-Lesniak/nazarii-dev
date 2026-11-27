import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { type AppLocale, Link } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { Badge, buttonVariants } from '@/shared/ui';
import type { Project } from '../model/schema';

export interface ProjectCardProps {
  project: Project;
  locale: AppLocale;
}

/** Sharp 0px-radius project card displaying localized metadata, preview cover, and action links. */
export function ProjectCard({ project, locale }: ProjectCardProps) {
  const t = useTranslations('projects');
  const content = project.locales[locale];

  return (
    <article
      className={cn(
        'group flex flex-col rounded-none border border-hairline bg-surface transition-colors hover:border-hairline-strong',
        project.featured && 'md:col-span-2',
      )}
    >
      <div className="overflow-hidden border-b border-hairline bg-canvas">
        <Image
          src={project.coverImage}
          alt={content.title}
          width={1200}
          height={675}
          sizes={
            project.featured
              ? '(min-width: 1152px) 1104px, 100vw'
              : '(min-width: 768px) 50vw, 100vw'
          }
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-muted">{project.year}</span>
          {project.featured ? <Badge variant="accent">{t('featuredBadge')}</Badge> : null}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {content.title}
          </h3>
          <p className="text-sm leading-relaxed text-muted sm:text-base">{content.tagline}</p>
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Badge variant="neutral">{tech}</Badge>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-hairline pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className={buttonVariants({ variant: 'primary', size: 'sm' })}
          >
            <span>{t('detailsCta')}</span>
            <span className="sr-only"> — {content.title}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          {project.links.demo ? (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <span>{t('liveDemoCta')}</span>
              <span className="sr-only"> — {content.title}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}

          <a
            href={project.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <span>{t('githubCta')}</span>
            <span className="sr-only"> — {content.title}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
