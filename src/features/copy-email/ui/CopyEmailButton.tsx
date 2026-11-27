'use client';

import { Check, Copy, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '@/shared/config';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui';
import { copyTextToClipboard } from '../model/copyText';

type CopyStatus = 'idle' | 'copied' | 'failed';
const RESET_DELAY_MS = 2200;

export interface CopyEmailButtonProps {
  email?: string;
}

/** Copies the author email address with an external polite live-region confirmation. */
export function CopyEmailButton({ email = PROFILE.email }: CopyEmailButtonProps) {
  const t = useTranslations('contact');
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const requestId = ++requestIdRef.current;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const copied = await copyTextToClipboard(email);
    if (!mountedRef.current || requestId !== requestIdRef.current) return;

    setStatus(copied ? 'copied' : 'failed');
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setStatus('idle');
      }
      timerRef.current = null;
    }, RESET_DELAY_MS);
  };

  const Icon = status === 'copied' ? Check : status === 'failed' ? X : Copy;
  const feedback =
    status === 'copied' ? t('emailCopied') : status === 'failed' ? t('copyFailed') : '';

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleCopy}>
        <Icon className={cn('size-3.5', status === 'copied' && 'text-accent')} aria-hidden="true" />
        <span>{t('copyEmail')}</span>
      </Button>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'rounded-none font-mono text-xs tracking-wide uppercase transition-opacity duration-150 motion-reduce:transition-none',
          status === 'copied' && 'border border-accent/40 bg-accent-tint px-2 py-1 text-accent',
          status === 'failed' && 'border border-hairline-strong bg-surface px-2 py-1 text-ink',
          status === 'idle' && 'sr-only opacity-0',
        )}
      >
        {feedback}
      </span>
    </div>
  );
}
