import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../messages/en.json';
import ukMessages from '../../../messages/uk.json';
import NotFoundPage from './not-found';

vi.mock('@/shared/i18n', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe('Localized NotFoundPage', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders localized 404 copy and back-home link in English and Ukrainian', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <NotFoundPage />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText(enMessages.notFound.code)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: enMessages.notFound.title })).toBeTruthy();
    expect(screen.getByText(enMessages.notFound.description)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: enMessages.notFound.backHome }).getAttribute('href'),
    ).toBe('/');

    cleanup();

    render(
      <NextIntlClientProvider locale="uk" messages={ukMessages}>
        <NotFoundPage />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: ukMessages.notFound.title })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: ukMessages.notFound.backHome }).getAttribute('href'),
    ).toBe('/');
  });
});
