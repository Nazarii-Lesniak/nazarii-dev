import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useParticleCanvas } from './useParticleCanvas';

describe('useParticleCanvas edge cases', () => {
  const originals = {
    raf: window.requestAnimationFrame,
    cancelRaf: window.cancelAnimationFrame,
    ro: window.ResizeObserver,
    dpr: window.devicePixelRatio,
  };

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 320,
      top: 0,
      left: 0,
      bottom: 320,
      right: 320,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.documentElement.style.cssText = '';
    window.requestAnimationFrame = originals.raf;
    window.cancelAnimationFrame = originals.cancelRaf;
    window.ResizeObserver = originals.ro;
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: originals.dpr });
  });

  it('stops active rAF when ResizeObserver collapses dimensions to 0x0 post-mount', () => {
    let nextId = 1;
    const rafMock = vi.fn(() => nextId++);
    const cancelRafMock = vi.fn();
    window.requestAnimationFrame = rafMock as unknown as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = cancelRafMock as unknown as typeof window.cancelAnimationFrame;

    let onResize: ResizeObserverCallback = () => {};
    window.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        onResize = cb;
      }
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
    } as unknown as typeof ResizeObserver;

    const containerRef = { current: document.createElement('div') };
    const canvasRef = { current: document.createElement('canvas') };
    vi.spyOn(canvasRef.current, 'getContext').mockReturnValue(null);

    renderHook(() =>
      useParticleCanvas({
        containerRef,
        canvasRef,
        activeId: 'typescript',
        isPaused: false,
        prefersReducedMotion: false,
      }),
    );

    expect(rafMock).toHaveBeenCalledTimes(1);

    act(() => {
      onResize(
        [{ contentRect: { width: 0, height: 0 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });
    expect(cancelRafMock).toHaveBeenCalledWith(1);
  });

  it('refreshes theme colors immediately when prefersReducedMotion changes from true to false', () => {
    let nextId = 1;
    const rafMock = vi.fn(() => nextId++);
    window.requestAnimationFrame = rafMock as unknown as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();

    const seenFills: string[] = [];
    const containerRef = { current: document.createElement('div') };
    const canvasRef = { current: document.createElement('canvas') };
    vi.spyOn(canvasRef.current, 'getContext').mockReturnValue({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      set fillStyle(value: string) {
        seenFills.push(value);
      },
      globalAlpha: 1,
    } as unknown as CanvasRenderingContext2D);

    const { rerender } = renderHook(
      ({ reduced }: { reduced: boolean }) =>
        useParticleCanvas({
          containerRef,
          canvasRef,
          activeId: 'nodejs',
          isPaused: false,
          prefersReducedMotion: reduced,
        }),
      { initialProps: { reduced: true } },
    );

    expect(rafMock).not.toHaveBeenCalled();

    document.documentElement.style.setProperty('--color-accent', '#123456');
    rerender({ reduced: false });

    expect(seenFills).toContain('#123456');
    expect(rafMock).toHaveBeenCalledTimes(1);
  });

  it('skips duplicate ResizeObserver updates when width, height, and dpr are unchanged', () => {
    window.requestAnimationFrame = vi.fn(() => 1) as unknown as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 1 });

    let onResize: ResizeObserverCallback = () => {};
    window.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        onResize = cb;
      }
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
    } as unknown as typeof ResizeObserver;

    const setTransform = vi.fn();
    const containerRef = { current: document.createElement('div') };
    const canvasRef = { current: document.createElement('canvas') };
    vi.spyOn(canvasRef.current, 'getContext').mockReturnValue({
      setTransform,
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillStyle: '',
      globalAlpha: 1,
    } as unknown as CanvasRenderingContext2D);

    renderHook(() =>
      useParticleCanvas({
        containerRef,
        canvasRef,
        activeId: 'typescript',
        isPaused: false,
        prefersReducedMotion: false,
      }),
    );

    expect(setTransform).toHaveBeenCalledTimes(1);

    act(() => {
      onResize(
        [{ contentRect: { width: 320, height: 320 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });
    expect(setTransform).toHaveBeenCalledTimes(1);

    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 });
    act(() => {
      onResize(
        [{ contentRect: { width: 320, height: 320 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });
    expect(setTransform).toHaveBeenCalledTimes(2);
  });
});
