import { runningTitle } from './editionLabels';
import { dismissReaderDialog } from './dialogMotion';
import { useEndpaper } from './useEndpaper';
import { flushSync } from 'react-dom';
import { BOOK_PALETTES } from '../data/catalog';
import React, { useRef, useState, useCallback, useLayoutEffect } from 'react';
import { BindingMode } from '../types/keyv';
import { inferDefaultBinding } from '../utils/bookFormatting';
import { ReaderPhase, ReaderSession } from './types';
import { SAMPLE_NOTICE } from './contentBridge';
import { CoverMotion } from './CoverMotion';
import { ReaderBody } from './ReaderBody';
import { useReaderLifecycle } from './useReaderLifecycle';
import { useBookWheel } from './useBookWheel';
import { useBookEntry } from './useBookEntry';
import { useReaderTools } from './useReaderTools';
import { useReaderNavigation } from './ReaderNavigation';
import { ReaderSearchReturn } from './ReaderSearchReturn';
import { NavigatorSheet } from './NavigatorSheet';
import { ToolsIcon, useWideToolbar, useSavedPosition } from './ReaderTools';

import { usePaperSize, type ReadingMode } from './usePaperSize';
import { GesturePanel } from './GesturePanel';
import { ReadingPanel } from './ReadingPanel';
import { ReaderFurniture } from './ReaderFurniture';
import { PagedReaderTools } from './PagedReaderTools';
import { ReaderGlass } from './ReaderGlass';
import { useReadingStyle } from './useReadingStyle';
import { lastPageMode, rememberPageMode, styleForReadingMode, type ReadingStyle } from './readingStyle';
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
import '../styles/reading-mobile.css';
import '../styles/reading-finish.css';
import '../styles/book-sequence.css';
import '../styles/reader-experience.css';
import '../styles/reader-layout.css';
import '../styles/reader-chrome.css';
import '../styles/reader-proportions.css';
import '../styles/reader-glass.css';
import '../styles/reader-print.css';
import '../styles/reader-edition.css';

