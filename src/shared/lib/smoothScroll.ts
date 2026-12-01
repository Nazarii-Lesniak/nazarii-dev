function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function scrollToSection(sectionId: string): boolean {
  if (typeof document === 'undefined') {
    return false;
  }

  const target = document.getElementById(sectionId);
  if (!target) {
    return false;
  }

  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });

  if (typeof window !== 'undefined' && typeof window.history?.replaceState === 'function') {
    window.history.replaceState(null, '', `#${sectionId}`);
  }

  return true;
}

export function scrollToTop(): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });

  if (window.location.hash && typeof window.history?.replaceState === 'function') {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }
}
