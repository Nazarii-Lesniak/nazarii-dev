import { type RefObject, useEffect, useRef } from 'react';

interface UseModalDialogOptions {
  open: boolean;
  onClose: () => void;
  dialogRef: RefObject<HTMLDialogElement | null>;
  sheetRef: RefObject<HTMLDivElement | null>;
  initialFocusRef: RefObject<HTMLElement | null>;
  returnFocusRef: RefObject<HTMLElement | null>;
}

/** Synchronizes native `<dialog>` open state (with jsdom fallback), backdrop click, Escape, and focus return. */
export function useModalDialog({
  open,
  onClose,
  dialogRef,
  sheetRef,
  initialFocusRef,
  returnFocusRef,
}: UseModalDialogOptions) {
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      wasOpenRef.current = true;
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      initialFocusRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
      returnFocusRef.current?.focus();
    }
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
    const onCloseEvent = () => {
      if (wasOpenRef.current) onClose();
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('click', onClick);
    dialog.addEventListener('keydown', onKeyDown);
    dialog.addEventListener('close', onCloseEvent);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('click', onClick);
      dialog.removeEventListener('keydown', onKeyDown);
      dialog.removeEventListener('close', onCloseEvent);
    };
  }, [dialogRef, sheetRef, onClose]);
}
