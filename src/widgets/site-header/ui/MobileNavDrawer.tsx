'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type RefObject, useRef } from 'react';
import { PROFILE } from '@/shared/config';
import { Link } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { Button, buttonVariants } from '@/shared/ui';
import { useModalDialog } from '../model/useModalDialog';

export interface MobileNavItem {
  href: '/#projects' | '/#stack' | '/#contact';
  label: string;
}

export interface MobileNavDrawerProps {
  id: string;
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  items: ReadonlyArray<MobileNavItem>;
}

const DIALOG_CLASS =
  'fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none rounded-none border-0 bg-transparent p-0 text-ink backdrop:overflow-hidden backdrop:bg-canvas/75 backdrop:backdrop-blur-xs backdrop:overscroll-contain [&:modal]:overscroll-contain open:flex open:justify-end';

const DRAWER_LINK_CLASS =
  'border border-transparent px-3 py-2.5 font-mono text-xs font-medium tracking-wider text-ink uppercase transition-colors hover:border-hairline hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

/** Sharp 0px-radius modal navigation drawer backed by native `<dialog>`. */
export function MobileNavDrawer({ id, open, onClose, triggerRef, items }: MobileNavDrawerProps) {
  const t = useTranslations('nav');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useModalDialog({
    open,
    onClose,
    dialogRef,
    sheetRef,
    initialFocusRef: closeBtnRef,
    returnFocusRef: triggerRef,
  });

  return (
    <dialog ref={dialogRef} id={id} aria-label={t('mobileNavAria')} className={DIALOG_CLASS}>
      <div
        ref={sheetRef}
        className="flex h-full w-full max-w-xs flex-col rounded-none border-l border-hairline bg-surface p-6"
      >
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <span className="font-mono text-xs font-semibold tracking-wider text-ink uppercase">
            {'NL // '}
            {PROFILE.name}
          </span>
          <Button
            ref={closeBtnRef}
            variant="outline"
            size="icon"
            className="size-8"
            aria-label={t('menuClose')}
            onClick={onClose}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <nav aria-label={t('mobileNavAria')} className="mt-6 flex flex-1 flex-col gap-1">
          {items.map((item) => (
            <Link key={item.href} href={item.href} onClick={onClose} className={DRAWER_LINK_CLASS}>
              {item.label}
            </Link>
          ))}
          <a
            href={PROFILE.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'md' }),
              'mt-4 justify-center',
            )}
          >
            {t('cv')}
          </a>
        </nav>
      </div>
    </dialog>
  );
}
