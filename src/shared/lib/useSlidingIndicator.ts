'use client';

import { type RefObject, useCallback, useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface IndicatorRect {
  left: number;
  width: number;
  visible: boolean;
}

export function useSlidingIndicator(
  containerRef: RefObject<HTMLElement | null>,
  restingElement?: HTMLElement | null,
) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [rect, setRect] = useState<IndicatorRect>({ left: 0, width: 0, visible: false });

  const measureElement = useCallback(
    (element: HTMLElement | null | undefined) => {
      const container = containerRef.current;
      if (!container || !element) {
        setRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }

      const containerBox = container.getBoundingClientRect();
      const elementBox = element.getBoundingClientRect();
      const width = elementBox.width;
      if (width <= 0) {
        return;
      }

      setRect({
        left: elementBox.left - containerBox.left + container.scrollLeft,
        width,
        visible: true,
      });
    },
    [containerRef],
  );

  useEffect(() => {
    if (restingElement === undefined) return;
    measureElement(restingElement);
  }, [measureElement, restingElement]);

  useEffect(() => {
    if (!restingElement) return;
    const onResize = () => measureElement(restingElement);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [measureElement, restingElement]);

  const handleItemEnter = useCallback(
    (element: HTMLElement | null) => {
      measureElement(element);
    },
    [measureElement],
  );

  const handleContainerLeave = useCallback(() => {
    if (restingElement) {
      measureElement(restingElement);
    } else {
      setRect((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    }
  }, [measureElement, restingElement]);

  const indicatorStyle = {
    transform: `translateX(${rect.left}px)`,
    width: `${rect.width}px`,
    opacity: rect.visible ? 1 : 0,
    transitionDuration: prefersReducedMotion ? '0ms' : '220ms',
  };

  return {
    indicatorStyle,
    indicatorVisible: rect.visible,
    handleItemEnter,
    handleContainerLeave,
  };
}
