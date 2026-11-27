'use client';

import { cva } from 'class-variance-authority';
import { useTranslations } from 'next-intl';
import { CANVAS_LOGOS, type CanvasLogoId } from '@/entities/tech-stack';
import { cn } from '@/shared/lib/cn';

const logoSegmentVariants = cva(
  [
    'inline-flex min-h-9 flex-auto items-center justify-center rounded-none px-2 py-1.5',
    'font-mono text-[11px] font-medium tracking-wider uppercase sm:text-xs',
    'cursor-pointer select-none transition-colors',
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

export interface LogoSelectorBarProps {
  activeId: CanvasLogoId;
  onSelect: (id: CanvasLogoId) => void;
}

/** Sharp 0px-radius segmented selector bar for the 5 approved Hero tech logos. */
export function LogoSelectorBar({ activeId, onSelect }: LogoSelectorBarProps) {
  const t = useTranslations('hero');

  return (
    <fieldset
      aria-label={t('sceneSelectorAria')}
      className="m-0 flex w-full min-w-0 divide-x divide-hairline border border-hairline bg-surface p-0"
    >
      {CANVAS_LOGOS.map((logo) => {
        const isActive = logo.id === activeId;
        return (
          <button
            key={logo.id}
            type="button"
            aria-pressed={isActive}
            aria-description={logo.shortLabel !== logo.label ? logo.label : undefined}
            onClick={() => onSelect(logo.id)}
            className={cn(logoSegmentVariants({ active: isActive }))}
          >
            {logo.shortLabel}
          </button>
        );
      })}
    </fieldset>
  );
}
