'use client';

import { CheckCheck, Copy, Mail, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { PROFILE } from '@/shared/config';
import { cn } from '@/shared/lib/cn';
import { copyTextToClipboard } from '../model/copyText';

type CopyStatus = 'idle' | 'copied' | 'failed';
const RESET_DELAY_MS = 2000;

const BURST_PARTICLES = [
  { x: '-54px', y: '-34px', hollow: false, size: 'size-1.5' },
  { x: '-26px', y: '-48px', hollow: true, size: 'size-2' },
  { x: '8px', y: '-52px', hollow: false, size: 'size-1.5' },
  { x: '42px', y: '-42px', hollow: true, size: 'size-1.5' },
  { x: '62px', y: '-18px', hollow: false, size: 'size-2' },
  { x: '60px', y: '22px', hollow: false, size: 'size-1.5' },
  { x: '34px', y: '46px', hollow: true, size: 'size-2' },
  { x: '-6px', y: '50px', hollow: false, size: 'size-1.5' },
  { x: '-44px', y: '40px', hollow: true, size: 'size-1.5' },
  { x: '-62px', y: '10px', hollow: false, size: 'size-2' },
] as const;

export interface CopyEmailButtonProps {
  email?: string;
}

export function CopyEmailButton({ email = PROFILE.email }: CopyEmailButtonProps) {
  const t = useTranslations('contact');
  const [status, setStatus] = useState<CopyStatus>('idle');
  const [burstKey, setBurstKey] = useState(0);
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
    if (copied) {
      setBurstKey((prev) => prev + 1);
    }

    timerRef.current = setTimeout(() => {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setStatus('idle');
      }
      timerRef.current = null;
    }, RESET_DELAY_MS);
  };

  const ActionIcon = status === 'copied' ? CheckCheck : status === 'failed' ? X : Copy;
  const feedback =
    status === 'copied' ? t('emailCopied') : status === 'failed' ? t('copyFailed') : '';
  const isCopied = status === 'copied';

  return (
    <div className="relative h-full">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`${t('copyEmail')}: ${email}`}
        data-copy-status={status}
        className={cn(
          'group relative flex h-full w-full cursor-pointer flex-col gap-3 rounded-none border p-4 text-left transition-colors duration-300 ease-out active:scale-[0.985] motion-reduce:transform-none motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          isCopied
            ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
            : 'border-hairline bg-surface text-ink hover:border-accent hover:bg-surface-hover',
        )}
      >
        <div
          className={cn(
            'flex h-4 w-full items-center transition-colors duration-300',
            isCopied ? 'text-current' : 'text-muted group-hover:text-accent',
          )}
        >
          <Mail className="size-4" aria-hidden="true" />
        </div>

        <div className="mt-auto flex w-full items-end justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-mono text-xs font-medium tracking-wider uppercase">
              {t('emailLabel')}
            </span>
            <span
              className={cn(
                'font-mono text-xs break-all transition-colors duration-300',
                isCopied ? 'text-current/90' : 'text-muted',
              )}
            >
              {email}
            </span>
          </div>

          <span
            aria-hidden="true"
            className={cn(
              '-mr-1.5 -mb-1.5 inline-flex size-7 shrink-0 items-center justify-center transition-colors duration-300',
              isCopied ? 'text-current' : 'text-muted group-hover:text-accent',
            )}
          >
            <ActionIcon className="size-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>

      {burstKey > 0 ? (
        <span
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
        >
          {BURST_PARTICLES.map((particle) => (
            <span
              key={`${particle.x}-${particle.y}`}
              style={{ '--burst-x': particle.x, '--burst-y': particle.y } as CSSProperties}
              className={cn(
                'animate-click-burst absolute',
                particle.size,
                particle.hollow
                  ? 'border border-emerald-500 bg-transparent dark:border-emerald-400'
                  : 'bg-emerald-500 dark:bg-emerald-400',
              )}
            />
          ))}
        </span>
      ) : null}

      <span role="status" aria-live="polite" className="sr-only">
        {feedback}
      </span>
    </div>
  );
}
