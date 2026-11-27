'use client';

import { ArrowUp } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/shared/ui';
import { KyivClock } from './KyivClock';

export interface SiteFooterProps {
  year?: number;
}

/** Compact architectural footer with Ukraine location, Kyiv clock, copyright, and Back-to-Top action. */
export function SiteFooter({ year }: SiteFooterProps) {
  const locale = useLocale();
  const t = useTranslations('footer');
  const displayYear = year ?? new Date().getFullYear();

  const handleBackToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="border-t border-hairline bg-surface/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
          <span suppressHydrationWarning>{t('copyright', { year: displayYear })}</span>
          <span aria-hidden="true" className="text-hairline-strong">
            /
          </span>
          <span>{t('location')}</span>
          <span aria-hidden="true" className="text-hairline-strong">
            /
          </span>
          <KyivClock label={t('kyivTimeLabel')} locale={locale} />
        </div>

        <Button variant="outline" size="sm" onClick={handleBackToTop}>
          <ArrowUp className="size-3.5" aria-hidden="true" />
          <span>{t('backToTop')}</span>
        </Button>
      </div>
    </footer>
  );
}
