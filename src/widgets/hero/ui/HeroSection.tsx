'use client';

import { ArrowRight, FileText, Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { type CanvasLogoId, getNextCanvasLogoId } from '@/entities/tech-stack';
import { LogoSelectorBar, ParticleLogoCanvas } from '@/features/particle-logo-switcher';
import { PROFILE } from '@/shared/config';
import { Link } from '@/shared/i18n';
import { Button, buttonVariants } from '@/shared/ui';
import { BuildsTicker } from './BuildsTicker';
import { SocialLinks } from './SocialLinks';

/**
 * Asymmetric two-column Hero section pairing identity, capability ticker, and primary actions
 * with the interactive 5-logo particle canvas and WCAG 2.2.2 Pause/Play control.
 */
export function HeroSection() {
  const t = useTranslations('hero');
  const [activeLogoId, setActiveLogoId] = useState<CanvasLogoId>('typescript');
  const [isPaused, setIsPaused] = useState(false);

  return (
    <section
      style={{ backgroundImage: 'var(--hero-ambient-glow)' }}
      className="border-b border-hairline"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div className="flex flex-col items-start gap-6">
          <div className="flex flex-col gap-3">
            <p className="font-mono text-xs font-medium tracking-[0.2em] text-accent uppercase">
              {t('role')}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {t('name')}
            </h1>
          </div>

          <BuildsTicker isPaused={isPaused} />

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">{t('intro')}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/#projects" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <span>{t('viewProjects')}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <a
              href={PROFILE.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              <FileText className="size-4" aria-hidden="true" />
              <span>{t('downloadCv')}</span>
            </a>

            <SocialLinks />
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPaused((prev) => !prev)}
            className="border border-hairline bg-surface/60 text-muted hover:text-ink"
          >
            {isPaused ? (
              <Play className="size-3.5" aria-hidden="true" />
            ) : (
              <Pause className="size-3.5" aria-hidden="true" />
            )}
            <span>{isPaused ? t('resumeMotion') : t('pauseMotion')}</span>
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          <ParticleLogoCanvas
            activeId={activeLogoId}
            onCycle={() => setActiveLogoId((prev) => getNextCanvasLogoId(prev))}
            isPaused={isPaused}
          />
          <LogoSelectorBar activeId={activeLogoId} onSelect={setActiveLogoId} />
        </div>
      </div>
    </section>
  );
}
