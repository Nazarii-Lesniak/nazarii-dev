import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

  it('renders skip link, NL.dev wordmark, anchor links without CV button, and smooth-scrolls when section exists', () => {
    const scrollIntoViewMock = vi.fn();
    const targetSection = document.createElement('section');
    targetSection.id = 'projects';
    targetSection.scrollIntoView = scrollIntoViewMock;
    document.body.appendChild(targetSection);

    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const skip = screen.getByRole('link', { name: enMessages.nav.skipToContent });
    expect(skip.getAttribute('href')).toBe('#main-content');

    const homeLink = screen.getByRole('link', { name: enMessages.nav.homeAria });
    expect(homeLink.textContent).toBe('NL.dev');
    expect(screen.queryByText('Nazarii Lesniak')).toBeNull();
    expect(screen.queryByRole('link', { name: /^CV$/i })).toBeNull();

    const primaryNav = screen.getByRole('navigation', { name: enMessages.nav.primaryNavAria });
    expect(primaryNav).toBeTruthy();

    const projectsLink = screen.getByRole('link', { name: enMessages.nav.projects });
    expect(projectsLink.getAttribute('href')).toBe('/#projects');

    fireEvent.click(projectsLink);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    targetSection.remove();
  });

  it('tracks active section via scrollspy and clears active state above first section', () => {
    let projectsTop = 500;
    let stackTop = 1200;
    let contactTop = 1900;

    const projectsEl = document.createElement('section');
    projectsEl.id = 'projects';
    projectsEl.getBoundingClientRect = () => ({ top: projectsTop }) as DOMRect;

    const stackEl = document.createElement('section');
    stackEl.id = 'stack';
    stackEl.getBoundingClientRect = () => ({ top: stackTop }) as DOMRect;

    const contactEl = document.createElement('section');
    contactEl.id = 'contact';
    contactEl.getBoundingClientRect = () => ({ top: contactTop }) as DOMRect;

    document.body.append(projectsEl, stackEl, contactEl);

    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const projectsLink = screen.getByRole('link', { name: enMessages.nav.projects });
    const stackLink = screen.getByRole('link', { name: enMessages.nav.stack });
    const contactLink = screen.getByRole('link', { name: enMessages.nav.contact });

    expect(projectsLink.getAttribute('aria-current')).toBeNull();

    act(() => {
      projectsTop = 100;
      stackTop = 700;
      window.dispatchEvent(new Event('scroll'));
    });
    expect(projectsLink.getAttribute('aria-current')).toBe('location');
    expect(stackLink.getAttribute('aria-current')).toBeNull();

    act(() => {
      projectsTop = -500;
      stackTop = 120;
      contactTop = 800;
      window.dispatchEvent(new Event('scroll'));
    });
    expect(projectsLink.getAttribute('aria-current')).toBeNull();
    expect(stackLink.getAttribute('aria-current')).toBe('location');

    act(() => {
      projectsTop = 500;
      stackTop = 1200;
      contactTop = 1900;
      window.dispatchEvent(new Event('scroll'));
    });
    expect(projectsLink.getAttribute('aria-current')).toBeNull();
    expect(stackLink.getAttribute('aria-current')).toBeNull();
    expect(contactLink.getAttribute('aria-current')).toBeNull();

    projectsEl.remove();
    stackEl.remove();
    contactEl.remove();
  });

  it('opens mobile drawer, closes on Escape, and returns focus to the trigger button', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const openBtn = screen.getByRole('button', { name: enMessages.nav.menuOpen });
    expect(openBtn.getAttribute('aria-expanded')).toBe('false');
    expect(openBtn.querySelector('[data-open="false"]')).toBeTruthy();

    fireEvent.click(openBtn);
    expect(openBtn.getAttribute('aria-expanded')).toBe('true');
    expect(openBtn.querySelector('[data-open="true"]')).toBeTruthy();

    const dialog = screen.getByRole('dialog');
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(screen.getByRole('navigation', { name: enMessages.nav.mobileNavAria })).toBeTruthy();

    const closeBtn = within(dialog).getByRole('button', { name: enMessages.nav.menuClose });
    expect(closeBtn.querySelector('[data-open="true"]')).toBeTruthy();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(openBtn.getAttribute('aria-expanded')).toBe('false');
    expect(openBtn.querySelector('[data-open="false"]')).toBeTruthy();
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

  it('smooth-scrolls to top and clears hash on NL.dev logo click on home route while keeping modified clicks native', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');
    window.history.replaceState(null, '', '/#contact');

    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const homeLink = screen.getByRole('link', { name: enMessages.nav.homeAria });

    const normalClick = createEvent.click(homeLink, { button: 0 });
    fireEvent(homeLink, normalClick);
    expect(normalClick.defaultPrevented).toBe(true);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    expect(replaceStateSpy).toHaveBeenLastCalledWith(null, '', '/');

    scrollToSpy.mockClear();
    const ctrlClick = createEvent.click(homeLink, { button: 0, ctrlKey: true });
    fireEvent(homeLink, ctrlClick);
    expect(ctrlClick.defaultPrevented).toBe(false);
    expect(scrollToSpy).not.toHaveBeenCalled();

    window.matchMedia = vi.fn((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;

    fireEvent.click(homeLink);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});
