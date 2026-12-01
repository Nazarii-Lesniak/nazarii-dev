import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { THEME_STORAGE_KEY } from '../model/theme';
import { ThemeSwitcher } from './ThemeSwitcher';

type MediaListener = (event: MediaQueryListEvent) => void;
const DARK_QUERY = '(prefers-color-scheme: dark)';

function installMatchMediaMock(initialDark = false) {
  let matchesDark = initialDark;
  const listeners = new Set<MediaListener>();
  window.matchMedia = vi.fn((query: string) => ({
    get matches() {
      return query === DARK_QUERY ? matchesDark : false;
    },
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_t: string, l: EventListenerOrEventListenerObject) => {
      if (query === DARK_QUERY && typeof l === 'function') listeners.add(l as MediaListener);
    },
    removeEventListener: (_t: string, l: EventListenerOrEventListenerObject) => {
      if (typeof l === 'function') listeners.delete(l as MediaListener);
    },
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  return {
    emitSystemDarkChange(nextDark: boolean) {
      matchesDark = nextDark;
      const event = { matches: nextDark, media: DARK_QUERY } as MediaQueryListEvent;
      for (const listener of listeners) listener(event);
    },
  };
}

function renderThemeSwitcher() {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <ThemeSwitcher />
    </NextIntlClientProvider>,
  );
}

describe('ThemeSwitcher', () => {
  const originalMatchMedia = window.matchMedia;
  const originalStartViewTransition = document.startViewTransition;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: originalStartViewTransition,
    });
  });

  it('renders a 3-button inline segmented group without dropdowns', () => {
    installMatchMediaMock(false);
    renderThemeSwitcher();

    const group = screen.getByRole('group', { name: enMessages.theme.groupLabel });
    expect(group).toBeTruthy();
    expect(group.querySelector('select')).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('switches themes, updates meta + .dark, and keeps explicit override on OS change', async () => {
    const media = installMatchMediaMock(false);
    renderThemeSwitcher();

    const systemBtn = screen.getByRole('button', { name: enMessages.theme.system });
    const darkBtn = screen.getByRole('button', { name: enMessages.theme.dark });

    await waitFor(() => {
      expect(systemBtn.getAttribute('aria-pressed')).toBe('true');
    });

    fireEvent.click(darkBtn);
    expect(darkBtn.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark',
    );
    expect(
      document.head.querySelector('link[data-theme-favicon="svg"]')?.getAttribute('href'),
    ).toBe('/icons/favicon-dark.svg');

    media.emitSystemDarkChange(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    media.emitSystemDarkChange(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(systemBtn);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(
      document.head.querySelector('link[data-theme-favicon="svg"]')?.getAttribute('href'),
    ).toBe('/icons/favicon-light.svg');

    media.emitSystemDarkChange(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(
      document.head.querySelector('link[data-theme-favicon="svg"]')?.getAttribute('href'),
    ).toBe('/icons/favicon-dark.svg');
  });

  it('syncs theme across tabs on window storage events', async () => {
    installMatchMediaMock(false);
    renderThemeSwitcher();

    const lightBtn = screen.getByRole('button', { name: enMessages.theme.light });
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    window.dispatchEvent(
      new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'light' }),
    );

    await waitFor(() => {
      expect(lightBtn.getAttribute('aria-pressed')).toBe('true');
    });
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light',
    );
  });

  it('flushes React state synchronously inside startViewTransition callback', () => {
    installMatchMediaMock(false);
    renderThemeSwitcher();
    const darkBtn = screen.getByRole('button', { name: enMessages.theme.dark });
    let pressedInsideTransition: string | null = null;
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: vi.fn((update: () => void) => {
        update();
        pressedInsideTransition = darkBtn.getAttribute('aria-pressed');
        return { finished: Promise.resolve() };
      }),
    });

    fireEvent.click(darkBtn);
    expect(pressedInsideTransition).toBe('true');
  });
});
