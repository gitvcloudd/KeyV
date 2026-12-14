import { BOOK_PALETTES } from '../data/catalog';
import React, { useRef, useState, useCallback, useLayoutEffect } from 'react';
import { BindingMode } from '../types/keyv';
import { inferDefaultBinding } from '../utils/bookFormatting';
import { ReaderPhase, ReaderSession } from './types';
import { CoverMotion } from './CoverMotion';
import { ReaderBody } from './ReaderBody';
import { useReaderLifecycle } from './useReaderLifecycle';
import { useBookEntry } from './useBookEntry';
import { useReaderTools } from './useReaderTools';
import { useReaderNavigation } from './ReaderNavigation';
import { ReaderSearchReturn } from './ReaderSearchReturn';
import { NavigatorSheet } from './NavigatorSheet';
import { ToolsIcon, useWideToolbar, useSavedPosition } from './ReaderTools';

import { usePaperSize, type ReadingMode } from './usePaperSize';
import { ReadingPanel } from './ReadingPanel';
import { ReaderFurniture } from './ReaderFurniture';
import { useReadingStyle } from './useReadingStyle';
import { lastPageMode, rememberPageMode } from './readingStyle';
import { PageNavigation, ReadingModePicker } from './PageNavigation';
import type { ChapterEntry } from './adjacentChapter';
import type { TextPoint } from './textAddress';
import type { BoundaryGuard, PageState, ReaderPaginationApi } from './paginationTypes';
import '../styles/reading-room.css';
import '../styles/reader-controls.css';
import '../styles/reading-style.css';
import '../styles/reading-panel.css';
import '../styles/reader-focus.css';
import '../styles/reader-area.css';

