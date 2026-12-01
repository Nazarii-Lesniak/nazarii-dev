import { beforeEach, describe, expect, it, vi } from 'vitest';

const notFoundMock = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
);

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

import CatchAllPage from './page';

describe('Localized catch-all route', () => {
  beforeEach(() => {
    notFoundMock.mockClear();
  });

  it('calls notFound() for valid localized unmatched paths', async () => {
    await expect(
      CatchAllPage({ params: Promise.resolve({ locale: 'uk', rest: ['unknown'] }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    await expect(
      CatchAllPage({ params: Promise.resolve({ locale: 'en', rest: ['projects'] }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    expect(notFoundMock).toHaveBeenCalledTimes(2);
  });

  it('calls notFound() immediately for unsupported locales', async () => {
    await expect(
      CatchAllPage({ params: Promise.resolve({ locale: 'fr', rest: ['unknown'] }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    expect(notFoundMock).toHaveBeenCalledTimes(1);
  });
});
