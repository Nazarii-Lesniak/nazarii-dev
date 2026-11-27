import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE } from '@/shared/config';
import enMessages from '../../../../messages/en.json';
import { CopyEmailButton } from './CopyEmailButton';

function renderCopyButton() {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <CopyEmailButton />
    </NextIntlClientProvider>,
  );
}

describe('CopyEmailButton', () => {
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: originalClipboard,
    });
  });

  it('copies PROFILE.email, announces Copied outside the button, and resets after timeout', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderCopyButton();

    const button = screen.getByRole('button', { name: enMessages.contact.copyEmail });
    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(button.contains(status)).toBe(false);
    expect(status.textContent).toBe('');

    await act(async () => {
      fireEvent.click(button);
    });

    expect(writeText).toHaveBeenCalledWith(PROFILE.email);
    expect(status.textContent).toBe(enMessages.contact.emailCopied);
    expect(button.hasAttribute('disabled')).toBe(false);

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(status.textContent).toBe('');
  });

  it('shows failure feedback when clipboard write rejects and clears after timeout', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Denied'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderCopyButton();

    const button = screen.getByRole('button', { name: enMessages.contact.copyEmail });
    const status = screen.getByRole('status');

    await act(async () => {
      fireEvent.click(button);
    });

    expect(status.textContent).toBe(enMessages.contact.copyFailed);

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(status.textContent).toBe('');
  });

  it('ignores stale async copy resolutions and resets only after the latest click timer', async () => {
    let rejectFirst!: (reason?: unknown) => void;
    const writeText = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_resolve, reject) => {
            rejectFirst = reject;
          }),
      )
      .mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderCopyButton();
    const button = screen.getByRole('button', { name: enMessages.contact.copyEmail });
    const status = screen.getByRole('status');

    fireEvent.click(button);
    await act(async () => {
      fireEvent.click(button);
    });
    expect(status.textContent).toBe(enMessages.contact.emailCopied);

    await act(async () => {
      rejectFirst(new Error('Stale failure'));
    });
    expect(status.textContent).toBe(enMessages.contact.emailCopied);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(status.textContent).toBe(enMessages.contact.emailCopied);

    await act(async () => {
      fireEvent.click(button);
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(status.textContent).toBe(enMessages.contact.emailCopied);

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(status.textContent).toBe('');
  });
});
