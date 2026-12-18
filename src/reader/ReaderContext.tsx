import { ReaderNavigation, type NavigationState } from './ReaderNavigation';
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChangedChapterError } from '../db/bookMutations';
import { useLibrary } from '../store/LibraryContext';
import { BindingMode } from '../types/keyv';
import { holdReaderUpdate } from '../pwa/readerUpdateGate';
import { chapterHash, chapterLink, readChapterHash, type ChapterLink } from './chapterLink';
import { useReaderBack } from './useReaderBack';
import { UnavailableChapter } from './UnavailableChapter';
import { pendingReaderWrites } from './persistence';
import { loadReaderContent } from './contentBridge';
import { prepareReaderAssets } from './prepareAssets';
import { ReaderIntent, ReaderSession } from './types';
import { adjacentChapter, type ChapterEntry } from './adjacentChapter';
import type { BoundaryGuard } from './paginationTypes';
import { ReaderSurface } from './ReaderSurface';
import { chapterRevision, sameReaderSource, type TextPoint } from './textAddress';

// Keep at most one exceptional in-spread marker for this open session.
// Its immutable source guards against legacy edits with unchanged revision.
type ReturnPoint = { chapter: NonNullable<ReaderSession['chapter']>; point: TextPoint };

interface ReaderValue {
  active: boolean;
  returnChapter?:string;
  openReader: (bookId: string, intent?: ReaderIntent) => void;
}
const ReaderContext = createContext<ReaderValue | null>(null);

