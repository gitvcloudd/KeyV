import React from 'react';
import type { KvbChapterRecord } from '../types/keyv';
import type { PageState } from './paginationTypes';
import type { ReadingMode } from './usePaperSize';

export function ReadingModePicker({ mode, select, canPair, columns, disabled }: {
  mode: ReadingMode; select: (mode: ReadingMode) => void; canPair: boolean;
  columns: number; disabled: boolean;
}) {
  const narrowed = mode === 'double' && columns === 1;
  return <select className="reader-mode" aria-label="Chế độ đọc" tabIndex={0} value={mode}
    title={narrowed ? 'Đang hiện một trang vì khổ giấy hẹp' : 'Chế độ đọc'}
    disabled={disabled} onChange={event => select(event.target.value as ReadingMode)}>
    <option value="scroll">Cuộn dọc</option>
    <option value="auto">Tự động</option>
    <option value="single">1 trang</option>
    {(canPair || mode === 'double') &&
      <option value="double" disabled={!canPair}>{narrowed ? '2 → 1 trang' : '2 trang'}</option>}
  </select>;
}

export function PageNavigation({ step, chapter, paged, page, busy, loading }: {
  step: (direction: -1 | 1) => void; chapter: KvbChapterRecord; paged: boolean;
  page?: PageState; busy: boolean; loading: boolean;
}) {
  const pending = busy || loading || (paged && !page?.ready);
  const visible = !pending && paged && page && page.first > 0 && page.last >= page.first && page.last <= page.total;
  const range = visible ? (page.first === page.last ? page.first : page.first + '–' + page.last) + '/' + page.total : '';
  return <nav aria-label="Điều hướng chương" className="reader-page-navigation">
    <button type="button" className="reader-tool" onClick={() => step(-1)} disabled={pending} aria-label="Trang trước">
      <span aria-hidden="true">←</span><span className="reader-control-text"> Trước</span>
    </button>
    <span className="reader-folio" aria-live="polite" aria-atomic="true">
      <span>{chapter.role === 'volume' ? 'Quyển' : chapter.role === 'part' ? 'Phần' : 'Chương ' + chapter.chapterIndex}</span>
      {paged && <span aria-label={range ? 'Trang trong chương ' + range : undefined}>{range || (loading ? 'Đang mở…' : '…')}</span>}
    </span>
    <button type="button" className="reader-tool" onClick={() => step(1)} disabled={pending} aria-label="Trang sau">
      <span className="reader-control-text">Sau </span><span aria-hidden="true">→</span>
    </button>
  </nav>;
}

export function BookControlIcon({ title = false }: { title?: boolean }) {
  return <svg className="reader-control-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {title ? <path d="M5 3h14v18H5z M9 8h6 M10 12h4"/> :
      <path d="M6 3h12v15H6a2 2 0 0 0 0 4h12M4 20V5a2 2 0 0 1 2-2M8 3v15M17 18v4"/>}
  </svg>;
}
