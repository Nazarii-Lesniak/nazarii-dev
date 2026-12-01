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

  it('copies PROFILE.email, turns green for 2 seconds without visible toast text, and resets', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderCopyButton();

    const button = screen.getByRole('button', {
      name: `${enMessages.contact.copyEmail}: ${PROFILE.email}`,
    });
    const status = screen.getByRole('status');
    expect(status.className).toContain('sr-only');
    expect(button.getAttribute('data-copy-status')).toBe('idle');

    await act(async () => {
      fireEvent.click(button);
    });

    expect(writeText).toHaveBeenCalledWith(PROFILE.email);
    expect(button.getAttribute('data-copy-status')).toBe('copied');
    expect(button.className).toContain('bg-emerald-600');
    expect(status.textContent).toBe(enMessages.contact.emailCopied);

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(button.getAttribute('data-copy-status')).toBe('copied');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(button.getAttribute('data-copy-status')).toBe('idle');
    expect(status.textContent).toBe('');
  });

  it('sets failed status when clipboard write rejects and clears after 2s', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Denied'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderCopyButton();

    const button = screen.getByRole('button', {
      name: `${enMessages.contact.copyEmail}: ${PROFILE.email}`,
    });

    await act(async () => {
      fireEvent.click(button);
    });

    expect(button.getAttribute('data-copy-status')).toBe('failed');

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(button.getAttribute('data-copy-status')).toBe('idle');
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
    const button = screen.getByRole('button', {
      name: `${enMessages.contact.copyEmail}: ${PROFILE.email}`,
    });

    fireEvent.click(button);
    await act(async () => {
      fireEvent.click(button);
    });
    expect(button.getAttribute('data-copy-status')).toBe('copied');

    await act(async () => {
      rejectFirst(new Error('Stale failure'));
    });
    expect(button.getAttribute('data-copy-status')).toBe('copied');

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(button.getAttribute('data-copy-status')).toBe('copied');

    await act(async () => {
      fireEvent.click(button);
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(button.getAttribute('data-copy-status')).toBe('copied');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(button.getAttribute('data-copy-status')).toBe('idle');
  });
});
