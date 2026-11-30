'use client';

import { type PointerEvent, useRef } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export function useCardTilt<T extends HTMLElement>(maxTiltDeg = 6, perspectivePx = 600) {
  const ref = useRef<T>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const handlePointerMove = (event: PointerEvent<T>) => {
    if (prefersReducedMotion || event.pointerType === 'touch') {
      return;
    }
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    const rx = (-ny * maxTiltDeg).toFixed(2);
    const ry = (nx * maxTiltDeg).toFixed(2);

    element.style.transform = `perspective(${perspectivePx}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const resetTilt = () => {
    if (ref.current) {
      ref.current.style.transform = '';
    }
  };

  return { ref, handlePointerMove, resetTilt };
}
