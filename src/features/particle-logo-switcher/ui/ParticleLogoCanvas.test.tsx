import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { LogoSelectorBar } from './LogoSelectorBar';
import { ParticleLogoCanvas } from './ParticleLogoCanvas';

function mockMatchMedia(reducedMotion = false) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function installCanvasStageMocks() {
  let nextId = 1;
  const rafMock = vi.fn(() => nextId++);
  const cancelRafMock = vi.fn();
  window.requestAnimationFrame = rafMock as unknown as typeof window.requestAnimationFrame;
  window.cancelAnimationFrame = cancelRafMock as unknown as typeof window.cancelAnimationFrame;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 360,
    height: 360,
    top: 0,
    left: 0,
    bottom: 360,
    right: 360,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  return { rafMock, cancelRafMock };
}

function renderCanvas(activeId: 'typescript' | 'nodejs' = 'typescript', onCycle = vi.fn()) {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <ParticleLogoCanvas activeId={activeId} onCycle={onCycle} isPaused={false} />
    </NextIntlClientProvider>,
  );
}

describe('ParticleLogoCanvas & LogoSelectorBar', () => {
  const originals = {
    matchMedia: window.matchMedia,
    raf: window.requestAnimationFrame,
    cancelRaf: window.cancelAnimationFrame,
    io: window.IntersectionObserver,
  };

  beforeEach(() => {
    mockMatchMedia(false);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.matchMedia = originals.matchMedia;
    window.requestAnimationFrame = originals.raf;
    window.cancelAnimationFrame = originals.cancelRaf;
    window.IntersectionObserver = originals.io;
  });

  it('renders only the 5 approved logos in LogoSelectorBar with aria-pressed state', () => {
    const onSelect = vi.fn();
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <LogoSelectorBar activeId="react" onSelect={onSelect} />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole('group', { name: enMessages.hero.logoSelectorAria })).toBeTruthy();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'TS',
      'React',
      'Next',
      'Node',
      'Tailwind',
    ]);
    expect(screen.getByRole('button', { name: 'React' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onSelect).toHaveBeenCalledWith('nextjs');
  });

  it('renders static SVG instead of canvas under prefers-reduced-motion and cycles on click', () => {
    mockMatchMedia(true);
    const onCycle = vi.fn();
    const { container } = renderCanvas('nodejs', onCycle);
    expect(container.querySelector('canvas')).toBeNull();
    expect(container.querySelectorAll('svg path').length).toBeGreaterThan(0);
    expect(screen.getByText(enMessages.hero.canvasCycleHint)).toBeTruthy();
    const btn = screen.getByRole('button', {
      name: `Node.js — ${enMessages.hero.canvasLabel}. ${enMessages.hero.canvasCycleHint}`,
    });
    fireEvent.pointerCancel(btn);
    fireEvent.click(btn);
    expect(onCycle).toHaveBeenCalledTimes(1);
  });

  it('applies content-visibility: auto and pauses rAF on contentvisibilityautostatechange', () => {
    const { rafMock, cancelRafMock } = installCanvasStageMocks();
    const { container } = renderCanvas();
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.style.contentVisibility).toBe('auto');
    expect(outer.style.containIntrinsicSize).toBe('auto 400px');
    expect(rafMock).toHaveBeenCalledTimes(1);

    const emitSkip = (skipped: boolean) =>
      act(() => {
        outer.dispatchEvent(
          Object.assign(new Event('contentvisibilityautostatechange'), { skipped }),
        );
      });
    emitSkip(true);
    expect(cancelRafMock).toHaveBeenCalledWith(1);
    emitSkip(false);
    expect(rafMock).toHaveBeenCalledTimes(2);
  });

  it('uses IntersectionObserver fallback to pause/resume rAF when event support is absent', () => {
    const { rafMock, cancelRafMock } = installCanvasStageMocks();
    let onIntersect: IntersectionObserverCallback = () => {};
    window.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        onIntersect = cb;
      }
      observe = vi.fn();
      disconnect = vi.fn();
    } as unknown as typeof IntersectionObserver;

    renderCanvas();
    expect(rafMock).toHaveBeenCalledTimes(1);

    const emitIntersect = (isIntersecting: boolean) =>
      act(() =>
        onIntersect([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver),
      );
    emitIntersect(false);
    expect(cancelRafMock).toHaveBeenCalledWith(1);
    emitIntersect(true);
    expect(rafMock).toHaveBeenCalledTimes(2);
  });
});
