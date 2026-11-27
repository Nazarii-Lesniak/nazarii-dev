import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Project } from '@/entities/project';
import { type AppLocale, Link } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { surfaceVariants } from '@/shared/ui';

export interface ProjectPagerProps {
  prev: Project | null;
  next: Project | null;
  locale: AppLocale;
}

const PAGER_LINK_CLASS = cn(
  surfaceVariants({ variant: 'interactive', padding: 'md' }),
  'group flex flex-col gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
);

/** Previous/next project pager with balanced empty slots at list boundaries. */
export function ProjectPager({ prev, next, locale }: ProjectPagerProps) {
  const t = useTranslations('projects');

  return (
    <nav
      aria-label={`${t('previousProject')} / ${t('nextProject')}`}
      className="grid grid-cols-1 gap-4 border-t border-hairline pt-8 sm:grid-cols-2"
    >
      {prev ? (
        <Link href={`/projects/${prev.slug}`} className={PAGER_LINK_CLASS}>
          <span className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{t('previousProject')}</span>
          </span>
          <span className="text-base font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
            {prev.locales[locale].title}
          </span>
        </Link>
      ) : (
        <div aria-hidden="true" className="hidden sm:block" />
      )}

      {next ? (
        <Link
          href={`/projects/${next.slug}`}
          className={cn(PAGER_LINK_CLASS, 'sm:items-end sm:text-right')}
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase">
            <span>{t('nextProject')}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
            {next.locales[locale].title}
          </span>
        </Link>
      ) : (
        <div aria-hidden="true" className="hidden sm:block" />
      )}
    </nav>
  );
}
