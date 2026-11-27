'use client';

import { cva } from 'class-variance-authority';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '@/shared/lib/cn';
import { runWithViewTransition } from '@/shared/lib/viewTransition';
import {
  applyThemeToDocument,
  getSystemIsDark,
  readStoredTheme,
  subscribeToThemeChanges,
  type ThemePreference,
  writeStoredTheme,
} from '../model/theme';

const themeSegmentVariants = cva(
  'inline-flex h-8 w-8 items-center justify-center rounded-none cursor-pointer select-none transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-[Highlight]',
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

const THEME_OPTIONS = [
  { id: 'system', Icon: Monitor },
  { id: 'light', Icon: Sun },
  { id: 'dark', Icon: Moon },
] as const;

/** Inline 3-state segmented theme switcher (System / Light / Dark) with cross-tab and OS sync. */
export function ThemeSwitcher() {
  const t = useTranslations('theme');
  const [preference, setPreference] = useState<ThemePreference | null>(null);
  const prefRef = useRef<ThemePreference | null>(null);

  useEffect(() => {
    const initial = readStoredTheme();
    prefRef.current = initial;
    setPreference(initial);
    applyThemeToDocument(initial, getSystemIsDark());

    return subscribeToThemeChanges({
      onMediaChange: (systemIsDark) => {
        if ((prefRef.current ?? readStoredTheme()) === 'system') {
          applyThemeToDocument('system', systemIsDark);
        }
      },
      onStorageSync: (next, systemIsDark) => {
        prefRef.current = next;
        setPreference(next);
        applyThemeToDocument(next, systemIsDark);
      },
    });
  }, []);

  const handleSelect = (next: ThemePreference) => {
    if (next === preference) return;
    runWithViewTransition(() => {
      prefRef.current = next;
      writeStoredTheme(next);
      applyThemeToDocument(next, getSystemIsDark());
      flushSync(() => {
        setPreference(next);
      });
    });
  };

  return (
    <fieldset
      aria-label={t('groupLabel')}
      className="m-0 inline-flex min-w-0 items-center divide-x divide-hairline border border-hairline bg-surface p-0"
    >
      {THEME_OPTIONS.map(({ id, Icon }) => {
        const isActive = preference === id;
        return (
          <button
            key={id}
            type="button"
            aria-label={t(id)}
            aria-pressed={isActive}
            onClick={() => handleSelect(id)}
            className={cn(themeSegmentVariants({ active: isActive }))}
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </fieldset>
  );
}
