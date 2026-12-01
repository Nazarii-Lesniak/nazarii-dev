import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it } from 'vitest';
import { PROFILE } from '@/shared/config';
import enMessages from '../../../../messages/en.json';
import { ContactSection } from './ContactSection';

describe('ContactSection', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders left-aligned uniform grid of contact tiles with copyable email and CV preview + download icon', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ContactSection />
      </NextIntlClientProvider>,
    );

    const section = container.querySelector('section#contact');
    expect(section).toBeTruthy();
    expect(container.querySelector('form')).toBeNull();
    expect(screen.queryByText(/^\d{2}\s*\//)).toBeNull();
    expect(container.querySelector(`a[href^="mailto:"]`)).toBeNull();
    const uniformGrid = section?.querySelector('.grid');
    expect(uniformGrid?.className).not.toContain('mx-auto');
    expect(uniformGrid?.children).toHaveLength(5);

    expect(
      screen.getByRole('heading', { level: 2, name: enMessages.contact.sectionTitle }),
    ).toBeTruthy();
    expect(screen.getByText('nazarii.lesniak@gmail.com')).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: `${enMessages.contact.copyEmail}: ${PROFILE.email}`,
      }),
    ).toBeTruthy();

    const telegramLink = screen.getByRole('link', { name: /Telegram/i });
    expect(telegramLink.getAttribute('href')).toBe(PROFILE.telegramUrl);
    expect(screen.getByText('t.me/nazarii_lesniak')).toBeTruthy();

    const linkedinLink = screen.getByRole('link', { name: /LinkedIn/i });
    expect(linkedinLink.getAttribute('href')).toBe(PROFILE.linkedinUrl);
    expect(screen.getByText('in/nazarii-lesniak')).toBeTruthy();

    const githubLink = screen.getByRole('link', { name: /GitHub/i });
    expect(githubLink.getAttribute('href')).toBe(PROFILE.githubUrl);

    const cvPreview = screen.getByRole('link', { name: enMessages.contact.cvPreviewAria });
    expect(cvPreview.getAttribute('href')).toBe(PROFILE.cvPath);
    expect(cvPreview.getAttribute('target')).toBe('_blank');

    const cvDownload = screen.getByRole('link', { name: enMessages.contact.cvDownloadAria });
    expect(cvDownload.getAttribute('href')).toBe(PROFILE.cvPath);
    expect(cvDownload.getAttribute('download')).toBe(PROFILE.cvFileName);
  });
});
