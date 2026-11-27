'use client';

import { cva } from 'class-variance-authority';
import { useLocale, useTranslations } from 'next-intl';
import { type AppLocale, routing, usePathname, useRouter } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { runWithViewTransition } from '@/shared/lib/viewTransition';

const localeSegmentVariants = cva(
  [
    'inline-flex h-8 w-10 items-center justify-center rounded-none cursor-pointer select-none',
    'font-mono text-xs font-medium tracking-wider uppercase transition-colors',
    'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-[Highlight]',
  ],
  {
    variants: {
      active: {
        true: 'bg-accent text-on-accent',
        false: 'bg-surface text-muted hover:bg-surface-hover hover:text-ink',
      },
    },
    defaultVariants: { active: false },
  },
);

/** Inline fixed-width segmented locale switcher (`UA | EN`) with zero layout shift. */
export function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations('localeSwitcher');
  const pathname = usePathname();
  const router = useRouter();

  const handleSelect = (nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    runWithViewTransition(() => {
      router.replace(pathname, { locale: nextLocale, scroll: false });
    });
  };

  return (
    <fieldset
      aria-label={t('label')}
      className="m-0 inline-flex min-w-0 items-center divide-x divide-hairline border border-hairline bg-surface p-0"
    >
      {routing.locales.map((itemLocale) => {
        const isActive = locale === itemLocale;
        return (
          <button
            key={itemLocale}
            type="button"
            lang={itemLocale}
            aria-pressed={isActive}
            onClick={() => handleSelect(itemLocale)}
            className={cn(localeSegmentVariants({ active: isActive }))}
          >
            {t(itemLocale)}
          </button>
        );
      })}
    </fieldset>
  );
}
