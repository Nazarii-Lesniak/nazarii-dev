'use client';

import { useTranslations } from 'next-intl';
import { ScrollToTopButton } from './ScrollToTopButton';

export interface SiteFooterProps {
  year?: number;
}

export function SiteFooter({ year }: SiteFooterProps) {
  const t = useTranslations('footer');
  const displayYear = year ?? new Date().getFullYear();

  return (
    <footer className="border-t border-hairline bg-surface/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 pr-16 sm:px-6 md:pr-20">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
          <span suppressHydrationWarning>{t('copyright', { year: displayYear })}</span>
          <span aria-hidden="true" className="text-hairline-strong">
            /
          </span>
          <span>{t('location')}</span>
        </div>
      </div>

      <ScrollToTopButton />
    </footer>
  );
}
