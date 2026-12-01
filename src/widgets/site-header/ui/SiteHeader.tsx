'use client';

import { useTranslations } from 'next-intl';
import { type MouseEvent, useEffect, useId, useRef, useState } from 'react';
import { LocaleSwitcher } from '@/features/locale-switcher';
import { ThemeSwitcher } from '@/features/theme-switcher';
import { Link, usePathname } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { scrollToSection, scrollToTop } from '@/shared/lib/smoothScroll';
import { useActiveSection } from '@/shared/lib/useActiveSection';
import { useSlidingIndicator } from '@/shared/lib/useSlidingIndicator';
import { Button } from '@/shared/ui';
import { AnimatedMenuIcon } from './AnimatedMenuIcon';
import { MobileNavDrawer, type MobileNavItem } from './MobileNavDrawer';

const NAV_ROUTES = [
  { href: '/#projects', sectionId: 'projects', key: 'projects' },
  { href: '/#stack', sectionId: 'stack', key: 'stack' },
  { href: '/#contact', sectionId: 'contact', key: 'contact' },
] as const;

const SECTION_IDS = NAV_ROUTES.map((route) => route.sectionId);

export function SiteHeader() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const drawerId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [restingLink, setRestingLink] = useState<HTMLAnchorElement | null>(null);

  const activeSection = useActiveSection(SECTION_IDS, pathname);

  useEffect(() => {
    setRestingLink(activeSection ? (linkRefs.current[activeSection] ?? null) : null);
  }, [activeSection]);

  const { indicatorStyle, indicatorVisible, handleItemEnter, handleContainerLeave } =
    useSlidingIndicator(navRef, restingLink);

  const navItems: MobileNavItem[] = NAV_ROUTES.map(({ href, sectionId, key }) => ({
    href,
    sectionId,
    label: t(key),
  }));

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (scrollToSection(sectionId)) {
      event.preventDefault();
    }
  };

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    if (pathname === '/') {
      event.preventDefault();
      scrollToTop();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-accent focus:bg-surface focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:tracking-wider focus:text-ink focus:uppercase"
      >
        {t('skipToContent')}
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          onClick={handleLogoClick}
          aria-label={t('homeAria')}
          className="logo-neon-ignite inline-flex shrink-0 items-center border border-hairline-strong bg-surface px-3 py-1.5 font-mono text-sm font-semibold tracking-wider transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          NL.dev
        </Link>

        <nav
          ref={navRef}
          aria-label={t('primaryNavAria')}
          onPointerLeave={handleContainerLeave}
          className="relative hidden items-center md:flex"
        >
          <span
            aria-hidden="true"
            style={indicatorStyle}
            className="pointer-events-none absolute inset-y-0 left-0 border-b-2 border-accent bg-accent-tint transition-[transform,width,opacity] ease-out forced-colors:border-[Highlight]"
          />
          {navItems.map((item) => {
            const isActive = activeSection === item.sectionId;
            return (
              <Link
                key={item.href}
                ref={(el) => {
                  linkRefs.current[item.sectionId] = el;
                }}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => handleNavClick(event, item.sectionId)}
                onPointerEnter={(event) => handleItemEnter(event.currentTarget)}
                onFocus={(event) => handleItemEnter(event.currentTarget)}
                onBlur={handleContainerLeave}
                className={cn(
                  'relative z-10 min-w-26 px-3.5 py-2.5 text-center font-mono text-[13px] font-medium tracking-wider uppercase transition-colors hover:text-ink focus-visible:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                  isActive ? 'text-accent forced-colors:text-[Highlight]' : 'text-muted',
                  isActive &&
                    !indicatorVisible &&
                    "after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-accent after:content-[''] forced-colors:after:border-[Highlight]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LocaleSwitcher />
          <ThemeSwitcher />
          <Button
            ref={triggerRef}
            variant="outline"
            size="icon"
            className="size-9 md:hidden"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            aria-label={drawerOpen ? t('menuClose') : t('menuOpen')}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <AnimatedMenuIcon open={drawerOpen} />
          </Button>
        </div>
      </div>

      <MobileNavDrawer
        id={drawerId}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        triggerRef={triggerRef}
        items={navItems}
        activeSection={activeSection}
      />
    </header>
  );
}
