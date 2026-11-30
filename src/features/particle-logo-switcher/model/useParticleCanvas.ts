'use client';

import { type PointerEvent as ReactPointerEvent, type RefObject, useEffect, useRef } from 'react';
import { type CanvasLogoId, getCanvasLogoById } from '@/entities/tech-stack';
import {
  clampDevicePixelRatio,
  createParticleField,
  explodeParticles,
  type Particle,
  type PointerState,
  reassignParticleTargets,
  resizeParticleField,
  stepParticles,
} from '@/shared/lib/particles';
import {
  type CanvasThemeColors,
  readCanvasThemeColors,
  renderParticlesFrame,
  sampleLogoTargets,
} from './sampleLogoTargets';

export const BASE_PARTICLE_COUNT = 540;

interface UseParticleCanvasOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  activeId: CanvasLogoId;
  isPaused: boolean;
  prefersReducedMotion: boolean;
  pointerRadiusPx?: number;
  speedMultiplier?: number;
  particleCount?: number;
  explosionStrength?: number;
}

export function useParticleCanvas({
  containerRef,
  canvasRef,
  activeId,
  isPaused,
  prefersReducedMotion,
  pointerRadiusPx = 88,
  speedMultiplier = 1,
  particleCount = BASE_PARTICLE_COUNT,
  explosionStrength = 0.5,
}: UseParticleCanvasOptions) {
  const particlesRef = useRef<Particle[]>([]);
  const sizeRef = useRef<{ width: number; height: number; dpr: number } | null>(null);
  const pointerRef = useRef<PointerState>({ x: 0, y: 0, active: false, radius: pointerRadiusPx });
  const colorsRef = useRef<CanvasThemeColors>(readCanvasThemeColors());
  const isPausedRef = useRef(isPaused);
  const isOffscreenRef = useRef(false);
  const isDocHiddenRef = useRef(false);
  const activeIdRef = useRef(activeId);
  const speedRef = useRef(speedMultiplier);
  const countRef = useRef(particleCount);
  const explosionRef = useRef(explosionStrength);
  const rafIdRef = useRef<number | null>(null);
  const syncLoopRef = useRef<(() => void) | null>(null);

  isPausedRef.current = isPaused;
  activeIdRef.current = activeId;
  pointerRef.current.radius = pointerRadiusPx;
  speedRef.current = speedMultiplier;
  countRef.current = particleCount;
  explosionRef.current = explosionStrength;

  useEffect(() => {
    if (prefersReducedMotion) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      syncLoopRef.current = null;
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    colorsRef.current = readCanvasThemeColors();

    const drawFrame = () => {
      const size = sizeRef.current;
      if (!size || size.width <= 0 || size.height <= 0) {
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }
      renderParticlesFrame(ctx, particlesRef.current, size.width, size.height, colorsRef.current);
    };

    const canAnimate = () => {
      const size = sizeRef.current;
      return (
        !isPausedRef.current &&
        !isOffscreenRef.current &&
        !isDocHiddenRef.current &&
        size !== null &&
        size.width > 0 &&
        size.height > 0
      );
    };

    const stopLoop = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const syncLoop = () => {
      if (!canAnimate()) {
        stopLoop();
        return;
      }
      if (rafIdRef.current !== null) {
        return;
      }
      let lastTime = performance.now();
      const tick = (now: number) => {
        if (!canAnimate()) {
          rafIdRef.current = null;
          return;
        }
        const dt = (now - lastTime) / 1000;
        lastTime = now;
        stepParticles(particlesRef.current, pointerRef.current, dt, {
          speedMultiplier: speedRef.current,
        });
        drawFrame();
        rafIdRef.current = requestAnimationFrame(tick);
      };
      rafIdRef.current = requestAnimationFrame(tick);
    };

    syncLoopRef.current = syncLoop;

    const applyDimensions = (width: number, height: number) => {
      if (width <= 0 || height <= 0) {
        sizeRef.current = null;
        stopLoop();
        return;
      }
      const dpr = clampDevicePixelRatio(window.devicePixelRatio || 1);
      const prev = sizeRef.current;
      if (prev && prev.width === width && prev.height === height && prev.dpr === dpr) {
        return;
      }
      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const ctx = canvas.getContext('2d');
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targets = sampleLogoTargets(
        getCanvasLogoById(activeIdRef.current),
        width,
        height,
        Math.max(600, countRef.current),
      );
      particlesRef.current =
        particlesRef.current.length > 0 && !isPausedRef.current
          ? reassignParticleTargets(particlesRef.current, targets)
          : createParticleField(targets, countRef.current, { width, height });

      drawFrame();
      syncLoop();
    };

    const initialRect = canvas.getBoundingClientRect();
    applyDimensions(initialRect.width, initialRect.height);

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (rect) {
              applyDimensions(rect.width, rect.height);
            }
          })
        : null;
    resizeObserver?.observe(canvas);

    const handleContentVisibility = (event: Event) => {
      isOffscreenRef.current = Boolean((event as Event & { skipped?: boolean }).skipped);
      syncLoop();
    };
    container.addEventListener('contentvisibilityautostatechange', handleContentVisibility);

    let intersectionObserver: IntersectionObserver | null = null;
    const supportsContentVisibilityEvent =
      'oncontentvisibilityautostatechange' in container ||
      'ContentVisibilityAutoStateChangeEvent' in window;
    if (!supportsContentVisibilityEvent && typeof IntersectionObserver === 'function') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isOffscreenRef.current = !(entries[0]?.isIntersecting ?? true);
          syncLoop();
        },
        { rootMargin: '200px' },
      );
      intersectionObserver.observe(container);
    }

    const handleDocVisibility = () => {
      isDocHiddenRef.current = document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', handleDocVisibility);

    const refreshColors = () => {
      colorsRef.current = readCanvasThemeColors();
      drawFrame();
    };

    const mutationObserver =
      typeof MutationObserver === 'function' ? new MutationObserver(refreshColors) : null;
    mutationObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const colorMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    colorMedia?.addEventListener?.('change', refreshColors);

    return () => {
      stopLoop();
      sizeRef.current = null;
      syncLoopRef.current = null;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
      container.removeEventListener('contentvisibilityautostatechange', handleContentVisibility);
      document.removeEventListener('visibilitychange', handleDocVisibility);
      colorMedia?.removeEventListener?.('change', refreshColors);
    };
  }, [canvasRef, containerRef, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    const size = sizeRef.current;
    if (!size || size.width <= 0 || size.height <= 0) {
      return;
    }
    const { width, height } = size;

    const targets = sampleLogoTargets(
      getCanvasLogoById(activeId),
      width,
      height,
      Math.max(600, particleCount),
    );

    if (particlesRef.current.length === 0 || isPausedRef.current) {
      particlesRef.current = createParticleField(targets, particleCount, { width, height });
    } else if (particlesRef.current.length !== particleCount) {
      particlesRef.current = resizeParticleField(particlesRef.current, targets, particleCount, {
        width,
        height,
      });
    } else {
      particlesRef.current = reassignParticleTargets(particlesRef.current, targets);
    }

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      renderParticlesFrame(ctx, particlesRef.current, width, height, colorsRef.current);
    }
  }, [activeId, canvasRef, particleCount, prefersReducedMotion]);

  useEffect(() => {
    isPausedRef.current = isPaused;
    syncLoopRef.current?.();
  }, [isPaused]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
      radius: pointerRef.current.radius,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const triggerExplosion = (clientX: number, clientY: number) => {
    if (prefersReducedMotion || isPausedRef.current) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = rect.width > 0 ? clientX - rect.left : rect.width * 0.5;
    const y = rect.height > 0 ? clientY - rect.top : rect.height * 0.5;
    explodeParticles(particlesRef.current, x, y, explosionRef.current);
  };

  return { handlePointerMove, handlePointerLeave, triggerExplosion };
}
