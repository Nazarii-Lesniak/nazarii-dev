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

describe('ParticleLogoCanvas & LogoSelectorBar', () => {
  const originalMatchMedia = window.matchMedia;
  const originalRaf = window.requestAnimationFrame;
  const originalCancelRaf = window.cancelAnimationFrame;

  beforeEach(() => {
    mockMatchMedia(false);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
  });

  it('renders only the 5 approved logos in LogoSelectorBar with aria-pressed state', () => {
    const onSelect = vi.fn();
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <LogoSelectorBar activeId="react" onSelect={onSelect} />
      </NextIntlClientProvider>,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['TS', 'React', 'Next', 'Node', 'Tailwind']);
    expect(screen.queryByText(/postgres/i)).toBeNull();

    expect(screen.getByRole('button', { name: 'React' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'TS' }).getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onSelect).toHaveBeenCalledWith('nextjs');
  });

  it('renders static SVG instead of canvas under prefers-reduced-motion and still cycles on click', () => {
    mockMatchMedia(true);
    const onCycle = vi.fn();
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ParticleLogoCanvas activeId="nodejs" onCycle={onCycle} isPaused={false} />
      </NextIntlClientProvider>,
    );

    expect(container.querySelector('canvas')).toBeNull();
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.querySelectorAll('path').length).toBeGreaterThan(0);

    const cycleButton = screen.getByRole('button', { name: /Node\.js/i });
    fireEvent.click(cycleButton);
    expect(onCycle).toHaveBeenCalledTimes(1);
  });

  it('applies content-visibility: auto and pauses rAF on contentvisibilityautostatechange', () => {
    let nextRafId = 1;
    const rafMock = vi.fn(() => nextRafId++);
    const cancelRafMock = vi.fn();
    window.requestAnimationFrame = rafMock as unknown as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = cancelRafMock as unknown as typeof window.cancelAnimationFrame;

    const getBoundingClientRectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({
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

    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ParticleLogoCanvas activeId="typescript" onCycle={vi.fn()} isPaused={false} />
      </NextIntlClientProvider>,
    );

    const outer = container.firstElementChild as HTMLElement;
    expect(outer.style.contentVisibility).toBe('auto');
    expect(outer.style.containIntrinsicSize).toBe('auto 400px');
    expect(rafMock).toHaveBeenCalledTimes(1);

    act(() => {
      const skipEvent = new Event('contentvisibilityautostatechange');
      Object.assign(skipEvent, { skipped: true });
      outer.dispatchEvent(skipEvent);
    });
    expect(cancelRafMock).toHaveBeenCalledWith(1);

    act(() => {
      const resumeEvent = new Event('contentvisibilityautostatechange');
      Object.assign(resumeEvent, { skipped: false });
      outer.dispatchEvent(resumeEvent);
    });
    expect(rafMock).toHaveBeenCalledTimes(2);

    getBoundingClientRectSpy.mockRestore();
  });
});
