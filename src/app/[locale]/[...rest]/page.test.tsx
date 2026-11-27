import { beforeEach, describe, expect, it, vi } from 'vitest';

const notFoundMock = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
);
const setRequestLocaleMock = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  notFound: notFoundMock,
}));

vi.mock('next-intl/navigation', () => ({
  createNavigation: () => ({
    Link: 'a',
    redirect: vi.fn(),
    usePathname: vi.fn(),
    useRouter: vi.fn(),
    getPathname: vi.fn(),
  }),
}));

vi.mock('next-intl/server', () => ({
  setRequestLocale: setRequestLocaleMock,
}));

import CatchAllPage from './page';

describe('Localized catch-all route', () => {
  beforeEach(() => {
    notFoundMock.mockClear();
    setRequestLocaleMock.mockClear();
  });

  it('calls setRequestLocale and notFound() for valid localized unmatched paths', async () => {
    await expect(
      CatchAllPage({ params: Promise.resolve({ locale: 'uk', rest: ['unknown'] }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(setRequestLocaleMock).toHaveBeenCalledWith('uk');

    await expect(
      CatchAllPage({ params: Promise.resolve({ locale: 'en', rest: ['projects'] }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(setRequestLocaleMock).toHaveBeenCalledWith('en');
    expect(notFoundMock).toHaveBeenCalledTimes(2);
  });

  it('calls notFound() immediately for unsupported locales without calling setRequestLocale', async () => {
    await expect(
      CatchAllPage({ params: Promise.resolve({ locale: 'fr', rest: ['unknown'] }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    expect(setRequestLocaleMock).not.toHaveBeenCalled();
    expect(notFoundMock).toHaveBeenCalledTimes(1);
  });
});
