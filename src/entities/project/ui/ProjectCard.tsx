'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';
import { type AppLocale, Link, useRouter } from '@/shared/i18n';
import { useCardTilt } from '@/shared/lib/useCardTilt';
import { Badge, buttonVariants } from '@/shared/ui';
import type { Project } from '../model/schema';

export interface ProjectCardProps {
  project: Project;
  locale: AppLocale;
}

export function ProjectCard({ project, locale }: ProjectCardProps) {
  const t = useTranslations('projects');
  const router = useRouter();
  const content = project.locales[locale];
  const { ref, handlePointerMove, resetTilt } = useCardTilt<HTMLElement>(2.5, 1000);
  const detailHref = `/projects/${project.slug}`;

  const handleCardOpen = (event: MouseEvent<HTMLDivElement>) => {
    const selectedText = window.getSelection()?.toString().trim();
    if (selectedText) return;

    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      window.open(`/${locale}${detailHref}`, '_blank', 'noopener,noreferrer');
      return;
    }

    router.push(detailHref);
  };

  return (
    <article
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className="group relative flex flex-col overflow-hidden rounded-none border border-hairline bg-surface transition-[transform,border-color,background-color] duration-150 ease-out will-change-transform hover:border-accent hover:bg-surface-hover motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 -translate-x-[135%] skew-x-[-24deg] bg-gradient-to-r from-transparent via-ink/10 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-[135%] motion-reduce:hidden dark:via-white/15"
      />
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Primary keyboard navigation is handled by the explicit Case Study Link below */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Pointer shortcut covering the upper card area without nesting interactive links */}
      <div onClick={handleCardOpen} className="flex flex-1 cursor-pointer flex-col">
        <div className="overflow-hidden border-b border-hairline bg-canvas">
          <Image
            src={project.coverImage}
            alt={content.title}
            width={1200}
            height={675}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="aspect-video w-full object-cover"
          />
        </div>

        <div className="relative flex flex-1 flex-col gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs tabular-nums text-muted">{project.year}</span>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              {content.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted sm:text-base">{content.tagline}</p>
          </div>

          <ul className="mt-auto flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li key={tech}>
                <Badge variant="neutral">{tech}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-auto flex cursor-default flex-wrap items-center gap-2.5 border-t border-hairline px-5 pt-4 pb-5 sm:px-6 sm:pb-6">
        <Link
          href={detailHref}
          className={buttonVariants({ variant: 'primary', size: 'sm', trace: true })}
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
            className={buttonVariants({ variant: 'outline', size: 'sm', trace: true })}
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
          className={buttonVariants({ variant: 'outline', size: 'sm', trace: true })}
        >
          <span>{t('githubCta')}</span>
          <span className="sr-only"> — {content.title}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
