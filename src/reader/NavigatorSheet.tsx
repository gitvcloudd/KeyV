import React, { useLayoutEffect, useRef } from 'react';
import { ReaderNavigator } from './ReaderNavigator';

// A modal is a sibling of the book, never a child of its clipped viewport.
// Android's keyboard can resize only the visual viewport. Keep these offsets
// on the sheet so a keyboard animation cannot resize or re-measure the text.
export function NavigatorSheet({ dismiss }: { dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const viewport = window.visualViewport;
    const resize = () => {
      if (!viewport || viewport.scale !== 1) return;
      dialog.style.setProperty('--available-height', viewport.height + 'px');
      dialog.style.setProperty('--keyboard-top', viewport.offsetTop + 'px');
      dialog.style.setProperty('--keyboard-gap',
        Math.max(0, innerHeight - viewport.offsetTop - viewport.height) + 'px');
    };
    resize();
    dialog.showModal();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      dialog.close();
    };
  }, []);
  return <dialog className="reader-navigator" aria-label="Mục lục, tìm kiếm và dấu trang" ref={ref}
    onCancel={e => { e.preventDefault(); dismiss(); }}
    onClick={e => {
      if (e.target !== e.currentTarget) return;
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
    }}>
    <ReaderNavigator onClose={dismiss} />
  </dialog>;
}
