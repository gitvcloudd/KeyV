import { bookPreference } from './bookPreference';

export type PaperMode = 'auto' | 'single' | 'double';
export type ReadingMode = 'scroll' | PaperMode;
export type PaperChoice = { ratio: number; paired: boolean };
type Measures = Partial<Record<ReadingMode, PaperChoice>>;
type Preferences = { measures: Measures; legacy?: number };

const slots: PaperMode[] = ['auto', 'single', 'double'];
const ratioKey = 'keyv.reader.paperRatio';
const modeKey = (id: string) => bookPreference(id, 'mode');
const slotKey = (mode: ReadingMode) => ratioKey + '.v2.' + mode;

function local(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key: string, value: string) {
  try { localStorage.setItem(key, value); }
  catch { /* Private contexts retain this choice for the current reader only. */ }
}

export function isReadingMode(value: unknown): value is ReadingMode {
  return value === 'scroll' || slots.some(mode => mode === value);
}

export function initialMode(bookId: string): ReadingMode {
  const mode = local(modeKey(bookId));
  return isReadingMode(mode) ? mode : 'auto';
}

function validRatio(value: unknown): value is number {
  return typeof value === 'number' && value > 0 && value <= 1;
}

// Use independent keys so resizing or resetting one mode cannot clobber
// another tab's choice in a different mode. Leave the legacy number intact
// for older builds. A null slot is an explicit reset, not an invitation to
// re-import that number.
export function loadMeasures(mode: ReadingMode): Preferences {
  const measures: Measures = {};
  let upgraded = false;
  for (const key of [...slots, 'scroll'] as const) {
    const raw = local(slotKey(key));
    if (raw === null) continue;
    // A 4G scroll choice cannot adopt or invalidate the legacy paged width.
    if (key !== 'scroll') upgraded = true;
    try {
      const slot = JSON.parse(raw);
      if (validRatio(slot?.ratio)) measures[key] = { ratio: slot.ratio, paired: slot.paired === true };
    } catch { /* Ignore an invalid slot without losing the others. */ }
  }
  if (upgraded) return { measures };
  const legacy = Number(local(ratioKey));
  if (!validRatio(legacy)) return { measures };
  // Old builds kept a single number even in scroll mode. When its owner
  // is unknown, defer the adoption to the first paged choice.
  if (mode !== 'scroll') measures[mode] = { ratio: legacy, paired: false };
  return { measures, legacy };
}

export function changeMode(current: Preferences, next: ReadingMode, legacyFits: boolean, bookId: string) {
  const { measures, legacy } = current;
  let result = current;
  if (legacy) {
    const owner = slots.find(key => measures[key]);
    const slot = owner ?? (next === 'double' && !legacyFits ? 'single' : next);
    // Associate the number before replacing the last selected mode. A
    // different tab may already have adopted it while this tab was open.
    const latest = loadMeasures(initialMode(bookId));
    if (!latest.legacy) result = latest;
    else if (slot !== 'scroll') result = saveMeasure(current, slot, { ratio: legacy, paired: false });
  }
  remember(modeKey(bookId), next);
  return result;
}

export function saveMeasure(current: Preferences, mode: ReadingMode, choice?: PaperChoice) {
  if (mode === 'scroll' && !choice && !current.measures.scroll) return current;
  const next = { ...current.measures };
  if (choice) next[mode] = choice;
  else delete next[mode];
  remember(slotKey(mode), JSON.stringify(choice ?? null));
  return mode === 'scroll' ? { ...current, measures: next } : { measures: next };
}
