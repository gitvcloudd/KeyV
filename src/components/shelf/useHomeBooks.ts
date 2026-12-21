import { useEffect, useMemo, useState, useRef } from 'react';
import { storageAdapter } from '../../db/storageAdapter';
import { loadChapterContent } from '../../reader/contentBridge';
import { BookRecord, PersonaMode, ReadingProgressRecord } from '../../types/keyv';
import { getPersonaBookPool, selectCrystalShelfBooks } from '../../utils/seriesGrouping';

export type HomeEntry = {
  action: string;
  note: string;
  phoneAction?: string;
  phoneNote?: string;
  progress?: ReadingProgressRecord;
};
const unavailable = { action: 'Mở sách', phoneAction: 'Xem bìa', note: 'Chưa có nội dung trên thiết bị' };

async function inspect(id: string, progress?: ReadingProgressRecord): Promise<HomeEntry> {
  const data = await loadChapterContent(id, {mode:'resume'}, progress, 'inspect');
  if (!data.chapter?.blocks.length) return data.contentError
    ? {...unavailable, note:'Cần kiểm tra tệp nguồn', phoneNote:'Kiểm tra tệp nguồn'} : unavailable;
  if (data.preview) return {action:'Đọc thử', note:'Bản trích đọc · Không lưu tiến độ', phoneNote:'Không lưu tiến độ'};
  if (progress?.status === 'completed') return {action:'Đọc lại', note:'Đã đọc xong'};
  if (data.restore && progress?.status === 'reading' && Number.isFinite(progress.updatedAt))
    return {action:'Đọc tiếp', note:'Đang đọc', progress};
  if (progress?.location) return {action:'Đọc ngay', note:'Mốc đọc cũ không còn khớp', phoneNote:'Mốc cũ không khớp'};
  return {action:'Đọc ngay', note:'Có trên thiết bị'};
}

let retainedChoice:string|null|undefined;
export function useHomeBooks(books: BookRecord[], persona: PersonaMode, slots: number, reading: boolean) {
  const ordered = useMemo(()=>[...books].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned) || Number(b.status==='reading')-Number(a.status==='reading') ||
    (b.pinned||b.status==='reading'?b.updatedAt-a.updatedAt:Number(!!b.showcase)-Number(!!a.showcase)||b.updatedAt-a.updatedAt)),[books]);
  const pool = useMemo(() => getPersonaBookPool(books, persona), [books, persona]);
  const [choice, choose] = useState<string | null | undefined>(retainedChoice);
  const choiceRef = useRef(choice);
  choiceRef.current = choice;
  const [entries, setEntries] = useState(new Map<string, HomeEntry>());
  useEffect(()=>{retainedChoice=choice;},[choice]);
  useEffect(() => {
    if (reading) return;
    let live = true;

    async function refresh() {
      const records = await storageAdapter.listProgress();
      const map = new Map(records.map(p => [p.bookId,p]));
      const candidates = new Set(selectCrystalShelfBooks(ordered, persona, slots).map(b=>b.id));
      for (const b of pool) if (map.get(b.id)?.location) candidates.add(b.id);
      const retainedId = choiceRef.current;
      if (retainedId && pool.some(b=>b.id===retainedId)) candidates.add(retainedId);
      const next = new Map<string, HomeEntry>();
      await Promise.all([...candidates].map(async id => {
        next.set(id, await inspect(id,map.get(id)).catch(()=>unavailable));
      }));
      if (live) setEntries(next);
    }
    refresh().catch(()=>{ if(live) setEntries(new Map()); });
    return () => {live = false;};
  }, [pool, reading, ordered, persona, slots]);
  const latest = pool.filter(b=>entries.get(b.id)?.progress)
    .sort((a,b)=>entries.get(b.id)!.progress!.updatedAt - entries.get(a.id)!.progress!.updatedAt)[0];
  const trayBooks = selectCrystalShelfBooks(ordered, persona, slots, latest?.id);
  const retained = choice && pool.find(b=>b.id===choice);
  if (retained && !trayBooks.some(b=>b.id===choice) && trayBooks.length) {
    const index = trayBooks.length - (trayBooks[trayBooks.length-1].id === latest?.id ? 2 : 1);
    if (index >= 0) trayBooks[index] = retained;
  }
  const selected = choice === null ? undefined : trayBooks.find(b=>b.id===choice) ?? latest ?? trayBooks[0];
  return {trayBooks, latest, selected, entry:selected && entries.get(selected.id), choose};
}
