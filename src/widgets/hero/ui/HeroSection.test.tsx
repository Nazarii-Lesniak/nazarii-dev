import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE } from '@/shared/config';
import enMessages from '../../../../messages/en.json';
import { BuildsTicker } from './BuildsTicker';
import { HeroSection } from './HeroSection';

vi.mock('@/shared/i18n', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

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

describe('BuildsTicker & HeroSection', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    mockMatchMedia(false);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.matchMedia = originalMatchMedia;
  });

  it('rotates capability items when active and freezes when paused or reduced-motion is active', async () => {
    const { rerender } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <BuildsTicker isPaused={false} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText(enMessages.hero.buildsItems[0])).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(2600);
    });
    await waitFor(() => {
      expect(screen.getByText(enMessages.hero.buildsItems[1])).toBeTruthy();
    });

    rerender(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <BuildsTicker isPaused={true} />
      </NextIntlClientProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(5200);
    });
    expect(screen.getByText(enMessages.hero.buildsItems[1])).toBeTruthy();

    cleanup();
    mockMatchMedia(true);
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <BuildsTicker isPaused={false} />
      </NextIntlClientProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(5200);
    });
    expect(screen.getByText(enMessages.hero.buildsItems[0])).toBeTruthy();
  });

  it('renders HeroSection without photos/badges/prefixes and toggles Pause/Play without aria-pressed', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <HeroSection />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: enMessages.hero.name })).toBeTruthy();
    expect(screen.getByText(enMessages.hero.role)).toBeTruthy();
    expect(screen.getByText(enMessages.hero.intro)).toBeTruthy();

    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByText(/open to work|available/i)).toBeNull();
    expect(screen.queryByText(/01\s*\//)).toBeNull();

    const projectsLink = screen.getByRole('link', { name: enMessages.hero.viewProjects });
    expect(projectsLink.getAttribute('href')).toBe('/#projects');

    const cvLink = screen.getByRole('link', { name: enMessages.hero.downloadCv });
    expect(cvLink.getAttribute('href')).toBe(PROFILE.cvPath);

    expect(
      screen.getByRole('link', { name: enMessages.hero.githubAria }).getAttribute('href'),
    ).toBe(PROFILE.githubUrl);
    expect(
      screen.getByRole('link', { name: enMessages.hero.linkedinAria }).getAttribute('href'),
    ).toBe(PROFILE.linkedinUrl);
    expect(
      screen.getByRole('link', { name: enMessages.hero.telegramAria }).getAttribute('href'),
    ).toBe(PROFILE.telegramUrl);

    const pauseBtn = screen.getByRole('button', { name: enMessages.hero.pauseMotion });
    expect(pauseBtn.hasAttribute('aria-pressed')).toBe(false);

    fireEvent.click(pauseBtn);

    const resumeBtn = screen.getByRole('button', { name: enMessages.hero.resumeMotion });
    expect(resumeBtn.hasAttribute('aria-pressed')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Tailwind' }));
    expect(screen.getByText('Tailwind CSS')).toBeTruthy();
    expect(screen.getByRole('group', { name: enMessages.hero.logoSelectorAria })).toBeTruthy();
    expect(screen.getByText(enMessages.hero.canvasCycleHint)).toBeTruthy();
  });
});
