'use client';

import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { type CanvasLogoId, getCanvasLogoById } from '@/entities/tech-stack';
import { usePrefersReducedMotion } from '@/shared/lib/usePrefersReducedMotion';
import { useParticleCanvas } from '../model/useParticleCanvas';

export interface ParticleLogoCanvasProps {
  activeId: CanvasLogoId;
  onCycle: () => void;
  isPaused: boolean;
}

/**
 * Interactive 2D particle canvas forming the active tech logo, with pointer repulsion,
 * off-screen rAF suspension, theme sync, and a static SVG fallback under reduced motion.
 */
export function ParticleLogoCanvas({ activeId, onCycle, isPaused }: ParticleLogoCanvasProps) {
  const t = useTranslations('hero');
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const activeLogo = getCanvasLogoById(activeId);

  const { handlePointerMove, handlePointerLeave } = useParticleCanvas({
    containerRef,
    canvasRef,
    activeId,
    isPaused,
    prefersReducedMotion,
  });

  return (
    <div
      ref={containerRef}
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 400px' }}
      className="relative flex flex-col border border-hairline bg-surface/80"
    >
      <button
        type="button"
        onClick={onCycle}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        aria-label={`${activeLogo.label} — ${t('canvasLabel')}. ${t('canvasCycleHint')}`}
        className="relative block h-72 w-full cursor-pointer overflow-hidden rounded-none p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-80 lg:h-96"
      >
        {prefersReducedMotion ? (
          <div className="flex size-full items-center justify-center p-10">
            <svg
              aria-hidden="true"
              viewBox={activeLogo.viewBox}
              className="size-full max-h-52 max-w-52"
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

      <div className="flex items-center justify-between gap-2 border-t border-hairline bg-canvas/70 px-3 py-2 font-mono text-[11px] tracking-wider uppercase">
        <span className="font-medium text-ink">{activeLogo.label}</span>
        <span className="text-muted">{t('canvasCycleHint')}</span>
      </div>
    </div>
  );
}
