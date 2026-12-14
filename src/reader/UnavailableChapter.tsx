import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { usePaperTone } from './useReadingStyle';
import { paperInk } from './readingStyle';
import '../styles/chapter-link.css';

export function UnavailableChapter({ reason, close }: { reason: string; close: () => void }) {
  const { paper } = usePaperTone();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="chapter-unavailable" ref={ref} data-dark-paper={!!paper.dark} style={paperInk(paper) as CSSProperties}
    aria-labelledby="chapter-problem" aria-describedby="chapter-reason"
    onCancel={event => { event.preventDefault(); close(); }}>
    <h2 id="chapter-problem">Chưa mở được chương</h2>
    <p id="chapter-reason">{reason} Mốc đọc cũ được giữ nguyên.</p>
    <button type="button" onClick={close}>Về thư viện</button>
  </dialog>;
}
