'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/shared/lib/usePrefersReducedMotion';

const TICKER_INTERVAL_MS = 2600;

export interface BuildsTickerProps {
  isPaused: boolean;
}

/**
 * Monospace rotating capability ticker with compositor-only transitions (`opacity` + `translateY`),
 * stable reserved dimensions, and freeze support for Pause and `prefers-reduced-motion`.
 */
export function BuildsTicker({ isPaused }: BuildsTickerProps) {
  const t = useTranslations('hero');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);

  const rawItems = t.raw('buildsItems');
  const items = Array.isArray(rawItems)
    ? rawItems.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  useEffect(() => {
    if (isPaused || prefersReducedMotion || items.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, TICKER_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPaused, items.length, prefersReducedMotion]);

  const activeItem =
    items.length === 0 ? '' : items[prefersReducedMotion ? 0 : index % items.length];

  return (
    <div className="inline-flex min-h-8 items-center gap-2.5 border border-hairline bg-surface/85 px-3 py-1 font-mono text-xs font-medium tracking-wider uppercase sm:text-sm">
      <span className="shrink-0 text-muted">{t('buildsPrefix')}</span>
      <span className="relative inline-flex min-h-5 min-w-[16ch] items-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={activeItem}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block text-accent"
          >
            {activeItem}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  );
}
