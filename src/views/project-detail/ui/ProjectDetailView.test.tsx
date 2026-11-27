import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project } from '@/entities/project';
import enMessages from '../../../../messages/en.json';
import ukMessages from '../../../../messages/uk.json';
import { ProjectDetailView } from './ProjectDetailView';

vi.mock('@/shared/i18n', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const FEATURED_PROJECT: Project = {
  slug: 'chatter',
  order: 1,
  visible: true,
  featured: true,
  coldStartNote: true,
  year: '2026',
  stack: ['Next.js 16', 'TypeScript', 'PostgreSQL'],
  links: {
    demo: 'https://chatter-app-io.vercel.app',
    github: 'https://github.com/Nazarii-Lesniak/chatter',
  },
  coverImage: '/projects/chatter/cover.svg',
  gallery: ['/projects/game-2048/cover.svg'],
  locales: {
    uk: {
      title: 'Chatter',
      tagline: 'Месенджер у реальному часі',
      description: 'Детальний опис архітектури Chatter.',
      highlights: ['WebSocket транспорт', 'FSD структура'],
      challenges: [{ problem: 'Проблема з cookie', solution: 'Rewrite проксі /api/*' }],
    },
    en: {
      title: 'Chatter',
      tagline: 'Real-time messaging app',
      description: 'Detailed Chatter architecture description.',
      highlights: ['WebSocket transport', 'FSD structure'],
      challenges: [{ problem: 'Cookie constraint', solution: 'Same-origin /api/* proxy' }],
    },
  },
};

const NEXT_PROJECT: Project = {
  slug: 'game-2048',
  order: 2,
  visible: true,
  featured: false,
  year: '2025',
  stack: ['JavaScript', 'OOP'],
  links: {
    github: 'https://github.com/Nazarii-Lesniak/game-2048',
  },
  coverImage: '/projects/game-2048/cover.svg',
  locales: {
    uk: {
      title: 'Гра 2048',
      tagline: 'Головоломка 2048',
      description: 'Опис 2048.',
      highlights: ['ООП рушій'],
      challenges: [{ problem: 'Складний стан', solution: 'Клас Game' }],
    },
    en: {
      title: '2048 Game',
      tagline: 'Classic 2048 puzzle',
      description: '2048 description.',
      highlights: ['OOP engine'],
      challenges: [{ problem: 'DOM coupling', solution: 'Standalone Game class' }],
    },
  },
};

describe('ProjectDetailView', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders focusable h1, coldStartNote, gallery, challenges, highlights, and boundary pager in English', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ProjectDetailView project={FEATURED_PROJECT} prev={null} next={NEXT_PROJECT} locale="en" />
      </NextIntlClientProvider>,
    );

    const heading = screen.getByRole('heading', { level: 1, name: 'Chatter' });
    expect(heading.getAttribute('tabindex')).toBe('-1');
    expect(heading.className).toContain('outline-none');

    expect(
      screen.getByRole('link', { name: enMessages.projects.backToProjects }).getAttribute('href'),
    ).toBe('/#projects');
    expect(screen.getByText(enMessages.projects.coldStartNote)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: enMessages.projects.liveDemoCta }).getAttribute('href'),
    ).toBe('https://chatter-app-io.vercel.app');
    expect(
      screen.getByRole('link', { name: enMessages.projects.githubCta }).getAttribute('href'),
    ).toBe('https://github.com/Nazarii-Lesniak/chatter');

    expect(screen.getByAltText('Chatter')).toBeTruthy();
    expect(screen.getByAltText('Chatter — 1')).toBeTruthy();
    expect(screen.getByText('WebSocket transport')).toBeTruthy();
    expect(screen.getByText('Cookie constraint')).toBeTruthy();
    expect(screen.getByText('Same-origin /api/* proxy')).toBeTruthy();

    expect(screen.queryByText(enMessages.projects.previousProject)).toBeNull();
    const nextLink = screen.getByRole('link', { name: /2048 Game/ });
    expect(nextLink.getAttribute('href')).toBe('/projects/game-2048');
    expect(screen.queryByText(/^\d{2}\s*\//)).toBeNull();
  });

  it('omits coldStartNote and demo link when absent and renders Ukrainian copy with prev pager', () => {
    render(
      <NextIntlClientProvider locale="uk" messages={ukMessages}>
        <ProjectDetailView project={NEXT_PROJECT} prev={FEATURED_PROJECT} next={null} locale="uk" />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Гра 2048' })).toBeTruthy();
    expect(screen.queryByText(ukMessages.projects.coldStartNote)).toBeNull();
    expect(screen.queryByRole('link', { name: ukMessages.projects.liveDemoCta })).toBeNull();
    expect(screen.queryByText(ukMessages.projects.nextProject)).toBeNull();

    const prevLink = screen.getByRole('link', { name: /Chatter/ });
    expect(prevLink.getAttribute('href')).toBe('/projects/chatter');
  });
});
