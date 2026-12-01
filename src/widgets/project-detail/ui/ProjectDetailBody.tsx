import { ArrowLeft, ArrowUpRight, Info } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { Project } from '@/entities/project';
import { type AppLocale, Link } from '@/shared/i18n';
import { Badge, buttonVariants } from '@/shared/ui';

export interface ProjectDetailBodyProps {
  project: Project;
  locale: AppLocale;
}

const BACK_LINK_CLASS =
  'inline-flex w-fit items-center gap-2 font-mono text-xs font-medium tracking-wider text-muted uppercase transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const FRAME_CLASS = 'overflow-hidden rounded-none border border-hairline bg-surface';
const IMAGE_BASE = { width: 1200, height: 675, className: 'aspect-video w-full object-cover' };

export function ProjectDetailBody({ project, locale }: ProjectDetailBodyProps) {
  const t = useTranslations('projects');
  const content = project.locales[locale];
  const hasDemo = Boolean(project.links.demo);
  const externalLinks = [
    ...(project.links.demo
      ? [{ href: project.links.demo, label: t('liveDemoCta'), variant: 'primary' as const }]
      : []),
    { href: project.links.github, label: t('githubCta'), variant: hasDemo ? 'outline' : 'primary' },
  ] as const;

  return (
    <div className="flex flex-col gap-8">
      <Link href="/#projects" className={BACK_LINK_CLASS}>
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        <span>{t('backToProjects')}</span>
      </Link>

      <div className="grid grid-cols-1 items-start gap-8 border-b border-hairline pb-8 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-muted">{project.year}</span>
          </div>
          <h1
            tabIndex={-1}
            className="text-3xl font-semibold tracking-tight text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-4xl lg:text-[2.5rem] lg:leading-[1.12]"
          >
            {content.title}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            {content.tagline}
          </p>
          <ul aria-label={t('stackTitle')} className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li key={tech}>
                <Badge variant="neutral">{tech}</Badge>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {externalLinks.map(({ href, label, variant }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant, size: 'md', trace: true })}
              >
                <span>{label}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
          {project.coldStartNote ? (
            <div
              role="note"
              className="flex items-start gap-3 rounded-none border border-hairline bg-surface px-4 py-3 text-sm text-muted"
            >
              <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <p>{t('coldStartNote')}</p>
            </div>
          ) : null}
        </div>

        <div className={FRAME_CLASS}>
          <Image
            src={project.coverImage}
            alt={content.title}
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 52vw, 100vw"
            {...IMAGE_BASE}
          />
        </div>
      </div>

      {project.gallery?.length ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {project.gallery.map((src, index) => (
            <li key={src} className={FRAME_CLASS}>
              <Image
                src={src}
                alt={`${content.title} — ${index + 1}`}
                loading="lazy"
                sizes="(min-width: 640px) 50vw, 100vw"
                {...IMAGE_BASE}
              />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <p className="text-base leading-relaxed text-ink sm:text-lg">{content.description}</p>
        <div className="rounded-none border border-hairline bg-surface p-6">
          <h2 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
            {t('highlightsTitle')}
          </h2>
          <ul className="mt-4 space-y-3">
            {content.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-3 text-sm leading-relaxed text-ink"
              >
                <span className="mt-2 size-1.5 shrink-0 bg-accent" aria-hidden="true" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
