'use client';

import { ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui';

export function ScrollToTopButton() {
  const t = useTranslations('footer');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        const triggerY = Math.max(0, projectsSection.offsetTop - 80);
        setVisible(window.scrollY >= triggerY);
      } else {
        setVisible(window.scrollY >= 320);
      }
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  const handleClick = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleClick}
      aria-label={t('backToTop')}
      title={t('backToTop')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        'fixed right-4 bottom-4 z-30 size-10 bg-surface/90 shadow-sm backdrop-blur-xs transition-[opacity,transform,border-color,background-color] duration-250 ease-out motion-reduce:transition-none sm:right-6 sm:bottom-6',
        visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-3 opacity-0',
      )}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </Button>
  );
}
