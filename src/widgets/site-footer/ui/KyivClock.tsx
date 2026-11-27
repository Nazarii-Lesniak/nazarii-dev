'use client';

import { useEffect, useState } from 'react';

export interface KyivClockProps {
  label: string;
  locale: string;
}

function formatKyivTime(locale: string): string {
  return new Intl.DateTimeFormat(locale === 'uk' ? 'uk-UA' : 'en-GB', {
    timeZone: 'Europe/Kyiv',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());
}

/** Client-hydrated `Europe/Kyiv` clock with reserved `5ch` width to prevent CLS. */
export function KyivClock({ label, locale }: KyivClockProps) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(formatKyivTime(locale));
    update();
    const intervalId = window.setInterval(update, 15_000);
    return () => window.clearInterval(intervalId);
  }, [locale]);

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
      <span>{label}</span>
      <time dateTime={time ?? undefined} className="inline-block min-w-[5ch] tabular-nums text-ink">
        {time ?? '--:--'}
      </time>
    </span>
  );
}
