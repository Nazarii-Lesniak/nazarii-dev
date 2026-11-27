import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { LocaleSwitcher } from './LocaleSwitcher';

const replaceMock = vi.hoisted(() => vi.fn());

vi.mock('@/shared/i18n', () => ({
  routing: { locales: ['uk', 'en'] as const, defaultLocale: 'uk' as const },
  usePathname: () => '/projects/chatter',
  useRouter: () => ({ replace: replaceMock }),
}));

describe('LocaleSwitcher', () => {
  afterEach(() => {
    cleanup();
    replaceMock.mockReset();
  });

  it('renders inline UA and EN segmented buttons with fixed width and no dropdowns', () => {
    render(
      <NextIntlClientProvider locale="uk" messages={enMessages}>
        <LocaleSwitcher />
      </NextIntlClientProvider>,
    );

    const group = screen.getByRole('group', { name: enMessages.localeSwitcher.label });
    expect(group.querySelector('select')).toBeNull();

    const uaBtn = screen.getByRole('button', { name: enMessages.localeSwitcher.uk });
    const enBtn = screen.getByRole('button', { name: enMessages.localeSwitcher.en });

    expect(uaBtn.getAttribute('aria-pressed')).toBe('true');
    expect(enBtn.getAttribute('aria-pressed')).toBe('false');
    expect(uaBtn.className).toContain('w-10');
    expect(enBtn.className).toContain('w-10');
  });

  it('navigates to the target locale on the same pathname and skips current locale clicks', () => {
    render(
      <NextIntlClientProvider locale="uk" messages={enMessages}>
        <LocaleSwitcher />
      </NextIntlClientProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: enMessages.localeSwitcher.uk }));
    expect(replaceMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: enMessages.localeSwitcher.en }));
    expect(replaceMock).toHaveBeenCalledWith('/projects/chatter', { locale: 'en', scroll: false });
  });
});
