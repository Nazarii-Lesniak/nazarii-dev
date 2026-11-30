'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type MouseEvent, useRef } from 'react';
import { type CanvasLogoId, getCanvasLogoById } from '@/entities/tech-stack';
import { usePrefersReducedMotion } from '@/shared/lib/usePrefersReducedMotion';
import { BASE_PARTICLE_COUNT, useParticleCanvas } from '../model/useParticleCanvas';
import type { CanvasConfig } from './CanvasControls';

export interface ParticleLogoCanvasProps {
  activeId: CanvasLogoId;
  onPrev: () => void;
  onNext: () => void;
  isPaused: boolean;
  config: CanvasConfig;
}

export function ParticleLogoCanvas({
  activeId,
  onPrev,
  onNext,
  isPaused,
  config,
}: ParticleLogoCanvasProps) {
  const t = useTranslations('hero');
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const activeLogo = getCanvasLogoById(activeId);

  const pointerRadiusPx = (config.radiusPct / 75) * 88;
  const speedMultiplier = 0.4 + ((config.speedPct - 10) / 90) * 2.6;
  const particleCount = Math.round(BASE_PARTICLE_COUNT * config.particleScale);
  const explosionStrength = config.explosionPct / 100;

  const { handlePointerMove, handlePointerLeave, triggerExplosion } = useParticleCanvas({
    containerRef,
    canvasRef,
    activeId,
    isPaused,
    prefersReducedMotion,
    pointerRadiusPx,
    speedMultiplier,
    particleCount,
    explosionStrength,
  });

  const handleCanvasClick = (event: MouseEvent<HTMLButtonElement>) => {
    const clientX =
      event.clientX === 0 && event.clientY === 0
        ? event.currentTarget.getBoundingClientRect().left +
          event.currentTarget.getBoundingClientRect().width * 0.5
        : event.clientX;
    const clientY =
      event.clientX === 0 && event.clientY === 0
        ? event.currentTarget.getBoundingClientRect().top +
          event.currentTarget.getBoundingClientRect().height * 0.5
        : event.clientY;
    triggerExplosion(clientX, clientY);
  };

  const arrowClass =
    'absolute top-1/2 z-10 -translate-y-1/2 inline-flex size-9 cursor-pointer items-center justify-center rounded-none border border-hairline bg-canvas/70 text-muted opacity-40 transition-opacity hover:border-hairline-strong hover:text-ink hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [@media(hover:none)]:opacity-85';

  return (
    <div
      ref={containerRef}
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 340px' }}
      className="relative flex flex-col border border-hairline bg-surface/80"
    >
      <div className="relative h-60 w-full overflow-hidden sm:h-68 lg:h-72">
        <button
          type="button"
          onClick={onPrev}
          aria-label={t('canvasPrevAria')}
          className={`${arrowClass} left-2`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleCanvasClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
          aria-label={`${activeLogo.label} — ${t('canvasLabel')}. ${t('canvasExplodeHint')}`}
          className="relative block size-full cursor-pointer rounded-none p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {prefersReducedMotion ? (
            <div className="flex size-full items-center justify-center p-8">
              <svg
                aria-hidden="true"
                viewBox={activeLogo.viewBox}
                className="size-full max-h-44 max-w-44"
              >
                {activeLogo.paths.map((path) => (
                  <path
                    key={path.d}
                    d={path.d}
                    fill={path.mode === 'fill' ? 'currentColor' : 'none'}
                    stroke={path.mode === 'stroke' ? 'currentColor' : 'none'}
                    strokeWidth={path.strokeWidth}
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    fillRule={path.fillRule}
                    className={path.tone === 'accent' ? 'text-accent' : 'text-ink'}
                  />
                ))}
              </svg>
            </div>
          ) : (
            <canvas ref={canvasRef} className="block size-full" />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label={t('canvasNextAria')}
          className={`${arrowClass} right-2`}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-hairline bg-canvas/70 px-3 py-1.5 font-mono text-[11px] tracking-wider uppercase">
        <span className="font-medium text-ink">{activeLogo.label}</span>
        <span className="text-muted">{t('canvasExplodeHint')}</span>
      </div>
    </div>
  );
}
