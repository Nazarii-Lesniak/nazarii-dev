import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE } from '@/shared/config';
import enMessages from '../../../../messages/en.json';
import { SiteHeader } from './SiteHeader';

vi.mock('@/shared/i18n', () => ({
  routing: { locales: ['uk', 'en'] as const, defaultLocale: 'uk' as const },
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => '/',
  useRouter: () => ({ replace: vi.fn() }),
}));

describe('SiteHeader & MobileNavDrawer', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.matchMedia = vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
  });

  it('renders skip link, wordmark, anchor links, and CV link', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const skip = screen.getByRole('link', { name: enMessages.nav.skipToContent });
    expect(skip.getAttribute('href')).toBe('#main-content');

    const primaryNav = screen.getByRole('navigation', { name: enMessages.nav.primaryNavAria });
    expect(primaryNav).toBeTruthy();

    const projectsLink = screen.getByRole('link', { name: enMessages.nav.projects });
    expect(projectsLink.getAttribute('href')).toBe('/#projects');

    const cvLink = screen.getByRole('link', { name: enMessages.nav.cv });
    expect(cvLink.getAttribute('href')).toBe(PROFILE.cvPath);
    expect(cvLink.getAttribute('target')).toBe('_blank');
  });

  it('opens mobile drawer, closes on Escape, and returns focus to the trigger button', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const openBtn = screen.getByRole('button', { name: enMessages.nav.menuOpen });
    fireEvent.click(openBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(screen.getByRole('navigation', { name: enMessages.nav.mobileNavAria })).toBeTruthy();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(openBtn);
  });

  it('closes mobile drawer when clicking the dialog backdrop', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const openBtn = screen.getByRole('button', { name: enMessages.nav.menuOpen });
    fireEvent.click(openBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(screen.getByRole('navigation', { name: enMessages.nav.mobileNavAria })).toBeTruthy();

    fireEvent.click(dialog);
    expect(dialog.hasAttribute('open')).toBe(false);
  });
});
