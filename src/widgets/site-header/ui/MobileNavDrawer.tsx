'use client';

import { useTranslations } from 'next-intl';
import { type CSSProperties, type MouseEvent, type RefObject, useRef } from 'react';
import { Link } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { scrollToSection } from '@/shared/lib/smoothScroll';
import { Button } from '@/shared/ui';
import { useModalDialog } from '../model/useModalDialog';
import { AnimatedMenuIcon } from './AnimatedMenuIcon';

export interface MobileNavItem {
  href: '/#projects' | '/#stack' | '/#contact';
  sectionId: 'projects' | 'stack' | 'contact';
  label: string;
}

export interface MobileNavDrawerProps {
  id: string;
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  items: ReadonlyArray<MobileNavItem>;
  activeSection?: string | null;
}

const DIALOG_CLASS =
  'mobile-nav-dialog fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none rounded-none border-0 bg-transparent p-0 text-ink backdrop:overflow-hidden backdrop:overscroll-contain [&:modal]:overscroll-contain open:flex open:justify-end';

const DRAWER_LINK_CLASS =
  'mobile-nav-item border border-transparent px-3 py-2.5 font-mono text-xs font-medium tracking-wider text-ink uppercase transition-colors hover:border-hairline hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export function MobileNavDrawer({
  id,
  open,
  onClose,
  triggerRef,
  items,
  activeSection,
}: MobileNavDrawerProps) {
  const t = useTranslations('nav');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const { isClosing } = useModalDialog({
    open,
    onClose,
    dialogRef,
    sheetRef,
    initialFocusRef: closeBtnRef,
    returnFocusRef: triggerRef,
  });

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    onClose();
    if (scrollToSection(sectionId)) {
      event.preventDefault();
    }
  };

  return (
    <dialog ref={dialogRef} id={id} aria-label={t('mobileNavAria')} className={DIALOG_CLASS}>
      <div
        ref={sheetRef}
        className="mobile-nav-sheet flex h-full w-full max-w-xs flex-col rounded-none border-l border-hairline bg-surface"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-hairline px-4 sm:px-6">
          <span className="font-mono text-xs font-semibold tracking-wider text-ink">NL.dev</span>
          <Button
            ref={closeBtnRef}
            variant="outline"
            size="icon"
            className="size-9"
            aria-label={t('menuClose')}
            onClick={onClose}
          >
            <AnimatedMenuIcon open={open && !isClosing} />
          </Button>
        </div>

        <nav
          aria-label={t('mobileNavAria')}
          style={{ '--item-count': items.length } as CSSProperties}
          className="flex flex-1 flex-col gap-1 p-6"
        >
          {items.map((item, index) => {
            const isActive = activeSection === item.sectionId;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                style={{ '--item-index': index } as CSSProperties}
                onClick={(event) => handleLinkClick(event, item.sectionId)}
                className={cn(
                  DRAWER_LINK_CLASS,
                  isActive && 'border-l-2 border-l-accent bg-accent-tint text-accent',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </dialog>
  );
}
