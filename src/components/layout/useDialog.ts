import { useEffect } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface KeyLike {
  key: string;
  shiftKey: boolean;
  preventDefault: () => void;
}

/** Lock page scroll while a dialog/drawer is open and restore the previous value on close. */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

export function getFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.getClientRects().length > 0,
  );
}

/** Keep Tab / Shift+Tab cycling inside the given container. */
export function trapTabKey(event: KeyLike, container: HTMLElement | null): void {
  if (event.key !== 'Tab') return;
  const focusable = getFocusable(container);
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (event.shiftKey) {
    if (!active || active === first || !container?.contains(active)) {
      event.preventDefault();
      last.focus();
    }
  } else if (!active || active === last || !container?.contains(active)) {
    event.preventDefault();
    first.focus();
  }
}
