import { useState } from 'react';
import { useReaderNavigation } from './ReaderNavigation';
import '../styles/reader-navigator.css';

export function ReaderSearchReturn() {
  const { finish } = useReaderNavigation();
  const [busy, setBusy] = useState(false);
  const leave = async (resume: boolean) => {
    if (busy) return;
    setBusy(true);
    try { await finish(resume); } finally { setBusy(false); }
  };
  return <div className="reader-return" role="group" aria-label="Xem kết quả">
    <button type="button" disabled={busy} onClick={() => leave(false)}>Về câu cũ</button>
    <button type="button" disabled={busy} onClick={() => leave(true)}>Đọc từ đây</button>
  </div>;
}
