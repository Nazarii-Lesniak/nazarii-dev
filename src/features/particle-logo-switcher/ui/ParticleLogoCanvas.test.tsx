import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { type CanvasConfig, CanvasControls } from './CanvasControls';
import { ParticleLogoCanvas } from './ParticleLogoCanvas';

const DEFAULT_CONFIG: CanvasConfig = {
  radiusPct: 75,
  speedPct: 31,
  particleScale: 1,
  explosionPct: 50,
};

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

function renderCanvas(
  activeId: 'typescript' | 'nodejs' = 'typescript',
  onPrev = vi.fn(),
  onNext = vi.fn(),
) {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <ParticleLogoCanvas
        activeId={activeId}
        onPrev={onPrev}
        onNext={onNext}
        isPaused={false}
        config={DEFAULT_CONFIG}
      />
    </NextIntlClientProvider>,
  );
}

describe('ParticleLogoCanvas & CanvasControls', () => {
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

  it('renders 4 accessible range sliders with specified min/max/default values', () => {
    const onChange = vi.fn();
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <CanvasControls config={DEFAULT_CONFIG} onChange={onChange} />
      </NextIntlClientProvider>,
    );

    const radius = screen.getByLabelText(enMessages.hero.sliderRadius) as HTMLInputElement;
    expect(radius.min).toBe('10');
    expect(radius.max).toBe('100');
    expect(radius.value).toBe('75');

    const speed = screen.getByLabelText(enMessages.hero.sliderSpeed) as HTMLInputElement;
    expect(speed.min).toBe('10');
    expect(speed.max).toBe('100');
    expect(speed.value).toBe('31');

    const particles = screen.getByLabelText(enMessages.hero.sliderParticles) as HTMLInputElement;
    expect(particles.min).toBe('1');
    expect(particles.max).toBe('10');
    expect(particles.value).toBe('1');

    const explosion = screen.getByLabelText(enMessages.hero.sliderExplosion) as HTMLInputElement;
    expect(explosion.min).toBe('10');
    expect(explosion.max).toBe('100');
    expect(explosion.value).toBe('50');

    fireEvent.change(speed, { target: { value: '50' } });
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_CONFIG, speedPct: 50 });
  });

  it('renders static SVG instead of canvas under prefers-reduced-motion and switches via arrow buttons', () => {
    mockMatchMedia(true);
    const onPrev = vi.fn();
    const onNext = vi.fn();
    const { container } = renderCanvas('nodejs', onPrev, onNext);
    expect(container.querySelector('canvas')).toBeNull();
    expect(container.querySelectorAll('svg path').length).toBeGreaterThan(0);
    expect(screen.getByText(enMessages.hero.canvasExplodeHint)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: enMessages.hero.canvasPrevAria }));
    fireEvent.click(screen.getByRole('button', { name: enMessages.hero.canvasNextAria }));
    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('applies content-visibility: auto and pauses rAF on contentvisibilityautostatechange', () => {
    const { rafMock, cancelRafMock } = installCanvasStageMocks();
    const { container } = renderCanvas();
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.style.contentVisibility).toBe('auto');
    expect(outer.style.containIntrinsicSize).toBe('auto 340px');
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
