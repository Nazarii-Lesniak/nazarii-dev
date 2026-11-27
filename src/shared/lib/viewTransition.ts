/** Runs a DOM or navigation update inside `document.startViewTransition` when supported and motion is allowed. */
export function runWithViewTransition(
  update: () => void,
  options?: { onFinish?: () => void },
): void {
  const onFinish = options?.onFinish;

  if (typeof document === 'undefined') {
    update();
    onFinish?.();
    return;
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
    update();
    onFinish?.();
    return;
  }

  const transition = document.startViewTransition(update);
  if (onFinish) {
    if (transition?.finished && typeof transition.finished.then === 'function') {
      void transition.finished.then(
        () => onFinish(),
        () => onFinish(),
      );
    } else {
      onFinish();
    }
  }
}
