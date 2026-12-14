import React from 'react';
import type { KvbChapterRecord } from '../types/keyv';
import type { PageState } from './paginationTypes';
import type { ReadingMode } from './usePaperSize';

export function ReadingModePicker({ mode, select, canPair, columns, disabled }: {
  mode: ReadingMode; select: (mode: ReadingMode) => void; canPair: boolean;
  columns: number; disabled: boolean;
}) {
  const narrowed = mode === 'double' && columns === 1;
  return <div className="reader-layout"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="3" y="4" width="18" height="16" rx="2"/><path d={mode === "scroll" ? "M7 9h10M7 13h10" : columns === 2 ? "M12 4v16" : "M7 8h10"} />
  </svg><select className="reader-mode" aria-label="Chế độ đọc" tabIndex={0} value={mode}
    title={narrowed ? 'Đang hiện một trang vì khổ giấy hẹp' : 'Chế độ đọc · ' + ({scroll:'Cuộn dọc',auto:'Tự động',single:'1 trang',double:'2 trang'})[mode]}
    disabled={disabled} onChange={event => select(event.target.value as ReadingMode)}>
    <option value="scroll">Cuộn dọc</option>
    <option value="auto">Tự động</option>
    <option value="single">1 trang</option>
    {(canPair || mode === 'double') &&
      <option value="double" disabled={!canPair}>{narrowed ? '2 → 1 trang' : '2 trang'}</option>}
  </select></div>;
}

export function PageNavigation({ step, chapter, paged, page, busy, loading, warning }: {
  step: (direction: -1 | 1) => void; chapter: KvbChapterRecord; paged: boolean;
  page?: PageState; busy: boolean; loading: boolean; warning: string;
}) {
  const pending = busy || loading || (paged && !page?.ready);
  const visible = !pending && paged && page && page.first > 0 && page.last >= page.first && page.last <= page.total;
  const range = visible ? (page.first === page.last ? page.first : page.first + '–' + page.last) + '/' + page.total : '';
  return <nav aria-label="Điều hướng chương" className="reader-page-navigation">
    <button type="button" className="reader-tool" onClick={() => step(-1)} disabled={pending} title={paged ? "Trang trước" : "Chương trước"} aria-label="Trang trước">
      <span aria-hidden="true">←</span><span className="reader-control-text"> Trước</span>
    </button>
    <span className="reader-folio" aria-live="polite" aria-atomic="true">
      {warning ? <span className="reader-full-warning" title={warning}>
        Toàn màn hình<br/>bị chặn
      </span> : <>
        <span>{chapter.role === 'volume' ? 'Quyển' : chapter.role === 'part' ? 'Phần' : 'Chương ' + chapter.chapterIndex}</span>
        {paged && <span aria-label={range ? 'Trang trong chương ' + range : undefined}>{range || (loading ? 'Đang mở…' : '…')}</span>}
      </>}
    </span>
    <button type="button" className="reader-tool" onClick={() => step(1)} disabled={pending} title={paged ? "Trang sau" : "Chương sau"} aria-label="Trang sau">
      <span className="reader-control-text">Sau </span><span aria-hidden="true">→</span>
    </button>
  </nav>;
}
