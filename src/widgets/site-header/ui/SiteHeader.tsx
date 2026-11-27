'use client';

import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState } from 'react';
import { LocaleSwitcher } from '@/features/locale-switcher';
import { ThemeSwitcher } from '@/features/theme-switcher';
import { PROFILE } from '@/shared/config';
import { Link } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { Button, buttonVariants } from '@/shared/ui';
import { MobileNavDrawer, type MobileNavItem } from './MobileNavDrawer';

const NAV_ROUTES = [
  { href: '/#projects', key: 'projects' },
  { href: '/#stack', key: 'stack' },
  { href: '/#contact', key: 'contact' },
] as const;

/** Sticky architectural header with skip link, stable-width navigation, and inline switchers. */
export function SiteHeader() {
  const t = useTranslations('nav');
  const drawerId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: MobileNavItem[] = NAV_ROUTES.map(({ href, key }) => ({
    href,
    label: t(key),
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-accent focus:bg-surface focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:tracking-wider focus:text-ink focus:uppercase"
      >
        {t('skipToContent')}
      </a>

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={t('homeAria')}
          className="inline-flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="inline-flex size-8 items-center justify-center border border-hairline-strong bg-surface font-mono text-xs font-semibold tracking-wider text-ink">
            NL
          </span>
          <span className="hidden font-mono text-xs font-medium tracking-wider text-ink uppercase sm:inline">
            {PROFILE.name}
          </span>
        </Link>

        <nav aria-label={t('primaryNavAria')} className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-w-22 px-2 py-1.5 text-center font-mono text-xs font-medium tracking-wider text-muted uppercase transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={PROFILE.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'hidden h-8 min-h-8 px-3 md:inline-flex',
            )}
          >
            {t('cv')}
          </a>
          <LocaleSwitcher />
          <ThemeSwitcher />
          <Button
            ref={triggerRef}
            variant="outline"
            size="icon"
            className="size-8 md:hidden"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            aria-label={drawerOpen ? t('menuClose') : t('menuOpen')}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <Menu className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <MobileNavDrawer
        id={drawerId}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        triggerRef={triggerRef}
        items={navItems}
      />
    </header>
  );
}
