import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project } from '@/entities/project';
import enMessages from '../../../../messages/en.json';
import ukMessages from '../../../../messages/uk.json';
import { ProjectsShowcase } from './ProjectsShowcase';

vi.mock('@/shared/i18n', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const SAMPLE_PROJECTS: Project[] = [
  {
    slug: 'chatter',
    order: 1,
    visible: true,
    year: '2026',
    stack: ['Next.js 16', 'TypeScript'],
    links: {
      demo: 'https://chatter-app-io.vercel.app',
      github: 'https://github.com/Nazarii-Lesniak/chatter',
    },
    coverImage: '/projects/chatter/cover.png',
    locales: {
      uk: {
        title: 'Chatter',
        tagline: 'Месенджер у реальному часі',
        description: 'Опис українською',
        highlights: ['Хайлайт'],
        challenges: [{ problem: 'Проблема', solution: 'Рішення' }],
      },
      en: {
        title: 'Chatter',
        tagline: 'Real-time messaging app',
        description: 'English description',
        highlights: ['Highlight'],
        challenges: [{ problem: 'Problem', solution: 'Solution' }],
      },
    },
  },
  {
    slug: 'internal-cli',
    order: 2,
    visible: true,
    year: '2025',
    stack: ['Node.js'],
    links: {
      github: 'https://github.com/Nazarii-Lesniak/internal-cli',
    },
    coverImage: '/projects/game-2048/cover.png',
    locales: {
      uk: {
        title: 'CLI Інструмент',
        tagline: 'Короткий опис CLI',
        description: 'Повний опис CLI',
        highlights: ['Швидкий'],
        challenges: [{ problem: 'П', solution: 'Р' }],
      },
      en: {
        title: 'CLI Tool',
        tagline: 'Fast developer CLI',
        description: 'Full CLI description',
        highlights: ['Fast'],
        challenges: [{ problem: 'P', solution: 'S' }],
      },
    },
  },
];

describe('ProjectsShowcase & ProjectCard', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders section heading without numeric prefix, uniform cards, and conditional links', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ProjectsShowcase projects={SAMPLE_PROJECTS} locale="en" />
      </NextIntlClientProvider>,
    );

    const section = container.querySelector('section#projects');
    expect(section).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: enMessages.projects.sectionTitle }),
    ).toBeTruthy();
    expect(screen.queryByText(/^\d{2}\s*\//)).toBeNull();

    const articles = container.querySelectorAll('article');
    expect(articles).toHaveLength(2);
    expect(articles[0]?.className).not.toContain('md:col-span-2');
    expect(articles[1]?.className).not.toContain('md:col-span-2');

    expect(screen.getByText('2026')).toBeTruthy();
    expect(screen.getByAltText('Chatter')).toBeTruthy();

    const detailsLinks = screen.getAllByRole('link', { name: /Case study/i });
    expect(detailsLinks[0]?.getAttribute('href')).toBe('/projects/chatter');
    expect(detailsLinks[1]?.getAttribute('href')).toBe('/projects/internal-cli');

    const demoLinks = screen.getAllByRole('link', { name: /Live demo/i });
    expect(demoLinks).toHaveLength(1);
    expect(demoLinks[0]?.getAttribute('href')).toBe('https://chatter-app-io.vercel.app');
    expect(demoLinks[0]?.getAttribute('target')).toBe('_blank');
    expect(demoLinks[0]?.getAttribute('rel')).toContain('noopener');

    const githubLinks = screen.getAllByRole('link', { name: /Source code/i });
    expect(githubLinks).toHaveLength(2);
    expect(githubLinks[1]?.getAttribute('href')).toBe(
      'https://github.com/Nazarii-Lesniak/internal-cli',
    );
  });

  it('renders localized Ukrainian copy when locale is uk', () => {
    render(
      <NextIntlClientProvider locale="uk" messages={ukMessages}>
        <ProjectsShowcase projects={SAMPLE_PROJECTS} locale="uk" />
      </NextIntlClientProvider>,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: ukMessages.projects.sectionTitle }),
    ).toBeTruthy();
    expect(screen.getByText('CLI Інструмент')).toBeTruthy();
    expect(screen.getByText('Короткий опис CLI')).toBeTruthy();
  });

  it('wraps upper card area in a native Link, prevents navigation on active text selection, and keeps divider bar outside the link', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ProjectsShowcase projects={SAMPLE_PROJECTS} locale="en" />
      </NextIntlClientProvider>,
    );

    const cardTitle = screen.getByText('Chatter');
    const upperLink = cardTitle.closest('a');
    expect(upperLink).toBeTruthy();
    expect(upperLink?.getAttribute('href')).toBe('/projects/chatter');
    expect(upperLink?.className).toContain('cursor-pointer');

    const normalEvent = createEvent.click(cardTitle, { detail: 1 });
    fireEvent(cardTitle, normalEvent);
    expect(normalEvent.defaultPrevented).toBe(false);

    vi.spyOn(window, 'getSelection').mockReturnValue({
      toString: () => 'Chatter',
    } as Selection);
    const selectionPointerEvent = createEvent.click(cardTitle, { detail: 1 });
    fireEvent(cardTitle, selectionPointerEvent);
    expect(selectionPointerEvent.defaultPrevented).toBe(true);

    const selectionKeyboardEvent = createEvent.click(cardTitle, { detail: 0 });
    fireEvent(cardTitle, selectionKeyboardEvent);
    expect(selectionKeyboardEvent.defaultPrevented).toBe(false);

    const caseStudyLink = screen.getAllByRole('link', { name: /Case study/i })[0];
    const lowerBar = caseStudyLink?.parentElement;
    expect(lowerBar?.className).toContain('cursor-default');
    expect(lowerBar?.className).toContain('border-t');
    expect(upperLink?.contains(lowerBar ?? null)).toBe(false);
  });
});
