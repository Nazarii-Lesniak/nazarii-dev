'use client';

import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds: readonly string[], pathname: string): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sectionKey = sectionIds.join(',');

  useEffect(() => {
    if (pathname.startsWith('/projects')) {
      setActiveId('projects');
      return;
    }

    const ids = sectionKey ? sectionKey.split(',') : [];

    const resolveActive = () => {
      if (typeof document === 'undefined' || ids.length === 0) {
        setActiveId(null);
        return;
      }

      const elements = ids
        .map((id) => ({ id, el: document.getElementById(id) }))
        .filter((entry): entry is { id: string; el: HTMLElement } => entry.el !== null);

      if (elements.length === 0) {
        setActiveId(null);
        return;
      }

      const docEl = document.documentElement;
      const atBottom =
        window.innerHeight > 0 &&
        docEl.scrollHeight > window.innerHeight &&
        window.scrollY + window.innerHeight >= docEl.scrollHeight - 24;

      if (atBottom) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }

      const activationLine = Math.min(Math.max(window.innerHeight * 0.35, 140), 260);
      let current: string | null = null;

      for (const { id, el } of elements) {
        if (el.getBoundingClientRect().top <= activationLine) {
          current = id;
        }
      }

      setActiveId(current);
    };

    resolveActive();

    window.addEventListener('scroll', resolveActive, { passive: true });
    window.addEventListener('resize', resolveActive, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(resolveActive, {
        rootMargin: '-25% 0px -55% 0px',
        threshold: 0,
      });
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener('scroll', resolveActive);
      window.removeEventListener('resize', resolveActive);
      observer?.disconnect();
    };
  }, [pathname, sectionKey]);

  return activeId;
}
