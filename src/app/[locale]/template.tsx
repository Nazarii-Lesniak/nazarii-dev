'use client';

import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';
import { usePathname } from '@/shared/i18n';

export default function LocaleTemplate({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div key={`${locale}:${pathname}`} className="animate-page-reveal">
      {children}
    </div>
  );
}