export const ReaderSurface: React.FC<{
  session: ReaderSession & { enter?: ChapterEntry };
  backLayer: React.MutableRefObject<(() => boolean) | undefined>;
  onBoundary: (direction: -1 | 1, preferred?: TextPoint, expected?: BoundaryGuard) => Promise<string | undefined>;
  onExit: () => void; onPhase: (phase: ReaderPhase) => void;
  onMotionEnd: () => void; onBinding: (mode: BindingMode) => void; onSaveError: (error: unknown) => void;
}> = ({ session: s, backLayer, onBoundary, onExit, onPhase, onMotionEnd, onBinding, onSaveError }) => {
  const root = useRef<HTMLDivElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const { searching, finish } = useReaderNavigation();
  const wide = useWideToolbar();
  const saved = useSavedPosition(s.book);
  const options = useReadingStyle();
  const { style, paper, variables } = options;
  const [panel, setPanel] = useState<'settings' | 'navigator'>();
  const paperSize = usePaperSize(shell, style.size, s.pageView === 'content', style.inset);
  const [priorMode, setPriorMode] = useState(() => paperSize.mode === 'scroll' ? lastPageMode() : paperSize.mode);
  const api = useRef<ReaderPaginationApi | null>(null);
  const [page, setPage] = useState<PageState>();
  const [boundaryMessage, setBoundaryMessage] = useState<string>();
  // A boundary warning can change the page count itself. Keep it visible
  // through that reflow, clearing it only after a real navigation.
  useLayoutEffect(() => setBoundaryMessage(undefined), [s.chapter, s.phase, searching]);
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);
  const locked = loading || paperSize.locked;

  const boundary = useCallback(async (direction: -1 | 1, preferred?: TextPoint, expected?: BoundaryGuard) => {
    if (inFlight.current || expected?.signal.aborted) return;
    // Only a committed turn past the start may go back to the title.
    // The scroll container calls this for explicit steps, never overscroll.
    if (direction < 0 && !searching && (s.preview || s.chapter?.chapterIndex === 1)) {
      onPhase('title');
      return;
    }
    inFlight.current = true;
    // A turned leaf stays mounted until the destination is revalidated.
    // Locking the paginator here would tear down its pending cancellation.
    if (!expected) setLoading(true);
    try {
      const message = await onBoundary(direction, preferred, expected);
      if (!expected?.signal.aborted) setBoundaryMessage(message);
    } finally {
      inFlight.current = false;
      if (!expected) setLoading(false);
    }
  }, [onBoundary, onPhase, s.preview, s.chapter, searching]);
  const step = (direction: -1 | 1) => {
    if (locked || inFlight.current) return;
    api.current?.step(direction);
  };
  const updatePage = useCallback((next: PageState) => {
    setPage(old => old && old.first === next.first && old.last === next.last &&
      old.total === next.total && old.ready === next.ready ? old : next);
  }, []);
  const selectMode = (mode: ReadingMode) => {
    if (locked || mode === paperSize.mode) return;
    api.current?.cancel();
    setBoundaryMessage(undefined);
    if (mode !== 'scroll') {
      setPriorMode(mode);
      rememberPageMode(mode);
    }
    paperSize.select(mode);
  };
  const furniture = (position: 'head' | 'foot') => ({
    position, page, columns: paperSize.columns,
    title: style.running === position ? s.chapter?.title.trim() || s.book.title.trim() : undefined,
    numbered: paperSize.paged && style.folio === position,
  });
  const visible = (position: 'head' | 'foot') => !!(furniture(position).title || furniture(position).numbered);
  const binding = inferDefaultBinding(s.book);
  const busy = ['preparing', 'arriving', 'opening', 'closing'].includes(s.phase);
  const closed = ['cover', 'arriving', 'preparing'].includes(s.phase);
  const textVisible = s.pageView === 'content' && !closed;

  const content = s.phase === 'content' && !!s.chapter;
  const tools = useReaderTools(root, { active: content, locked, searching, chapter: s.chapter,
    columns: paperSize.columns, api, step, exit: onExit, goBack: () => void finish(false) });
  const viewCover = content && !locked && !searching ? () => {
    api.current?.cancel();
    setPanel(undefined);
    onPhase('closing');
  } : undefined;
  const entry = useBookEntry(s.phase, !!s.chapter, onPhase, viewCover);
  useReaderLifecycle(root, s.phase, event => { tools.key(event); entry.key(event); });
  useLayoutEffect(() => {
    backLayer.current = tools.closeLayer;
    return () => { backLayer.current = undefined; };
  }, [backLayer, tools.closeLayer]);
  const advisory = s.notice || s.contentError || (s.preview ? 'Bản đọc thử · Không lưu tiến độ.' : saved);
  const fullLabel = !tools.canFull ? 'Trình duyệt không hỗ trợ toàn màn hình'
    : tools.full ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  const sample = { viewCover, title: s.chapter?.title.trim() || s.book.title.trim(), pageNumber: page?.first };
  const displayOptions = content && (!searching || wide);
  const show = (panel: 'navigator' | 'settings') => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.focus({ preventScroll: true });
    setPanel(panel);
  };
  const status = s.phase === 'preparing' ? 'Đang chuẩn bị sách…'
    : content ? boundaryMessage || advisory : advisory;
  return <div ref={root} className={`reader-portal binding-${binding}`} role="dialog" aria-modal="true"
    aria-label={`Phòng đọc · ${s.book.title}`} aria-busy={busy} tabIndex={-1}
    data-keyv-reader data-focused={tools.focused} data-searching={searching} aria-keyshortcuts={content ? viewCover ? 'F2 Alt+PageUp' : 'F2' : undefined}
    data-paper={paper.id} data-dark-paper={!!paper.dark} data-frame={style.frame}
    data-drop-cap={style.dropCap} data-indent={style.indent}
    data-align={style.align} data-inset={style.inset || undefined} data-head={visible('head')} data-foot={visible('foot')}
    data-paging={paperSize.paged} data-resizing={paperSize.locked} style={variables} data-phase={s.phase} data-reader-preview={s.preview}>
    <header onClickCapture={() => api.current?.cancel()} className="reader-toolbar" style={paperSize.style as React.CSSProperties} aria-hidden={tools.focused || undefined}>
      <button type="button" className="reader-tool" onClick={onExit} aria-label="Thoát phòng đọc">← <span>Quay lại</span></button>
      {content && <button className="reader-tool reader-nav-open" type="button" disabled={locked}
        onClick={show('navigator')} aria-label="Mục lục" aria-expanded={panel === 'navigator'} aria-haspopup="dialog"
        title="Mục lục, tìm kiếm và dấu trang"><ToolsIcon kind="contents" /></button>}
      {content && searching ? <ReaderSearchReturn /> : <span className="reader-toolbar-title">{s.book.title}</span>}
      {displayOptions && <ReadingModePicker mode={paperSize.mode} select={selectMode} columns={paperSize.columns} canPair={paperSize.canPair} disabled={locked} />}
      {displayOptions && <button type="button" className="reader-tool reader-fullscreen"
        onClick={tools.fullscreen} disabled={locked || !tools.canFull} aria-label={fullLabel}
        title={fullLabel}>
        <ToolsIcon kind={tools.full ? 'restore' : 'full'} />
      </button>}
      {(displayOptions || s.phase === 'title' || s.phase === 'cover') &&
        <div className="reader-binding-control" role="group" aria-label="Tùy chỉnh trang đọc">
        <button className="reading-open" disabled={locked} onClick={show('settings')}
          title={options.message || 'Tùy chỉnh đọc'} aria-description={options.message || undefined}
          aria-label="Tùy chỉnh đọc" aria-haspopup="dialog" aria-expanded={panel === 'settings'}>
          <span aria-hidden="true">Aa</span>
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>}
    </header>

    <div className="reader-status" role="status"
      data-saved={s.pageView === "content" && status === saved} data-quiet={tools.focused && status === saved}>{status}</div>

    <main className="reader-stage" aria-label="Sách đang mở">
      <div className={`reader-book-shell ${closed ? 'is-closed' : 'is-open'} ${s.phase === 'preparing' ? 'is-preparing' : ''}`}
        ref={shell} data-columns={paperSize.columns} style={{...paperSize.style, "--reader-case":(BOOK_PALETTES[s.book.pal] || BOOK_PALETTES.fjord).bg} as React.CSSProperties & Record<string, unknown>} data-page-view={s.pageView}>
        <div className="reader-case" aria-hidden="true" />
        <aside className="reader-endpaper" hidden={closed} aria-hidden={busy || closed || undefined}>
          <div className="reader-colophon">
            <p className="reader-page-kicker">{textVisible ? s.book.author : 'Giới thiệu tác phẩm'}</p>
            <h2>{s.book.title}</h2>
            <b aria-hidden="true">◆</b>
            <p>{textVisible && s.chapter ? s.chapter.title : s.book.summary || s.book.author}</p>
          </div>
        </aside>
        <div className="reader-right-page" aria-hidden={busy || closed || undefined}
          ref={node => { if (node) node.inert = busy || closed; }}>
          <div className="reader-title-page" hidden={s.pageView === 'content'} tabIndex={0} aria-label="Trang tên sách" aria-keyshortcuts="ArrowLeft ArrowRight" {...entry.gestures}>
            <p className="reader-page-kicker">{s.book.genre}</p>
            <h1>{s.book.title}</h1>
            <span className="reader-title-rule" aria-hidden="true">◆</span>
            <p className="reader-title-author">{s.book.author}</p>
            {s.book.translator && <p className="reader-title-translator">Dịch giả · {s.book.translator}</p>}
            {s.book.edition && <p className="reader-title-edition">{s.book.edition}</p>}
            {!s.chapter && s.book.summary && <p className="mobile-intro">{s.book.summary}</p>}
            <p className="reader-imprint">KeyV <span>Thư phòng cá nhân</span></p>
          </div>
          <div className="reader-content-page" hidden={s.pageView !== 'content'}
            onClickCapture={e => {
              if ((e.target as Element).closest('.reader-note-ref')) api.current?.cancel();
            }}>
            <ReaderFurniture {...furniture('head')} />
            <ReaderBody key={s.book.id + (s.chapter?.key || '')} book={s.book} chapter={s.chapter}
              pagination={{ columns: paperSize.columns, motion: style.motion, locked, apiRef: api, onPageState: updatePage,
                onBoundary: boundary, onMovement: boundaryMessage ? () => setBoundaryMessage(undefined) : undefined, enter: s.enter }}
              preview={s.preview} active={textVisible && s.phase === 'content'} restore={s.restore} error={s.contentError} onSaveError={onSaveError} />
            <ReaderFurniture {...furniture('foot')} />
          </div>
        </div>
        <div className="reader-spine-fold" aria-hidden="true" />
        {s.phase==='cover' && <button type="button" className="cover-hit" aria-label="Chạm bìa để mở" aria-keyshortcuts="Enter ArrowRight" {...entry.gestures}/>}
        {content && paperSize.canDrag && !loading && ([-1, 1] as const).map(side =>
          <div key={side} className="reader-resize-grip" data-side={side} {...paperSize.handle(side)} />)}
        <CoverMotion book={s.book} phase={s.phase} origin={s.origin} shell={shell} onDone={onMotionEnd} />
      </div>
    </main>

    <footer className="reader-footer" aria-hidden={tools.focused || undefined}>
      {content && <PageNavigation chapter={s.chapter!} step={step} paged={paperSize.paged}
        page={page} busy={paperSize.locked} loading={loading} warning={tools.warning} />}
      {s.phase === 'title' && <nav aria-label="Điều hướng sách" className="reader-page-navigation">
        <button type="button" className="reader-tool" aria-label="Trang trước" onClick={() => entry.turn(false)}>
          <span aria-hidden="true">←</span> Trước
        </button>
        {s.chapter && <button type="button" className="reader-tool" aria-label="Trang sau" onClick={() => entry.turn(true)}>
          {s.preview ? 'Đọc thử' : 'Bắt đầu đọc'} <span aria-hidden="true">→</span>
        </button>}
      </nav>}
      {s.phase === 'cover' && <p className="reader-entry-hint">Chạm hoặc vuốt sang trái để mở sách</p>}
      <div onClickCapture={() => api.current?.cancel()}>
        {content && !searching && <button type="button" className="reader-tool reader-focus-toggle"
          disabled={locked} aria-label="Thu công cụ" aria-keyshortcuts="F2" onClick={tools.toggle}
          title="Thu công cụ · Chạm giữa trang hoặc nhấn F2 để hiện lại"><ToolsIcon kind="focus" /></button>}
      </div>
    </footer>
    {panel === 'navigator' && content && <NavigatorSheet dismiss={() => setPanel(undefined)} />}
    {panel === 'settings' && !busy && <ReadingPanel options={options} dismiss={() => setPanel(undefined)}
      layout={{ ...paperSize, ...sample, select: selectMode, binding, onBinding, bindingEditable: s.bindingEditable,
        resumeMode: priorMode, hasTitle: !!(s.chapter?.title.trim() || s.book.title.trim()) }}/>}
  </div>;
};
