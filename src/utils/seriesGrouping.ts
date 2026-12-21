import {
  BookRecord,
  DisplayLibraryItem,
  PersonaMode,
  ShelfFilter,
  SortMode
} from '../types/keyv';

export function getPersonaBookPool(books: BookRecord[], persona: PersonaMode): BookRecord[] {
  if (persona === 'few_books') {
    return books.filter((b) => b.id === 'tam-the-1' || b.id === 'kiem-lai');
  }
  if (persona === 'first_time') {
    return books.filter((b) => b.showcase);
  }
  return books;
}

// Explicit pins share one queue regardless of reading status. An unread
// book just pinned must not sit behind every older reading sample.
export function orderHomeBooks(books:BookRecord[]){
  const rank=(b:BookRecord)=>b.pinned?0:b.status==='reading'?1:b.showcase?2:3;
  return [...books].sort((a,b)=>rank(a)-rank(b)||b.updatedAt-a.updatedAt);
}

// Leave a slot for the verified reading location even when the shelf is full.
export function selectCrystalShelfBooks(
  books: BookRecord[],
  persona: PersonaMode,
  maxSlots = 8,
  activeDeskId?: string | null
): BookRecord[] {
  const pool = getPersonaBookPool(books, persona);
  const limit = Math.min(10,Math.max(1, maxSlots));

  let ordered: BookRecord[];
  if (persona === 'first_time') {
    ordered = pool.slice(0, limit);
  } else if (persona === 'few_books') {
    ordered = pool.slice(0, 2);
  } else {
    const pinnedOrReading = pool.filter((b) => b.pinned || b.status === 'reading');
    const rest = pool.filter((b) => !(b.pinned || b.status === 'reading'));
    ordered = [...pinnedOrReading, ...rest];
  }

  const visible = ordered.slice(0, limit);
  if (activeDeskId && !visible.some((b) => b.id === activeDeskId)) {
    const deskBook = ordered.find((b) => b.id === activeDeskId) || books.find((b) => b.id === activeDeskId);
    if (deskBook && visible.length > 0) {
      visible[visible.length - 1] = deskBook;
    }
  }
  return visible;
}

export function filterAndSortBooks(
  pool: BookRecord[],
  filter: ShelfFilter,
  sortBy: SortMode
): BookRecord[] {
  const filtered = pool.filter((b) => {
    if (filter === 'reading') return b.status === 'reading';
    if (filter === 'prose') return b.kind === 'prose';
    if (filter === 'comic') return b.kind === 'comic';
    if (filter === 'pdf') return b.kind === 'pdf';
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title, 'vi');
    if (sortBy === 'chapters') return (b.chapters || 0) - (a.chapters || 0);
    const scoreA = (a.status === 'reading' ? 200 : 0) + (a.pct || 0);
    const scoreB = (b.status === 'reading' ? 200 : 0) + (b.pct || 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
}

export function groupBooksIntoDisplayItems(
  rawList: BookRecord[],
  groupSeries: boolean
): DisplayLibraryItem[] {
  if (!groupSeries) {
    return rawList.map((book) => ({ type: 'single', book }));
  }

  const seriesMap = new Map<string, { seriesName: string; volumes: BookRecord[] }>();
  const orderedEntries: Array<
    { kind: 'single'; book: BookRecord } | { kind: 'series'; seriesName: string }
  > = [];

  for (const book of rawList) {
    if (!book.series) {
      orderedEntries.push({ kind: 'single', book });
      continue;
    }
    const existing = seriesMap.get(book.series);
    if (existing) {
      existing.volumes.push(book);
    } else {
      seriesMap.set(book.series, { seriesName: book.series, volumes: [book] });
      orderedEntries.push({ kind: 'series', seriesName: book.series });
    }
  }

  return orderedEntries.map((entry): DisplayLibraryItem => {
    if (entry.kind === 'single') {
      return { type: 'single', book: entry.book };
    }
    const group = seriesMap.get(entry.seriesName)!;
    const volumes = [...group.volumes].sort((x, y) => (x.seriesOrder || 0) - (y.seriesOrder || 0));
    if (volumes.length === 1) {
      return { type: 'single', book: volumes[0] };
    }
    const leadBook = volumes.find((v) => v.status === 'reading') || volumes[0];
    const sumPct = volumes.reduce((acc, v) => acc + (v.pct || 0), 0);
    return {
      type: 'series',
      seriesName: group.seriesName,
      leadBook,
      volumes,
      avgPct: Math.round(sumPct / volumes.length)
    };
  });
}
