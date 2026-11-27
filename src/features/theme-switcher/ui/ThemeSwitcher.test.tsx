import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { THEME_STORAGE_KEY } from '../model/theme';
import { ThemeSwitcher } from './ThemeSwitcher';

type MediaListener = (event: MediaQueryListEvent) => void;

function installMatchMediaMock(initialDark = false) {
  let matchesDark = initialDark;
  const listeners = new Set<MediaListener>();

  window.matchMedia = vi.fn((query: string) => ({
    get matches() {
      return query === '(prefers-color-scheme: dark)' ? matchesDark : false;
    },
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (query === '(prefers-color-scheme: dark)' && typeof listener === 'function') {
        listeners.add(listener as MediaListener);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === 'function') {
        listeners.delete(listener as MediaListener);
      }
    },
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;

  return {
    emitSystemDarkChange(nextDark: boolean) {
      matchesDark = nextDark;
      const event = {
        matches: nextDark,
        media: '(prefers-color-scheme: dark)',
      } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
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

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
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

    media.emitSystemDarkChange(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    media.emitSystemDarkChange(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(systemBtn);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    media.emitSystemDarkChange(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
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
});
