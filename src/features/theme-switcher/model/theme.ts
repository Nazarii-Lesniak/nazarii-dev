/** Supported 3-state color theme preference. */
export type ThemePreference = 'system' | 'light' | 'dark';

/** LocalStorage key persisting an explicit user theme override. */
export const THEME_STORAGE_KEY = 'theme-preference';

/** Safely reads the stored theme override, defaulting to `'system'` on missing, invalid, or blocked storage. */
export function readStoredTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

/** Safely persists an explicit override or clears storage when returning to `'system'`. */
export function writeStoredTheme(pref: ThemePreference): void {
  if (typeof window === 'undefined') return;
  try {
    if (pref === 'system') {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, pref);
    }
  } catch {
    // Ignore storage restrictions (e.g., private browsing or blocked site data).
  }
}

/** Returns whether the host OS currently prefers dark mode. */
export function getSystemIsDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Synchronizes root `.dark` class and `<meta name="color-scheme">` for the active preference. */
export function applyThemeToDocument(pref: ThemePreference, systemIsDark: boolean): void {
  if (typeof document === 'undefined') return;
  const isDark = pref === 'dark' || (pref === 'system' && systemIsDark);
  document.documentElement.classList.toggle('dark', isDark);

  const colorScheme = pref === 'system' ? 'light dark' : pref;
  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta && document.head) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'color-scheme');
    document.head.appendChild(meta);
  }
  meta?.setAttribute('content', colorScheme);
}

/** Builds the synchronous zero-FOUC inline script placed immediately after `<meta name="color-scheme">`. */
export function buildThemeInitScript(): string {
  return `(function(){try{var k='${THEME_STORAGE_KEY}',v=null;try{v=localStorage.getItem(k)}catch(e){}var p=v==='light'||v==='dark'?v:'system',s=!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches),d=p==='dark'||(p==='system'&&s);document.documentElement.classList.toggle('dark',d);var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content',p==='system'?'light dark':p)}catch(e){}})();`;
}

/** Subscribes to OS color-scheme changes and cross-tab `storage` updates for theme synchronization. */
export function subscribeToThemeChanges(handlers: {
  onMediaChange: (systemIsDark: boolean) => void;
  onStorageSync: (nextPref: ThemePreference, systemIsDark: boolean) => void;
}): () => void {
  if (typeof window === 'undefined') return () => {};

  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  const handleMedia = (event: MediaQueryListEvent) => {
    handlers.onMediaChange(event.matches);
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    handlers.onStorageSync(readStoredTheme(), mediaQuery?.matches ?? getSystemIsDark());
  };

  mediaQuery?.addEventListener?.('change', handleMedia);
  window.addEventListener('storage', handleStorage);
  return () => {
    mediaQuery?.removeEventListener?.('change', handleMedia);
    window.removeEventListener('storage', handleStorage);
  };
}
