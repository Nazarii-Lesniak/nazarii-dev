'use client';

import { ArrowDown, Download, FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type MouseEvent, useState } from 'react';
import { type CanvasLogoId, getNextCanvasLogoId, getPrevCanvasLogoId } from '@/entities/tech-stack';
import {
  type CanvasConfig,
  CanvasControls,
  ParticleLogoCanvas,
} from '@/features/particle-logo-switcher';
import { PROFILE } from '@/shared/config';
import { Link } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { scrollToSection } from '@/shared/lib/smoothScroll';
import { buttonVariants } from '@/shared/ui';
import { BuildsTicker } from './BuildsTicker';

const DEFAULT_CANVAS_CONFIG: CanvasConfig = {
  radiusPct: 75,
  speedPct: 31,
  particleScale: 1,
  explosionPct: 50,
};

export interface HeroSectionProps {
  initialPaused?: boolean;
}

export function HeroSection({ initialPaused = false }: HeroSectionProps) {
  const t = useTranslations('hero');
  const [activeLogoId, setActiveLogoId] = useState<CanvasLogoId>('typescript');
  const [isPaused] = useState(initialPaused);
  const [canvasConfig, setCanvasConfig] = useState<CanvasConfig>(DEFAULT_CANVAS_CONFIG);

  const handleSectionScroll = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (scrollToSection(sectionId)) {
      event.preventDefault();
    }
  };

  return (
    <section className="flex min-h-[calc(100dvh-4rem)] items-center border-b border-hairline">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-12">
        <div className="flex flex-col items-start gap-5">
          <div className="flex flex-col gap-2">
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
            <Link
              href="/#projects"
              onClick={(event) => handleSectionScroll(event, 'projects')}
              className={buttonVariants({ variant: 'primary', size: 'md', trace: true })}
            >
              <span>{t('viewProjects')}</span>
              <ArrowDown className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/#contact"
              onClick={(event) => handleSectionScroll(event, 'contact')}
              className={buttonVariants({ variant: 'primary', size: 'md', trace: true })}
            >
              <span>{t('contactsLabel')}</span>
              <ArrowDown className="size-4" aria-hidden="true" />
            </Link>

            <div className="inline-flex items-stretch">
              <a
                href={PROFILE.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'md', trace: true }),
                  'hover:z-10 focus-visible:z-10',
                )}
              >
                <FileText className="size-4" aria-hidden="true" />
                <span>{t('previewCv')}</span>
              </a>
              <a
                href={PROFILE.cvPath}
                download={PROFILE.cvFileName}
                aria-label={t('downloadCvAria')}
                title={t('downloadCvAria')}
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'icon', trace: true }),
                  '-ml-px h-10 w-10 hover:z-10 focus-visible:z-10',
                )}
              >
                <Download className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <ParticleLogoCanvas
            activeId={activeLogoId}
            onPrev={() => setActiveLogoId((prev) => getPrevCanvasLogoId(prev))}
            onNext={() => setActiveLogoId((prev) => getNextCanvasLogoId(prev))}
            isPaused={isPaused}
            config={canvasConfig}
          />
          <CanvasControls config={canvasConfig} onChange={setCanvasConfig} />
        </div>
      </div>
    </section>
  );
}
