import { dismissReaderDialog } from './dialogMotion';
import React, { useLayoutEffect, useRef } from 'react';

export type Note = { number: number; text: string; trigger: HTMLButtonElement };

/** Keep notes outside the scrolling text/column tree. Native modal top layer
 * avoids clipping by the page and prevents any click-through or page turn. */
export function ReaderNote({ note, dismiss }: { note: Note; dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeNote = () => dismissReaderDialog(ref.current, dismiss);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const locate = () => {
      const t = note.trigger.getBoundingClientRect();
      const w = dialog.offsetWidth, h = dialog.offsetHeight;
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const x = note.trigger.isConnected ? t.left + t.width / 2 : width / 2;
      const y = !note.trigger.isConnected ? (height - h) / 2 :
        t.bottom + h + 22 <= height ? t.bottom + 10 : t.top - h - 10;
      dialog.style.left = Math.max(12, Math.min(width - w - 12, x - w / 2)) + 'px';
      dialog.style.top = Math.max(12, Math.min(height - h - 12, y)) + 'px';
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeNote();
      }
    };
    dialog.showModal();
    locate();
    const observer = new ResizeObserver(locate);
    observer.observe(dialog);
    window.addEventListener('keydown', keyboard, true);
    window.addEventListener('resize', locate);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', keyboard, true);
      window.removeEventListener('resize', locate);
      dialog.close();
      const root = dialog.parentElement?.querySelector<HTMLElement>('.reader-body-scroll');
      const trigger = root?.querySelector<HTMLButtonElement>(`[data-note-number="${note.number}"]`);
      (trigger ?? note.trigger).focus({ preventScroll: true });
    };
  }, [note, dismiss]);

  return <dialog ref={ref} className="reader-note" aria-labelledby="reader-note-title"
    onCancel={e => { e.preventDefault(); closeNote(); }}
    onClick={e => {
      e.stopPropagation();
      if (e.target === e.currentTarget) {
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeNote();
      }
    }}>
    <header><strong id="reader-note-title">Chú thích {note.number}</strong>
      <button type="button" aria-label="Đóng chú thích" onClick={closeNote}>×</button>
    </header>
    <div tabIndex={0} className="reader-note-text">{note.text}</div>
  </dialog>;
}
