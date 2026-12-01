import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyThemeToDocument,
  buildThemeInitScript,
  readStoredTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
  writeStoredTheme,
} from '@/features/theme-switcher/model/theme';
import { runWithViewTransition } from '@/shared/lib/viewTransition';

function mockMatchMedia(matchesMap: Record<string, boolean>) {
  return vi.fn((query: string) => ({
    matches: Boolean(matchesMap[query]),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe('theme model', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
    window.matchMedia = mockMatchMedia({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
  });

  describe('readStoredTheme', () => {
    it('returns system when storage is empty', () => {
      expect(readStoredTheme()).toBe('system');
    });

    it('returns stored light or dark preference', () => {
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      expect(readStoredTheme()).toBe('dark');

      localStorage.setItem(THEME_STORAGE_KEY, 'light');
      expect(readStoredTheme()).toBe('light');
    });

    it('returns system when stored value is invalid', () => {
      localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
      expect(readStoredTheme()).toBe('system');
    });

    it('returns system when localStorage.getItem throws SecurityError', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('Blocked by privacy settings', 'SecurityError');
      });

      expect(readStoredTheme()).toBe('system');
    });
  });

  describe('writeStoredTheme', () => {
    it('persists explicit overrides and removes storage key for system', () => {
      writeStoredTheme('dark');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

      writeStoredTheme('light');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

      writeStoredTheme('system');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    });

    it('does not throw when storage writes throw SecurityError', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Blocked', 'SecurityError');
      });
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new DOMException('Blocked', 'SecurityError');
      });

      expect(() => writeStoredTheme('dark')).not.toThrow();
      expect(() => writeStoredTheme('system')).not.toThrow();
    });
  });

  describe('applyThemeToDocument', () => {
    it.each<[ThemePreference, boolean, string, boolean, string]>([
      ['system', false, 'light dark', false, 'light'],
      ['system', true, 'light dark', true, 'dark'],
      ['light', false, 'light', false, 'light'],
      ['light', true, 'light', false, 'light'],
      ['dark', false, 'dark', true, 'dark'],
      ['dark', true, 'dark', true, 'dark'],
    ])(
      'sets color-scheme, .dark, and theme favicons accurately for pref=%s systemIsDark=%s',
      (pref, systemIsDark, expectedScheme, expectedDarkClass, expectedVariant) => {
        document.head.innerHTML =
          '<meta name="color-scheme" content="light dark"><link rel="icon" href="/icons/favicon-light.svg" media="(prefers-color-scheme: light)">';
        applyThemeToDocument(pref, systemIsDark);

        const meta = document.querySelector('meta[name="color-scheme"]');
        expect(meta?.getAttribute('content')).toBe(expectedScheme);
        expect(document.documentElement.classList.contains('dark')).toBe(expectedDarkClass);
        expect(
          document.head
            .querySelector('link[rel="icon"]:not([data-theme-favicon])')
            ?.getAttribute('media'),
        ).toBe('not all');
        expect(
          document.head.querySelector('link[data-theme-favicon="svg"]')?.getAttribute('href'),
        ).toBe(`/icons/favicon-${expectedVariant}.svg`);
        expect(
          document.head.querySelector('link[data-theme-favicon="png"]')?.getAttribute('href'),
        ).toBe(`/icons/favicon-${expectedVariant}-32x32.png`);
      },
    );

    it('never deletes explicit dark or light storage preference when OS preference matches it', () => {
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      applyThemeToDocument('dark', true);
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

      localStorage.setItem(THEME_STORAGE_KEY, 'light');
      applyThemeToDocument('light', false);
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    });
  });

  describe('buildThemeInitScript', () => {
    it('applies stored override and preserves explicit dark preference when OS is dark', () => {
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      window.matchMedia = mockMatchMedia({ '(prefers-color-scheme: dark)': true });

      const executeScript = new Function(buildThemeInitScript());
      executeScript();

      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
        'dark',
      );
      expect(
        document.head.querySelector('link[data-theme-favicon="svg"]')?.getAttribute('href'),
      ).toBe('/icons/favicon-dark.svg');
      expect(
        document.head.querySelector('link[data-theme-favicon="png"]')?.getAttribute('href'),
      ).toBe('/icons/favicon-dark-32x32.png');
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    });

    it('follows system preference without throwing when localStorage throws', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('Blocked', 'SecurityError');
      });
      window.matchMedia = mockMatchMedia({ '(prefers-color-scheme: dark)': true });

      const executeScript = new Function(buildThemeInitScript());
      expect(() => executeScript()).not.toThrow();

      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
        'light dark',
      );
    });
  });
});

describe('runWithViewTransition', () => {
  const originalMatchMedia = window.matchMedia;
  const originalStartViewTransition = document.startViewTransition;

  beforeEach(() => {
    window.matchMedia = mockMatchMedia({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: originalStartViewTransition,
    });
  });

  it('calls update and onFinish immediately when startViewTransition is unavailable', () => {
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const update = vi.fn();
    const onFinish = vi.fn();

    expect(() => runWithViewTransition(update, { onFinish })).not.toThrow();
    expect(update).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('skips startViewTransition when prefers-reduced-motion: reduce matches', () => {
    window.matchMedia = mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const startViewTransition = vi.fn();
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: startViewTransition,
    });

    const update = vi.fn();
    const onFinish = vi.fn();

    runWithViewTransition(update, { onFinish });

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('uses document.startViewTransition when available and motion is allowed', async () => {
    let resolveFinished!: () => void;
    const finished = new Promise<void>((resolve) => {
      resolveFinished = resolve;
    });

    const startViewTransition = vi.fn((callback: () => void) => {
      callback();
      return {
        finished,
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        skipTransition: vi.fn(),
        types: new Set<string>(),
      };
    });

    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: startViewTransition,
    });

    const update = vi.fn();
    const onFinish = vi.fn();

    runWithViewTransition(update, { onFinish });

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(onFinish).not.toHaveBeenCalled();

    resolveFinished();
    await finished;
    await Promise.resolve();

    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
