'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/shared/lib/usePrefersReducedMotion';

const TYPE_CHAR_MS = 65;
const DELETE_CHAR_MS = 35;
const HOLD_FULL_MS = 1600;
const PAUSE_EMPTY_MS = 220;

export interface BuildsTickerProps {
  isPaused: boolean;
}

export function BuildsTicker({ isPaused }: BuildsTickerProps) {
  const t = useTranslations('hero');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const rawItems = t.raw('buildsItems');
  const items = Array.isArray(rawItems)
    ? rawItems.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  const currentWord = items.length === 0 ? '' : items[index % items.length];

  useEffect(() => {
    if (isPaused || prefersReducedMotion || items.length === 0) {
      return;
    }

    if (!isDeleting && charCount < currentWord.length) {
      const id = window.setTimeout(() => setCharCount((c) => c + 1), TYPE_CHAR_MS);
      return () => window.clearTimeout(id);
    }

    if (!isDeleting && charCount >= currentWord.length) {
      if (items.length <= 1) return;
      const id = window.setTimeout(() => setIsDeleting(true), HOLD_FULL_MS);
      return () => window.clearTimeout(id);
    }

    if (isDeleting && charCount > 0) {
      const id = window.setTimeout(() => setCharCount((c) => c - 1), DELETE_CHAR_MS);
      return () => window.clearTimeout(id);
    }

    const id = window.setTimeout(() => {
      setIsDeleting(false);
      setIndex((prev) => (prev + 1) % items.length);
    }, PAUSE_EMPTY_MS);
    return () => window.clearTimeout(id);
  }, [charCount, currentWord.length, isDeleting, isPaused, items.length, prefersReducedMotion]);

  const staticItem = items[0] ?? '';
  const typedText = currentWord.slice(0, charCount);

  return (
    <div className="inline-flex min-h-8 items-center gap-2.5 border border-hairline bg-surface/85 px-3 py-1 font-mono text-xs font-medium tracking-wider uppercase sm:text-sm">
      <span className="shrink-0 text-muted">{t('buildsPrefix')}</span>
      <span className="relative inline-flex min-h-5 min-w-[16ch] items-center overflow-hidden">
        {prefersReducedMotion ? (
          <span className="inline-block text-accent">{staticItem}</span>
        ) : (
          <span className="inline-flex items-center text-accent">
            <span>{typedText}</span>
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-accent"
            />
          </span>
        )}
      </span>
    </div>
  );
}
