export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme-preference';

export function readStoredTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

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

export function getSystemIsDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function syncThemeFavicons(isDark: boolean): void {
  if (typeof document === 'undefined' || !document.head) return;
  const variant = isDark ? 'dark' : 'light';

  for (const link of document.head.querySelectorAll<HTMLLinkElement>(
    'link[rel="icon"]:not([data-theme-favicon])',
  )) {
    link.setAttribute('media', 'not all');
  }

  const targets = [
    { key: 'svg', type: 'image/svg+xml', href: `/icons/favicon-${variant}.svg` },
    {
      key: 'png',
      type: 'image/png',
      sizes: '32x32',
      href: `/icons/favicon-${variant}-32x32.png`,
    },
  ] as const;

  for (const target of targets) {
    let link = document.head.querySelector<HTMLLinkElement>(
      `link[data-theme-favicon="${target.key}"]`,
    );
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'icon');
      link.setAttribute('type', target.type);
      link.setAttribute('data-theme-favicon', target.key);
      if ('sizes' in target) {
        link.setAttribute('sizes', target.sizes);
      }
      document.head.appendChild(link);
    }
    link.setAttribute('href', target.href);
  }
}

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
  syncThemeFavicons(isDark);
}

/** Must run synchronously before hydration to prevent dark/light FOUC and keep favicons synced. */
export function buildThemeInitScript(): string {
  return `(function(){try{var k='${THEME_STORAGE_KEY}',v=null;try{v=localStorage.getItem(k)}catch(e){}var p=v==='light'||v==='dark'?v:'system',s=!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches),d=p==='dark'||(p==='system'&&s);document.documentElement.classList.toggle('dark',d);var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content',p==='system'?'light dark':p);var h=document.head;if(h){var f=d?'dark':'light',st=h.querySelectorAll('link[rel="icon"]:not([data-theme-favicon])');for(var i=0;i<st.length;i++)st[i].setAttribute('media','not all');var items=[['svg','image/svg+xml','','/icons/favicon-'+f+'.svg'],['png','image/png','32x32','/icons/favicon-'+f+'-32x32.png']];for(var j=0;j<items.length;j++){var it=items[j],el=h.querySelector('link[data-theme-favicon="'+it[0]+'"]');if(!el){el=document.createElement('link');el.setAttribute('rel','icon');el.setAttribute('type',it[1]);el.setAttribute('data-theme-favicon',it[0]);if(it[2])el.setAttribute('sizes',it[2]);h.appendChild(el)}el.setAttribute('href',it[3])}}}catch(e){}})();`;
}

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
