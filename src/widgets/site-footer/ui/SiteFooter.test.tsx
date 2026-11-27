import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { SiteFooter } from './SiteFooter';

describe('SiteFooter & KyivClock', () => {
  const originalMatchMedia = window.matchMedia;
  const originalScrollTo = window.scrollTo;

  beforeEach(() => {
    window.scrollTo = vi.fn();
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
  });

  it('renders location, copyright year, and post-mount Kyiv time with tabular-nums', async () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteFooter year={2026} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText(enMessages.footer.location)).toBeTruthy();
    expect(screen.getByText('© 2026 Nazarii Lesniak')).toBeTruthy();

    const timeEl = document.querySelector('time');
    expect(timeEl?.className).toContain('tabular-nums');
    expect(timeEl?.className).toContain('min-w-[5ch]');

    await waitFor(() => {
      expect(timeEl?.textContent).toMatch(/^\d{2}:\d{2}$/);
    });
  });

  it('scrolls to top respecting prefers-reduced-motion', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteFooter year={2026} />
      </NextIntlClientProvider>,
    );

    const backBtn = screen.getByRole('button', { name: enMessages.footer.backToTop });
    fireEvent.click(backBtn);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    window.matchMedia = vi.fn(() => ({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
    })) as unknown as typeof window.matchMedia;

    fireEvent.click(backBtn);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});
