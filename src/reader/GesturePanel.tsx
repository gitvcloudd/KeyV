import { useLayoutEffect, useRef } from 'react';
import { ToolsIcon } from './ReaderTools';
import type { useReadingStyle } from './useReadingStyle';

export function GesturePanel({ options, paged, dismiss }: {
  options: ReturnType<typeof useReadingStyle>; paged: boolean; dismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const { style, choose } = options;
  const zones = style.verticalTap ? ['trên', 'dưới'] : ['trái', 'phải'];
  if (style.reverseTap) zones.reverse();
  return <dialog ref={ref} className="reading-panel gesture-panel" aria-label="Cử chỉ"
    onCancel={e => { e.preventDefault(); dismiss(); }}
    onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
    <div>
      <header>
        <div className="reading-heading">
          <h2>Cử chỉ</h2>
          <button className="reading-close" aria-label="Đóng cử chỉ" onClick={dismiss}><ToolsIcon kind="close" /></button>
        </div>
      </header>
      <section>
        <p>Chạm giữa trang để ẩn hoặc hiện công cụ.</p>
        {paged ? <>
          <p>Vuốt sang trái để đọc tiếp, sang phải để quay lại. Kéo ngược để hủy.</p>
          <div className="reading-adjust">
            <button role="switch" aria-checked={style.verticalTap} onClick={() => choose('verticalTap', !style.verticalTap)}>Chạm mép trên và dưới</button>
            <button role="switch" aria-checked={style.wideTap} onClick={() => choose('wideTap', !style.wideTap)}>Mở rộng vùng chạm</button>
            <button role="switch" aria-checked={style.reverseTap} onClick={() => choose('reverseTap', !style.reverseTap)}>Đảo hướng chạm</button>
          </div>
          <p aria-live="polite">Chạm mép {zones[0]} để lùi, mép {zones[1]} để tiến.</p>
        </> : <p>Vuốt dọc để đọc trong chương. Dùng mũi tên ở dưới để chuyển chương hoặc trở về phần giới thiệu.</p>}
      </section>
    </div>
  </dialog>;
}