export const ReaderSurface: React.FC<{
  session: ReaderSession & { enter?: ChapterEntry };
  backLayer: React.MutableRefObject<(() => boolean) | undefined>;
  onBoundary: (direction: -1 | 1, preferred?: TextPoint, expected?: BoundaryGuard) => Promise<string | undefined>;
  onExit: () => void; onPhase: (phase: ReaderPhase) => void;
  onMotionEnd: () => void; onBinding: (mode: BindingMode) => void; onSaveError: (error: unknown) => void;
}> = ({ session: s, backLayer, onBoundary, onExit, onPhase, onMotionEnd, onBinding, onSaveError }) => {
  const root = useRef<HTMLDivElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const { searching, finish, memory } = useReaderNavigation();
  const wide = useWideToolbar();
  const saved = useSavedPosition(s.book);
  const settings = useReadingStyle(s.book.id,s.book.format);
  const [panel, setPanel] = useState<'settings' | 'navigator' | 'gestures'>();
  const returnTool = useRef<string | null>(null);
  const paperSize = usePaperSize(s.book.id, shell, settings.style.size, s.pageView === 'content', settings.style.inset);
  const options = {
    ...settings,
    style: styleForReadingMode(settings.style, paperSize.paged, settings.runningChosen),
    choose<K extends Exclude<keyof ReadingStyle, 'paper'>>(key: K, choice: ReadingStyle[K]) {
      if (!paperSize.paged && (key === 'frame' || key === 'motion')) return;
      settings.choose(key, choice);
    },
  };
  const { style, paper, variables } = options;
  const [priorMode, setPriorMode] = useState(() => paperSize.mode === 'scroll' ? lastPageMode(s.book.id) : paperSize.mode);
  const api = useRef<ReaderPaginationApi | null>(null);
  const coverInside = useRef<HTMLElement>();
  const [page, setPage] = useState<PageState>();
  const [boundaryMessage, setBoundaryMessage] = useState<string>();
  // A boundary warning can change the page count itself. Keep it visible
  // through that reflow, clearing it only after a real navigation.
  useLayoutEffect(() => setBoundaryMessage(undefined), [s.chapter, s.phase, searching]);
  const [intro, setIntro] = useState(false);
  const summary = s.book.summary?.trim();
  const inIntro = !paperSize.paged && !!summary && intro;
  useLayoutEffect(() => {
    if (s.phase !== 'title' || paperSize.paged) setIntro(false);
  }, [s.phase, paperSize.paged]);
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);
  const locked = loading || paperSize.locked;

  const boundary = useCallback(async (direction: -1 | 1, preferred?: TextPoint, expected?: BoundaryGuard) => {
    if (inFlight.current || expected?.signal.aborted) return;
    // Only a committed turn past the start may go back to the title.
    // The scroll container calls this for explicit steps, never overscroll.
    if (direction < 0 && !searching && (s.preview || s.chapter?.chapterIndex === (s.firstReadable ?? 1))) {
      // onPhase flushes the reading position and tears down the paper layer.
      // Commit the title in that same frame, before the browser can repaint
      // the chapter that still sits underneath the last folded face.
      flushSync(() => { setIntro(!paperSize.paged); onPhase('title'); });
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
  }, [onBoundary, onPhase, s.preview, s.chapter, searching, paperSize.paged]);
  const step = (direction: -1 | 1, corner?: number) => {
    if (locked || inFlight.current) return;
    api.current?.step(direction, corner);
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
      // Returning to pagination starts with the book frame. Changing only
      // the number of pages must not override a deliberate flat choice.
      if (paperSize.mode === 'scroll') settings.choose('frame', 'physical');
      setPriorMode(mode);
      rememberPageMode(mode, s.book.id);
    }
    paperSize.select(mode);
  };
  const furniture = (position: 'head' | 'foot') => ({
    position, page, columns: paperSize.columns, book: s.book.title.trim(),
    title: style.running === position ? runningTitle(s.chapter) || s.book.title.trim() : undefined,
    numbered: paperSize.paged && style.folio === position,
  });
  const visible = (position: 'head' | 'foot') => !!(furniture(position).title || furniture(position).numbered);
  const binding = inferDefaultBinding(s.book);
  const busy = ['preparing', 'arriving', 'opening', 'closing'].includes(s.phase);
  const closed = ['cover', 'arriving', 'preparing'].includes(s.phase);
  const textVisible = s.pageView === 'content' && !closed;

  const content = s.phase === 'content' && !!s.chapter;
  const sharedControls = !searching;
  const phoneControls = sharedControls && paperSize.compact;
  const tools = useReaderTools(root, { policy: style, active: content, sharedControls, frontMatter: s.phase === "title", locked, searching, chapter: s.chapter,
    columns: paperSize.columns, api, step, goBack: () => void finish(false) });
  const viewCover = content && !locked && !searching ? () => {
    api.current?.cancel();
    coverInside.current = api.current?.coverFace?.();
    setPanel(undefined);
    onPhase('closing');
  } : undefined;
  const scrollFrontAction = paperSize.paged || searching || locked ? undefined
    : content ? { label: summary ? 'Về trang giới thiệu' : 'Về trang tên sách', action: () => {
        setPanel(undefined);
        setIntro(true); onPhase('title');
      } }
      : s.phase === 'title' ? { label: inIntro ? 'Về trang tên sách' : 'Về bìa sách', action: () => inIntro ? setIntro(false) : onPhase('closing') }
        : s.phase === 'cover' ? { label: 'Mở trang tên sách', action: () => onPhase('title') } : undefined;
  const board = useEndpaper(shell, s.phase, paperSize.columns === 1, style.motion);
  const fromTitle = useRef(false);
  const entry = useBookEntry(s.phase, style, board.blank || !!s.chapter || (!!summary && !paperSize.paged && !intro), next => {
    if (board.intercept(next)) return;
    if (!paperSize.paged && s.phase === 'title' && summary) {
      if (next === 'content' && !intro) { setIntro(true); return; }
      if (next === 'closing' && intro) { setIntro(false); return; }
    }
    fromTitle.current = next === 'content' && paperSize.paged;
    onPhase(next);
  }, viewCover, !board.blank && s.phase === 'title' && s.chapter && paperSize.paged && style.motion !== 'none' && !panel
    ? { chapter:s.chapter, commit:() => {
        fromTitle.current = false;
        flushSync(() => onPhase('content'));
      } }
    : undefined, phoneControls && !panel ? tools.toggle : undefined);
  useBookWheel(root, {
    paged: paperSize.paged, locked: busy || locked || !!panel,
    canUp: !searching && (content || s.phase === 'title'),
    canDown: !searching && (s.phase === 'cover' || (s.phase === 'title' && (!!s.chapter || (!!summary && !intro))) ||
      !!(content && !s.preview && s.chapter && s.chapter.chapterIndex < s.book.chapters)),
    chapter: content,
    advance: dir => {
      if (content) step(dir);
      else entry.turn(dir > 0);
    },
  });
  useReaderLifecycle(root, s.phase, event => { tools.key(event); entry.key(event); });
  useLayoutEffect(() => {
    backLayer.current = tools.closeLayer;
    return () => { backLayer.current = undefined; };
  }, [backLayer, tools.closeLayer]);
  const advisory = s.notice || s.contentError || (s.preview ? 'Bản đọc thử · Không lưu tiến độ.' : saved);
  const previewLabel = s.preview && !s.contentError && !boundaryMessage &&
    (!s.notice || s.notice === SAMPLE_NOTICE);
  const fullLabel = !tools.canFull ? 'Trình duyệt không hỗ trợ toàn màn hình'
    : tools.full ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  const sample = { viewCover, title: runningTitle(s.chapter) || s.book.title.trim(), pageNumber: page?.first };
  const displayOptions = content && (!searching || wide);
  const show = (panel: 'navigator' | 'settings' | 'gestures') => (e: { currentTarget: HTMLButtonElement }) => {
    e.currentTarget.focus({ preventScroll: true });
    returnTool.current = e.currentTarget.getAttribute('aria-label');
    setPanel(panel);
  };
  const dismissPanel = () => dismissReaderDialog(
    root.current?.querySelector<HTMLDialogElement>(':scope > dialog[open]') ?? null, restoreTool);
  const restoreTool = () => {
    if (tools.focused) tools.toggle();
    setPanel(undefined);
    // The launcher may move between the desktop rail and the phone dock
    // while a dialog is open. Return to its current instance after unmount.
    requestAnimationFrame(() => {
      const buttons = root.current?.querySelectorAll<HTMLButtonElement>('button[aria-label]');
      const current = [...(buttons ?? [])].find(button =>
        button.getAttribute('aria-label') === returnTool.current);
      current?.focus({ preventScroll: true });
    });
  };
  const shortcut = (tool: 'toc' | 'find' | 'marks') => (e: React.MouseEvent<HTMLButtonElement>) => {
    if (memory.active !== tool) memory.focus = undefined;
    memory.active = tool;
    show('navigator')(e);
  };
  const readingPhase = content || s.phase === 'title' || s.phase === 'cover';
  const pageTools = sharedControls && readingPhase;
  const openContents = phoneControls ? shortcut('toc') : show('navigator');
  const status = s.phase === 'preparing' ? 'Đang chuẩn bị sách…'
    : content ? boundaryMessage || advisory : advisory;
  // A warning remains available in the controls. Do not pin it over a line
  // of text indefinitely while the reader has put the tools away.
  const { compact } = paperSize;
  const [dismissed, setDismissed] = useState<string>();
  useLayoutEffect(() => {
    setDismissed(undefined);
    if (!tools.focused || !compact || previewLabel || status === saved || !status) return;
    const id = window.setTimeout(() => setDismissed(status), 5000);
    return () => clearTimeout(id);
  }, [status, compact, tools.focused, previewLabel, saved]);
  // Transfer thickness from fore-edge to fore-edge, without changing the
  // measured spread, the column widths or any persisted position.
  const portion = page?.ready && page.total > 1 ? (page.first - 1) / (page.total - 1) : 0;
  const turned = !content ? 0 : s.preview ? portion :
    ((s.chapter?.chapterIndex ?? 1) - 1 + portion) / Math.max(1, s.book.chapters);
  const readingControl = (displayOptions || s.phase === 'title' || s.phase === 'cover') &&
        <div className="reader-binding-control" role="group" aria-label="Tùy chỉnh trang đọc">
        <button className="reading-open" disabled={locked} onClick={show('settings')}
          title={options.message || 'Tùy chỉnh đọc'} aria-description={options.message || undefined}
          aria-label="Tùy chỉnh đọc" aria-haspopup="dialog" aria-expanded={panel === 'settings'}>
          <span aria-hidden="true">Aa</span>{compact && content && <span className="reader-pocket-label">Trình bày</span>}
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>;
  return <div ref={root} className={`reader-portal binding-${binding}`} role="dialog" aria-modal="true"
    aria-label={`Phòng đọc · ${s.book.title}`} aria-busy={busy} tabIndex={-1}
    data-keyv-reader data-edition={settings.epubBook ? settings.original ? "original" : "keyv" : undefined} data-epub-font={settings.epubFont.family ? "loaded" : settings.epubFont.error ? "error" : settings.epubFont.selected ? "pending" : undefined} data-focused={tools.focused} data-searching={searching} aria-keyshortcuts={content ? ['Escape', 'F2', paperSize.paged && 'Space Shift+Space', viewCover && 'Alt+PageUp'].filter(Boolean).join(' ') : undefined}
    data-paper={paper.id} data-dark-paper={!!paper.dark} data-frame={style.frame} data-page-motion={style.motion}
    data-typography={settings.typography} data-initial-style={style.initialStyle} data-heading-style={style.headingStyle} data-drop-cap={style.dropCap && !settings.original} data-indent={style.indent}
    data-align={style.align} data-inset={style.inset || undefined} data-head={visible('head')} data-foot={visible('foot')}
    data-mode={paperSize.mode} data-paging={paperSize.paged} data-resizing={paperSize.locked} style={variables} data-phase={s.phase} data-from-cover={s.origin ? 'true' : undefined} data-reader-preview={s.preview}>
    {s.phase === 'arriving' && s.origin && <div className="reader-arrival-desk" aria-hidden="true" />}
    <ReaderGlass />
    {phoneControls || <header onClickCapture={() => api.current?.cancel()} className="reader-toolbar" style={paperSize.style as React.CSSProperties} aria-hidden={tools.focused || undefined}>
      <button type="button" className="reader-tool" onClick={onExit} title="Thoát phòng đọc" aria-label="Thoát phòng đọc">{!compact && !searching ? <ToolsIcon kind="close"/> : "←"} <span>Quay lại</span></button>
      {!compact && !searching && (viewCover || s.phase === 'title') &&
        <button type="button" className="reader-tool desk-cover" title={scrollFrontAction?.label ?? 'Về bìa sách'}
          aria-label={scrollFrontAction?.label ?? 'Về bìa sách'}
          onClick={scrollFrontAction?.action ?? viewCover ?? (() => entry.turn(false))}><ToolsIcon kind="book"/></button>}
      {(content || pageTools) && !compact && !searching && <>
        {!s.preview && <button type="button" className="reader-tool desk-marks" title="Dấu trang"
          aria-label="Mở dấu trang" onClick={shortcut('marks')} disabled={locked}><ToolsIcon kind="mark"/></button>}
        <button type="button" className="reader-tool desk-find" title="Tìm trong sách"
          aria-label="Mở tìm kiếm" onClick={shortcut('find')} disabled={locked}><ToolsIcon kind="find"/></button>
      </>}
      {(content || pageTools) && !compact && <button className="reader-tool reader-nav-open" type="button" disabled={locked}
        onClick={openContents} aria-label="Mục lục" aria-expanded={panel === 'navigator'} aria-haspopup="dialog"
        title="Mục lục, tìm kiếm và dấu trang"><ToolsIcon kind="contents" /></button>}
      {content && searching ? <ReaderSearchReturn /> : <span className="reader-toolbar-title">{s.book.title}</span>}
      {(displayOptions || pageTools) && !compact && <ReadingModePicker mode={paperSize.mode} select={selectMode} columns={paperSize.columns} canPair={paperSize.canPair} disabled={locked} />}
      {(displayOptions || pageTools) && <button type="button" className="reader-tool reader-fullscreen"
        onClick={tools.fullscreen} disabled={locked || !tools.canFull} aria-label={fullLabel}
        title={fullLabel}>
        <ToolsIcon kind={tools.full ? 'restore' : 'full'} />
      </button>}
      {(!compact || !content) && readingControl}
    </header>}

    <div className="reader-status" role="status" data-preview-note={previewLabel}
      data-saved={status === saved}
      data-quiet={tools.focused && (status === saved || previewLabel || (compact && status === dismissed))}>{phoneControls && previewLabel && content ? 'Đọc thử · Không lưu tiến độ' : status}</div>

    <main className="reader-stage" aria-label="Sách đang mở">
      <div className={`reader-book-shell ${closed ? 'is-closed' : 'is-open'} ${s.phase === 'preparing' ? 'is-preparing' : ''}`}
        ref={shell} data-columns={paperSize.columns} style={{...paperSize.style, "--turned":Math.max(0, Math.min(1, turned)), "--reader-case":(BOOK_PALETTES[s.book.pal] || BOOK_PALETTES.fjord).bg} as React.CSSProperties & Record<string, unknown>} data-page-view={s.pageView}>
        <div className="reader-case" aria-hidden="true" />
        <aside className="reader-endpaper" hidden={closed} aria-hidden={busy || closed || undefined} onClick={() => {
          if (document.getSelection()?.isCollapsed) entry.turn(false);
        }}>
          <div className="reader-colophon" aria-hidden="true" />
        </aside>
        <div className="reader-right-page" aria-hidden={busy || closed || undefined}
          ref={node => { if (node) node.inert = busy || closed; }}>
          <div key={inIntro ? 'intro' : 'title'} className="reader-title-page" data-blank={board.blank} data-intro={inIntro} hidden={s.pageView === 'content'} tabIndex={0} aria-label={board.blank ? "Trang trắng sau bìa" : inIntro ? "Giới thiệu tác phẩm" : "Trang tên sách"} aria-keyshortcuts="ArrowLeft ArrowRight"
            onScroll={({ currentTarget }) => { currentTarget.dataset.scrollOffset = String(currentTarget.scrollTop); }} {...entry.gestures}>
            {!paperSize.paged && <button type="button" className="flow-link flow-prev"
              onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation(); entry.turn(false);}}>
              ↑ {inIntro ? 'Trang tên sách' : 'Bìa sách'}</button>}
            {inIntro ? <>
              <h1>Giới thiệu tác phẩm</h1><span className="reader-title-rule" aria-hidden="true">◆</span>
              <p className="mobile-intro">{summary}</p>
            </> : <>
            <p className="reader-page-kicker">{s.book.genre}</p>
            <h1>{s.book.title}</h1>
            <span className="reader-title-rule" aria-hidden="true">◆</span>
            <p className="reader-title-author">{s.book.author}</p>
            {s.book.translator && <p className="reader-title-translator">Dịch giả · {s.book.translator}</p>}
            {s.book.edition && <p className="reader-title-edition">{s.book.edition}</p>}
            <p className="reader-imprint">KeyV <span>Thư phòng cá nhân</span></p>
            </>}
            {!paperSize.paged && (s.chapter || (summary && !intro)) &&
              <button type="button" className="flow-link flow-next" onPointerDown={e=>e.stopPropagation()}
                onClick={e=>{e.stopPropagation();entry.turn(true);}}>
                {!intro && summary ? 'Giới thiệu' : runningTitle(s.chapter) || 'Bắt đầu đọc'} ↓</button>}
          </div>
          <div className="reader-content-page" hidden={s.pageView !== 'content'}
            onClickCapture={e => {
              if ((e.target as Element).closest('.reader-note-ref')) api.current?.cancel();
            }}>
            <ReaderFurniture {...furniture('head')} />
            <ReaderBody key={s.book.id + (s.chapter?.key || '')} book={s.book} chapter={s.chapter}
              previous={content && !locked && !searching ? () => step(-1) : undefined}
              next={content && !locked && !searching && !s.preview && s.chapter && s.chapter.chapterIndex < s.book.chapters ? () => step(1) : undefined}
              pagination={{ fromTitle, columns: paperSize.columns, motion: style.motion, locked, apiRef: api, onPageState: updatePage,
                onBoundary: boundary, onMovement: boundaryMessage ? () => setBoundaryMessage(undefined) : undefined, enter: s.enter }}
              preview={s.preview} active={textVisible && s.phase === 'content'} restore={s.restore} error={s.contentError} onSaveError={onSaveError} />
            <ReaderFurniture {...furniture('foot')} />
          </div>
        </div>
        {style.frame === 'physical' && !busy && !closed && <>
          {paperSize.columns === 2 && <i aria-hidden="true" className="paper-edge edge-read" />}
          <i aria-hidden="true" className="paper-edge edge-unread" />
        </>}
        <div className="reader-spine-fold" aria-hidden="true" />
        {s.phase==='cover' && <button type="button" className="cover-hit" aria-label="Chạm bìa để mở" aria-keyshortcuts="Enter ArrowRight" {...entry.gestures}/>}
        {s.phase === 'cover' && !paperSize.paged &&
          <button type="button" className="flow-link flow-cover" onClick={()=>onPhase('title')}>Trang tên sách ↓</button>}
        {content && paperSize.canDrag && !loading && ([-1, 1] as const).map(side =>
          <div key={side} className="reader-resize-grip" data-side={side} {...paperSize.handle(side)} />)}
        <CoverMotion inside={coverInside.current} paged={paperSize.paged} animate={settings.style.motion !== 'none'} book={s.book} phase={s.phase} origin={s.origin} shell={shell} onDone={onMotionEnd} />
      </div>
    </main>

    {phoneControls || <footer className="reader-footer" style={paperSize.style as React.CSSProperties} aria-hidden={tools.focused || undefined}>
      {content && <PageNavigation chapter={s.chapter!} step={step} paged={paperSize.paged}
        page={page} busy={paperSize.locked} loading={loading} warning={tools.warning} />}
      {s.phase === 'title' && <nav aria-label="Điều hướng sách" className="reader-page-navigation">
        <button type="button" className="reader-tool" title="Bìa sách" aria-label="Trang trước" onClick={() => entry.turn(false)}>
          <span aria-hidden="true">←</span><span className="reader-control-text"> Bìa sách</span>
        </button>
        {(s.chapter || board.blank) && <button type="button" className="reader-tool" title={runningTitle(s.chapter) || "Bắt đầu đọc"} aria-label="Trang sau" onClick={() => entry.turn(true)}>
          <span className="reader-control-text">{s.preview ? 'Đọc thử' : 'Bắt đầu đọc'}</span> <span aria-hidden="true">→</span>
        </button>}
      </nav>}

      {s.phase === 'cover' && paperSize.paged && <p className="reader-entry-hint">{compact ? 'Chạm giữa trang khi đọc để hiện công cụ' : 'Chạm hoặc vuốt sang trái để mở sách'}</p>}
      {content && compact && <nav className="reader-pocket-tools" aria-label="Công cụ đọc" onClickCapture={() => api.current?.cancel()}>
        <button className="reader-tool reader-nav-open" disabled={locked}
          onClick={show('navigator')} aria-label="Mục lục" aria-expanded={panel === 'navigator'} aria-haspopup="dialog">
          <ToolsIcon kind="contents"/><span>Mục lục</span>
        </button>
        {readingControl}
        <button className="reader-tool" disabled={locked} onClick={shortcut('find')}
          aria-label="Mở tìm kiếm" aria-haspopup="dialog"><ToolsIcon kind="find"/><span>Tìm kiếm</span></button>
      </nav>}
    </footer>}
    {phoneControls && <PagedReaderTools
      visible={s.phase !== 'preparing' && s.phase !== 'arriving' && !tools.focused}
      disabled={busy || locked}
      settingsMessage={options.message} onExit={onExit} frontAction={scrollFrontAction} onGestures={show('gestures')} onContents={openContents} onSettings={show('settings')}
      onSearch={shortcut('find')} onMarks={s.preview ? undefined : shortcut('marks')}
      onFull={tools.fullscreen} full={tools.full} fullLabel={fullLabel} canFull={tools.canFull}
      panel={panel} warning={tools.warning} cancelTurn={() => api.current?.cancel()}>
      {!paperSize.paged && !content && !busy && <nav className="reader-page-navigation" aria-label="Điều hướng sách">
        <button className="reader-tool" aria-label={closed ? 'Trang tên sách' : !inIntro && summary ? 'Giới thiệu' : 'Bắt đầu đọc'} onClick={() => entry.turn(true)}>→</button>
      </nav>}
      {content && <PageNavigation chapter={s.chapter!} step={step} paged={paperSize.paged} page={page}
        busy={locked} loading={loading} warning="" />}
    </PagedReaderTools>}
    {panel === 'navigator' && (content || pageTools) && <NavigatorSheet dismiss={dismissPanel} />}
    {panel === 'gestures' && <GesturePanel options={options} paged={paperSize.paged} dismiss={dismissPanel}/>}
    {panel === 'settings' && !busy && <ReadingPanel options={options} dismiss={dismissPanel}
      layout={{ ...paperSize, ...sample, select: selectMode, binding, onBinding, bindingEditable: s.bindingEditable,
        resumeMode: priorMode, hasTitle: !!(runningTitle(s.chapter) || s.book.title.trim()) }}/>}
  </div>;
};
