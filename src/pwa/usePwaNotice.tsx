import { useEffect, useRef, useState } from 'react';
import { useLibrary } from '../store/LibraryContext';
import { useReader } from '../reader/ReaderContext';
import { watchShell, type ShellNotice } from './watchShell';
import './notice.css';

export function usePwaNotice() {
  const { active } = useReader();
  const { ready, diagnostics, anyModalOpen, paletteMenuOpen, optionsMenuOpen, landMenuOpen, toastMessage } = useLibrary();
  const [notice, show] = useState<ShellNotice | null>(null);
  const [dismissed, dismiss] = useState('');
  const watcher = useRef<ReturnType<typeof watchShell>>();
  const idle = useRef(false);
  const durable = diagnostics.engine.startsWith('IndexedDB');
  idle.current = ready && durable && !active;

  useEffect(() => {
    // The production marker is absent in dev and in the downloadable HTML.
    if (!document.querySelector('meta[name="keyv-shell"]') || !window.isSecureContext ||
      !/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator)) return;
    const service = watchShell(() => idle.current, show);
    watcher.current = service;
    return () => service.dispose();
  }, []);
  useEffect(() => { watcher.current?.check(); }, [ready, durable, active]);

  if (!notice || notice.id === dismissed || !idle.current || anyModalOpen || paletteMenuOpen ||
    optionsMenuOpen || landMenuOpen || toastMessage) return null;
  return <aside className="keyv-pwa-notice" aria-label="Cập nhật KeyV" data-keyv-update={notice.kind}>
    <div role="status">
      {notice.kind === 'new' ? <>
        <strong>Đã có bản KeyV mới</strong>
        Đóng tất cả cửa sổ và thẻ KeyV, rồi mở lại để cập nhật.
      </> : notice.kind === 'interrupted' ? <>
        <strong>Chưa tải được bản mới</strong>
        KeyV vẫn dùng bản hiện tại. Hãy kiểm tra kết nối và dung lượng trống.
      </> : <>
        <strong>Chưa lưu được bản ngoại tuyến</strong>
        Hãy kiểm tra kết nối và dung lượng trống, rồi thử lại khi có mạng.
      </>}
    </div>
    <button type="button" onClick={() => dismiss(notice.id)}>
      {notice.kind === 'new' ? 'Để sau' : 'Đã hiểu'}
    </button>
  </aside>;
}
