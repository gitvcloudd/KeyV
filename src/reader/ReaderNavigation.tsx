import { useNavigationPress } from './useNavigationPress';
import { withEditionPaint } from './editionPaint';
import { createContext, useContext, useRef, type ReactNode, type MutableRefObject } from 'react';
import { chapterMeta } from '../db/chapterCatalog';
import { storageAdapter } from '../db/storageAdapter';
import type { KvbChapterMeta, KvbChapterRecord, ReadingLocation } from '../types/keyv';
import type { ReaderSession } from './types';
import type { VisiblePoint } from './textViewport';
import type { Hit, SearchPage } from './searchModel';
import { fingerprint, sourceLocation, validItem } from './navigationModel';
import { indexChapter, matchesLocation, sameReaderSource } from './textAddress';
import { isReaderChapter } from './validateContent';
import { persistReaderPosition } from './persistence';

type Origin = { phase?: 'cover' | 'title'; chapter: KvbChapterRecord; restore?: ReadingLocation; top?: number; notice?: string };
type Visit = { origin: Origin; hit?: Hit; contents: boolean };
export type NavigationState = {
  excursion?: Visit & { previous: Visit[] };
  epoch?: number;
  restoreTop?: number;
};
type Session = ReaderSession & NavigationState;
type Position = { point?: VisiblePoint; opening: boolean };
type Target = { meta: KvbChapterMeta; location?: ReadingLocation; hash?: string; hit?: Hit; link?: true };
export type Tool = 'toc' | 'find' | 'marks';
type PanelMemory = {
  spine?: boolean;
  epub: { filter: string; folded: Set<string>; top: number; focus?: string };
  active: Tool; filter: string; folded: Set<string>; query: string; result?: SearchPage;
  scroll: Partial<Record<Tool, number>>; focus?: string;
};
interface Value {
  session: Session;
  read: MutableRefObject<(() => Position) | undefined>;
  memory: PanelMemory;
  searching: boolean;
  go: (target: Target, signal: AbortSignal) => Promise<void>;
  finish: (resume: boolean) => Promise<void>;
}
const Navigation = createContext<Value | null>(null);
export class UnavailableContent extends Error {}
const changed = 'Nội dung đã thay đổi hoặc không còn trên thiết bị. Mốc cũ được giữ nguyên. Hãy mở lại sách.';
export function useReaderNavigation() {
  const value = useContext(Navigation);
  if (!value) throw new Error('Reader navigation missing');
  return value;
}

async function liveChapter(bookId: string, key: string) {
  const { chapter } = await storageAdapter.getReaderChapter(bookId, key);
  if (!isReaderChapter(chapter) || chapter.preview !== false) throw new Error(changed);
  return withEditionPaint(chapter);
}

export function ReaderNavigation({ session, update, children }: {
  session: Session; children: ReactNode;
  update: (from: Session, patch: Partial<Session>, jump: boolean) => void;
}) {
  useNavigationPress();
  const read = useRef<() => Position>();
  const memory = useRef<PanelMemory>({ active: 'toc', filter: '', folded: new Set(), query: '', scroll: {}, epub: { filter: '', folded: new Set(), top: 0 } });
  const { book, chapter, preview, excursion } = session;
  const jump = (target: Origin, next?: Session['excursion']) => {
    window.dispatchEvent(new Event('keyv:flush-reader'));
    update(session, {
      chapter: target.chapter, phase: target.phase ?? 'content',
      pageView: target.phase ? 'title' : 'content', restore: target.restore, restoreTop: target.top, notice: target.notice,
      intent: { mode: 'chapter', chapterKey: target.chapter.key }, excursion: next,
      epoch: (session.epoch ?? 0) + 1
    }, true);
  };

  const go = async ({ meta, location, hash, hit, link }: Target, signal: AbortSignal) => {
    if (!chapter || preview || meta.bookId !== book.id || meta.preview || !meta.revision) throw new Error(changed);
    const current = await liveChapter(book.id, chapter.key);
    signal.throwIfAborted();
    if (!sameReaderSource(chapter, current)) throw new Error(changed);
    const target = meta.key === chapter.key ? current : await liveChapter(book.id, meta.key);
    signal.throwIfAborted();
    // Pre-4G projections marked uncaptioned images as absent. An explicit
    // verification may open the fresh row, but never retarget a hit or mark.
    const verifyEmpty = !meta.downloaded && !location && !hash && !hit;
    const fresh = verifyEmpty ? chapterMeta(target) : meta;
    if (verifyEmpty && !fresh.downloaded) throw new UnavailableContent('Chương này chưa tải hoặc không có nội dung hiển thị.');
    if (!fresh.revision || !validItem(fresh, target) || (location && !matchesLocation(target, location)) ||
        (hash && hash !== await fingerprint(target))) throw new Error(changed);
    signal.throwIfAborted();
    if (!hit && !link && !excursion) {
      jump({ chapter: target, restore: location });
      return;
    }
    const position = read.current?.();
    const front = session.phase === 'cover' || session.phase === 'title' ? session.phase : undefined;
    if (!front && !position?.point && !position?.opening) {
      throw new Error('Trang này chưa có mốc chữ để quay lại. Hãy chuyển đến trang có chữ.');
    }
    const origin = {
      chapter, phase: front, notice: session.notice, top: position?.point?.top,
      restore: position?.point && !position.opening ? sourceLocation(chapter, position.point) : undefined
    };
    const contents = !!link && (chapter.epubRole === 'toc' ||
      /^(mục lục|contents|table of contents)$/iu.test(chapter.title.normalize('NFC').trim()));
    // Bound retained chapter snapshots, always keeping the original reading point.
    const previous = excursion ? [...excursion.previous, {
      origin: excursion.origin, hit: excursion.hit, contents: excursion.contents
    }] : [];
    if (previous.length > 7) previous.splice(1, 1);
    const notice = hit ? 'Đang xem kết quả · Chưa ghi tiến độ.' :
      link ? 'Đang xem liên kết · Chưa ghi tiến độ.' : 'Đang xem tạm · Chưa ghi tiến độ.';
    jump({ chapter: target, restore: location, notice }, { origin, hit, contents, previous });
  };

  const finish = async (resume: boolean) => {
    if (!excursion || !chapter || preview) return;
    const { origin } = excursion;
    try {
      if (!resume) {
        if (!sameReaderSource(origin.chapter, await liveChapter(book.id, origin.chapter.key))) throw new Error(changed);
        const previous = excursion.previous.slice();
        const last = previous.pop();
        jump(origin, last && { ...last, previous });
        return;
      }
      window.dispatchEvent(new Event('keyv:flush-reader'));
      const point = read.current?.().point;
      const block = point && indexChapter(chapter).find(item => item.id === point.blockId);
      if (!point || !block) {
        update(session, { notice: 'Hãy chọn một trang có chữ để đọc tiếp.' }, false);
        return;
      }
      // Only an explicit “Đọc từ đây” may turn this temporary visit into a
      // durable reading position. The adapter verifies the live source again.
      await persistReaderPosition(book, chapter, point, block.start + point.offset);
      update(session, { excursion: undefined, notice: undefined }, false);
    } catch {
      update(session, { notice: resume ? 'Chưa lưu được mốc. Hãy mở lại sách.' : changed }, false);
    }
  };

  return <Navigation.Provider value={{ session, read, memory: memory.current, searching: !!excursion, go, finish }}>
    {children}
  </Navigation.Provider>;
}