export const ReaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { books, findBookById, closeAllModals, openDossier, dossierBookId, setBookBinding, showToast, setPage } = useLibrary();
  const [returnChapter,setReturnChapter]=useState<string>();
  const [session, setSession] = useState<(ReaderSession & NavigationState & { enter?: ChapterEntry; returnPoint?: ReturnPoint }) | null>(null);
  // LibraryProvider mounts us only after IndexedDB and its catalog are ready.
  const [link, setLink] = useState(() => chapterLink(location.hash));
  const [linkError, setLinkError] = useState('');
  const active = !!session || !!link;
  useLayoutEffect(() => {
    if (!active) return;
    const release = holdReaderUpdate();
    return () => { void pendingReaderWrites().then(() => release()); };
  }, [active]);
  const current = useRef(session);
  current.current = session;
  const request = useRef(0);
  const occupied = useRef(false);
  const returning = useRef<{ focus: HTMLElement | null; scroll: number; dossier: string | null; chapter?:string; innerScroll:number }>();
  const pendingRestore = useRef<number[]>([]);

  useEffect(() => () => {
    request.current++;
    pendingRestore.current.forEach(window.clearTimeout);
  }, []);

  useEffect(()=>{if(!dossierBookId && !session)setReturnChapter(undefined);},[dossierBookId,session]);

  const close = useCallback(() => {
    if (!occupied.current && !link) return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    request.current++;
    occupied.current = false;
    const origin = link ? undefined : returning.current;
    if (link) {
      setLink(undefined);
      setLinkError('');
      setPage('shelf');
    }
    returning.current = undefined;
    setSession(null);
    setReturnChapter(origin?.chapter);
    if (origin?.dossier) openDossier(origin.dossier);
    const timer = window.setTimeout(() => {
      window.scrollTo({ top: origin?.scroll || 0, behavior: 'instant' });
      const entry=origin?.chapter && [...document.querySelectorAll<HTMLElement>('[data-chapter-key]')].find(el=>el.dataset.chapterKey===origin.chapter);
      const panel=document.querySelector('.dossier-content');
      if(panel && origin) panel.scrollTop=origin.innerScroll;
      const target = origin?.focus?.isConnected ? origin.focus : entry ? entry
        : document.querySelector<HTMLElement>(origin?.dossier ? '[role="dialog"] [data-reader-entry]' : '#library-shell button');
      target?.focus({ preventScroll: true });
    }, 0);
    pendingRestore.current.push(timer);
  }, [link, openDossier, setPage]);

  const linkedChapter = link && session?.chapter && !session.excursion
    ? chapterHash(session.book.id, session.chapter.key) : undefined;
  const backLayer = useReaderBack(active, close, link, next => {
    // A pasted link or browser Forward supersedes any pending async open.
    window.dispatchEvent(new Event('keyv:flush-reader'));
    request.current++;
    occupied.current = false;
    returning.current = undefined;
    setSession(null);
    setLinkError('');
    setLink(next);
  }, linkedChapter);

  const openReader = useCallback(async (bookId: string, requested: ReaderIntent = { mode: 'auto' }) => {
    if (occupied.current) return;
    const linked = requested.mode === 'chapter' && requested.linked;
    if (link && !linked) return;
    const book = linked ? books.find(b => b.id === bookId) : findBookById(bookId);
    if (linked && !book) setLinkError('Sách này chưa có trong thư viện trên thiết bị.');
    if (!book) return;
    pendingRestore.current.forEach(window.clearTimeout);
    pendingRestore.current = [];
    occupied.current = true;
    setReturnChapter(undefined);
    const ticket = ++request.current;
    const focus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    returning.current = { focus, scroll: window.scrollY, dossier: dossierBookId, chapter:focus?.dataset.chapterKey, innerScroll:document.querySelector('.dossier-content')?.scrollTop || 0 };
    const subject = dossierBookId
      ? document.querySelector('.dossier-pedestal .book-3d-object')
      : document.querySelector('.home-trial .kv-hit[aria-pressed="true"]')
        ?? document.querySelector('.lectern-resting-cuboid:not(.is-hidden-for-flight)');
    const matches = dossierBookId ? dossierBookId === bookId : subject?.getAttribute('data-book-id') === bookId;
    const artwork = subject?.matches('.kv-hit') && subject.nextElementSibling?.querySelector('.cub-front-clip');
    const rect = matches ? (artwork || subject)?.getBoundingClientRect() : undefined;
    const intent = requested;
    closeAllModals();
    setSession({ book, intent, bindingEditable: books.some(b => b.id === book.id), phase: 'preparing', pageView: intent.mode === 'start' ? 'title' : 'content', preview: true,
      origin: rect && rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : undefined });
    try {
      const [content, assets] = await Promise.all([loadReaderContent(book, intent), prepareReaderAssets(book)]);
      if (request.current !== ticket) return;
      if (linked && !content.chapter) {
        setSession(null);
        setLinkError(content.contentError || content.notice || 'Chương này chưa được tải về thiết bị.');
        return;
      }
      const direct = (content.intent.mode === 'chapter' && !!content.chapter) ||
        (content.intent.mode === 'resume' && !!content.restore && !content.preview);
      setSession(previous => previous && ({ ...previous, ...content,
        book: assets.coverFailed ? { ...book, customCoverUrl: undefined } : book,
        notice: [content.notice, assets.notice].filter(Boolean).join(' '),
        pageView: direct ? 'content' : 'title',
        phase: direct ? 'content' : 'arriving' }));
    } catch {
      if (request.current !== ticket) return;
      if (linked) {
        setSession(null);
        setLinkError('Không đọc được chương trên thiết bị. Hãy kiểm tra quyền lưu trữ rồi thử lại.');
        return;
      }
      setSession(previous => previous && ({ ...previous, phase: 'cover', pageView: 'title',
        notice: 'Không đọc được nội dung trên thiết bị. Dữ liệu cũ được giữ nguyên; hãy thoát rồi thử lại.' }));
    }
  }, [link, books, findBookById, dossierBookId, closeAllModals]);

  const open = useRef(openReader);
  open.current = openReader;
  useEffect(() => {
    if (!link) return;
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      closeAllModals();
      const target = readChapterHash(link.hash);
      if (!target) setLinkError('Liên kết chương không hợp lệ.');
      else void open.current(target.bookId, { mode: 'chapter', chapterKey: target.chapterKey, linked: true });
    });
    return () => { live = false; };
  }, [link, closeAllModals]);

  const finishMotion = useCallback(() => {
    setSession(s => {
      if (!s) return s;
      if (s.phase === 'arriving') return { ...s, phase: 'cover' };
      if (s.phase === 'opening') return { ...s, phase: s.pageView };
      if (s.phase === 'closing') return { ...s, phase: 'cover' };
      return s;
    });
  }, []);

  useEffect(() => {
    // Mobile toolbars can emit resize without changing the page width.
    // CoverMotion remeasures the same pose; don't snap a 650 ms turn shut.
    let width = window.innerWidth;
    const resize = () => {
      if (width === window.innerWidth) return;
      width = window.innerWidth;
      setSession(s => !s ? s : s.phase === 'opening'
        ? { ...s, phase: s.pageView } : ['closing','arriving'].includes(s.phase) ? { ...s, phase: 'cover' } : s);
    };
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const changeBinding = async (bindingMode: BindingMode) => {
    const s = current.current;
    if (!s || !s.bindingEditable || ['opening', 'closing', 'arriving', 'preparing'].includes(s.phase)) return;
    const ticket = request.current;
    const release = holdReaderUpdate();
    try {
      await setBookBinding(s.book.id, bindingMode);
      if (request.current !== ticket) return;
      setSession(previous => previous?.book.id === s.book.id ? ({ ...previous, book: { ...previous.book, bindingMode } }) : previous);
    } catch {
      release(false);
      if (request.current === ticket) setSession(previous => previous && ({ ...previous,
        notice: 'Không lưu được kiểu bìa. Lựa chọn trước đó được giữ nguyên.' }));
    } finally {
      release();
    }
  };

  const changeChapter = useCallback(async (direction: -1 | 1, preferred?: TextPoint, expected?: BoundaryGuard) => {
    const from = current.current;
    if (!from || from.phase !== 'content') return;
    if (from.excursion) return 'Chọn “Đọc từ đây” để chuyển chương hoặc quay về câu cũ.';
    const ticket = request.current;
    if (expected?.blocked) return expected.blocked;
    if (!expected) window.dispatchEvent(new Event('keyv:flush-reader'));
    try {
      const target = await adjacentChapter(from, direction);
      if (expected?.signal.aborted) return;
      if (request.current !== ticket || current.current?.phase !== 'content' ||
          current.current.chapter !== from.chapter) return;
      if ('message' in target) return target.message;
      // The destination was measured before the drag. Another tab may
      // have rewritten it under the same key/revision in the meantime.
      if (expected?.chapter && !sameReaderSource(expected.chapter, target.chapter)) {
        return 'Nội dung chương đã thay đổi. Mốc cũ được giữ nguyên. Hãy mở lại sách.';
      }
      const last = from.returnPoint;
      const back = last?.chapter.key === target.chapter.key ? last : undefined;
      if (back && !sameReaderSource(back.chapter, target.chapter)) {
        return 'Nội dung chương đã thay đổi. Mốc cũ được giữ nguyên. Hãy mở lại sách.';
      }
      const restore = back && { chapterKey: target.chapter.key, contentRevision: chapterRevision(target.chapter),
        blockId: back.point.blockId, offset: back.point.offset };
      const returnPoint = preferred && from.chapter
        ? { chapter: from.chapter, point: { blockId: preferred.blockId, offset: preferred.offset } }
        : back ? undefined : last;
      setSession(previous => expected?.signal.aborted || !previous || previous.chapter !== from.chapter || previous.phase !== 'content'
        ? previous : { ...previous, ...target, intent: { mode: 'chapter', chapterKey: target.chapter.key },
          preview: false, contentError: undefined, restore, returnPoint, notice: undefined });
    } catch {
      if (request.current === ticket) return 'Chưa mở được chương. Hãy thử lại.';
    }
  }, []);

  const renderTicket = request.current;
  return <ReaderContext.Provider value={{ active, openReader, returnChapter }}>
    {children}
    {linkError && createPortal(<UnavailableChapter reason={linkError} close={close} />, document.body)}
    {session && createPortal(<ReaderNavigation session={session} update={(from, patch, jump) => {
      setSession(old => !old || old.chapter !== from.chapter || old.phase !== from.phase || old.epoch !== from.epoch
        ? old : { ...old, ...patch, ...(jump ? { enter: undefined, returnPoint: undefined } : {}) });
    }}><ReaderSurface key={session.book.id} session={session} backLayer={backLayer} onExit={close} onBoundary={changeChapter} onMotionEnd={finishMotion}
      onBinding={changeBinding} onPhase={phase => {
        window.dispatchEvent(new Event('keyv:flush-reader'));
        setSession(s => s && ({ ...s, phase, pageView: phase === 'content' || phase === 'title' ? phase : s.pageView }));
      }}
      onSaveError={error => {
        const notice = error instanceof ChangedChapterError
          ? 'Nội dung chương đã thay đổi. Mốc cũ được giữ nguyên. Hãy mở lại sách.'
          : 'Chưa lưu được vị trí đọc. Hãy thử lại trước khi đóng ứng dụng.';
        if (request.current === renderTicket) setSession(s => s && ({ ...s, notice }));
        else if (!occupied.current) showToast(`${session.book.title}: ${notice}`);
      }} /></ReaderNavigation>, document.body)}
  </ReaderContext.Provider>;
};

export function useReader() {
  const reader = useContext(ReaderContext);
  if (!reader) throw new Error('ReaderProvider missing');
  return reader;
}
