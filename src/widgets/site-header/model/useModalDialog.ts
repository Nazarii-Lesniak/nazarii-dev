import { type RefObject, useEffect, useRef, useState } from 'react';

interface UseModalDialogOptions {
  open: boolean;
  onClose: () => void;
  dialogRef: RefObject<HTMLDialogElement | null>;
  sheetRef: RefObject<HTMLDivElement | null>;
  initialFocusRef: RefObject<HTMLElement | null>;
  returnFocusRef: RefObject<HTMLElement | null>;
}

const EXIT_TIMEOUT_MS = 500;

function closeDialogElement(dialog: HTMLDialogElement) {
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else dialog.removeAttribute('open');
}

// Synchronous fallback keeps jsdom tests and reduced-motion exits immediate without animation frames.
function shouldSkipExitAnimation(dialog: HTMLDialogElement): boolean {
  if (typeof dialog.getAnimations !== 'function') return true;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

export function useModalDialog({
  open,
  onClose,
  dialogRef,
  sheetRef,
  initialFocusRef,
  returnFocusRef,
}: UseModalDialogOptions) {
  const wasOpenRef = useRef(false);
  const transitionTokenRef = useRef(0);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const token = ++transitionTokenRef.current;

    if (open) {
      wasOpenRef.current = true;
      setIsClosing(false);
      dialog.removeAttribute('data-closing');
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      initialFocusRef.current?.focus();
      return;
    }

    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;

    if (shouldSkipExitAnimation(dialog)) {
      dialog.removeAttribute('data-closing');
      setIsClosing(false);
      closeDialogElement(dialog);
      returnFocusRef.current?.focus();
      return;
    }

    setIsClosing(true);
    dialog.setAttribute('data-closing', '');

    let cancelled = false;
    const animations = dialog.getAnimations({ subtree: true });

    const finalizeClose = () => {
      if (cancelled || token !== transitionTokenRef.current) return;
      dialog.removeAttribute('data-closing');
      setIsClosing(false);
      closeDialogElement(dialog);
      returnFocusRef.current?.focus();
    };

    if (animations.length === 0) {
      finalizeClose();
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    Promise.race([
      Promise.allSettled(animations.map((animation) => animation.finished)),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, EXIT_TIMEOUT_MS);
      }),
    ]).then(() => {
      if (timer !== undefined) clearTimeout(timer);
      finalizeClose();
    });

    return () => {
      cancelled = true;
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [open, dialogRef, initialFocusRef, returnFocusRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let pressedInside = false;
    const inSheet = (target: EventTarget | null) =>
      target instanceof Node && !!sheetRef.current?.contains(target);

    const onPointerDown = (e: PointerEvent) => {
      pressedInside = inSheet(e.target);
    };
    const onClick = (e: MouseEvent) => {
      if (!pressedInside && e.target instanceof Node && !inSheet(e.target)) onClose();
      pressedInside = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    const onCancel = (e: Event) => {
      if (e.cancelable) {
        e.preventDefault();
        onClose();
      }
    };
    const onCloseEvent = () => {
      if (wasOpenRef.current) onClose();
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('click', onClick);
    dialog.addEventListener('keydown', onKeyDown);
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onCloseEvent);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('click', onClick);
      dialog.removeEventListener('keydown', onKeyDown);
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onCloseEvent);
    };
  }, [dialogRef, sheetRef, onClose]);

  return { isClosing };
}
