import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { SiteFooter } from './SiteFooter';

describe('SiteFooter & ScrollToTopButton', () => {
  const originalMatchMedia = window.matchMedia;
  const originalScrollTo = window.scrollTo;
  const originalScrollY = window.scrollY;

  beforeEach(() => {
    window.scrollTo = vi.fn();
    Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: 0 });
    window.matchMedia = vi.fn(() => ({
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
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
    window.scrollTo = originalScrollTo;
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: originalScrollY,
    });
  });

  it('renders location and copyright without time display', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteFooter year={2026} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText(enMessages.footer.location)).toBeTruthy();
    expect(screen.getByText('© 2026 Nazarii Lesniak')).toBeTruthy();
    expect(container.querySelector('time')).toBeNull();
  });

  it('reveals fixed ScrollToTopButton after #projects begins and scrolls to top smoothly', () => {
    const projectsEl = document.createElement('section');
    projectsEl.id = 'projects';
    Object.defineProperty(projectsEl, 'offsetTop', { configurable: true, value: 600 });
    document.body.appendChild(projectsEl);

    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteFooter year={2026} />
      </NextIntlClientProvider>,
    );

    const backBtn = container.querySelector('button') as HTMLButtonElement;
    expect(backBtn).toBeTruthy();
    expect(backBtn.getAttribute('aria-hidden')).toBe('true');

    act(() => {
      Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: 540 });
      window.dispatchEvent(new Event('scroll'));
    });

    const visibleBtn = screen.getByRole('button', { name: enMessages.footer.backToTop });
    expect(visibleBtn.getAttribute('aria-hidden')).toBe('false');
    fireEvent.click(visibleBtn);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    window.matchMedia = vi.fn(() => ({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
    })) as unknown as typeof window.matchMedia;

    fireEvent.click(visibleBtn);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });

    projectsEl.remove();
  });
});
