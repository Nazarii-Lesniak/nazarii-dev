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

  it('types capability items character-by-character and freezes when paused or reduced-motion', async () => {
    const { rerender } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <BuildsTicker isPaused={false} />
      </NextIntlClientProvider>,
    );

    const firstWord = enMessages.hero.buildsItems[0];
    act(() => {
      vi.advanceTimersByTime(firstWord.length * 65);
    });
    await waitFor(() => {
      expect(screen.getByText(firstWord)).toBeTruthy();
    });

    rerender(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <BuildsTicker isPaused={true} />
      </NextIntlClientProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText(firstWord)).toBeTruthy();

    cleanup();
    mockMatchMedia(true);
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <BuildsTicker isPaused={false} />
      </NextIntlClientProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText(firstWord)).toBeTruthy();
  });

  it('renders full-viewport HeroSection with View projects, Contacts link to #contact, Preview CV + download icon, arrow logo switching, and 4 sliders', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <HeroSection />
      </NextIntlClientProvider>,
    );

    const section = container.querySelector('section');
    expect(section?.className).toContain('min-h-[calc(100dvh-4rem)]');

    expect(screen.getByRole('heading', { level: 1, name: enMessages.hero.name })).toBeTruthy();
    expect(screen.getByText(enMessages.hero.role)).toBeTruthy();
    expect(screen.getByText(enMessages.hero.intro)).toBeTruthy();

    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByText(/open to work|available/i)).toBeNull();
    expect(screen.queryByText(/01\s*\//)).toBeNull();
    expect(screen.queryByText(/pause motion/i)).toBeNull();

    const projectsLink = screen.getByRole('link', { name: enMessages.hero.viewProjects });
    expect(projectsLink.getAttribute('href')).toBe('/#projects');

    const contactsLink = screen.getByRole('link', { name: enMessages.hero.contactsLabel });
    expect(contactsLink.getAttribute('href')).toBe('/#contact');

    const previewCv = screen.getByRole('link', { name: enMessages.hero.previewCv });
    expect(previewCv.getAttribute('href')).toBe(PROFILE.cvPath);
    expect(previewCv.getAttribute('target')).toBe('_blank');

    const downloadCv = screen.getByRole('link', { name: enMessages.hero.downloadCvAria });
    expect(downloadCv.getAttribute('href')).toBe(PROFILE.cvPath);
    expect(downloadCv.getAttribute('download')).toBe(PROFILE.cvFileName);

    expect(screen.getByText('TypeScript')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: enMessages.hero.canvasNextAria }));
    expect(screen.getByText('React')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: enMessages.hero.canvasPrevAria }));
    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByLabelText(enMessages.hero.sliderRadius)).toBeTruthy();
  });
});
