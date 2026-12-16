import { useLayoutEffect } from 'react';

// All blocking library dialogs are mounted in the same portal, outside the library shell.
export function useModalFocus(open: boolean, screen: string | null) {
  useLayoutEffect(() => {
    if (!open) return;
    const shell = document.getElementById('library-shell');
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const inert = shell?.inert;
    if (shell) shell.inert = true;
    document.body.style.overflow = 'hidden';

    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const dialog = document.querySelector('#overlay-root [aria-modal="true"]');
      if (!dialog) return;
      const controls = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button, input, select, a[href], summary, [tabindex]'
      )).filter(node => !node.matches(':disabled') && node.tabIndex >= 0 &&
        node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
      if (!controls.length) return;
      const index = controls.indexOf(document.activeElement as HTMLElement);
      if (index === -1 || index === (event.shiftKey ? 0 : controls.length - 1)) {
        event.preventDefault();
        controls[event.shiftKey ? controls.length - 1 : 0].focus();
      }
    };
    document.addEventListener('keydown',trap);
    return () => {
      document.removeEventListener('keydown',trap);
      if (shell) shell.inert = !!inert;
      document.body.style.overflow = overflow;
      if (previous?.isConnected && !previous.matches(':disabled')) previous.focus({preventScroll:true});
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const modal = document.querySelector('#overlay-root [aria-modal="true"]');
    if (!modal || modal.contains(document.activeElement)) return;
    const first = modal.querySelector<HTMLElement>('.spotlight-text-field, .close-circle-btn');
    first?.focus({ preventScroll:true });
  }, [open,screen]);
}
