import type { InitialStyle } from './readingPresets';
import { bookPreference } from './bookPreference';
import type { PageMotion } from './paginationTypes';

// IDs are stable. Paper and type are independent of the scene and of the
// book's binding. Legacy paper colours remain available for saved choices.
export type Paper = {
  id: string; name: string; bg: string; ink: string; dark?: boolean; grain?: string; accent?: string;
};
// Small self-contained paper tiles, painted by the browser as backgrounds.
// Their natural size keeps the same fibre scale on thumbnails and full pages.
function texture(frequency: string, opacity: number, fibres = '') {
  const tile = '<svg xmlns="http://www.w3.org/2000/svg" width="137" height="151">' +
    '<filter id="f"><feTurbulence type="fractalNoise" baseFrequency="' + frequency +
    '" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>' +
    '<rect width="100%" height="100%" filter="url(#f)" opacity="' + opacity + '"/>' +
    (fibres ? '<path fill="none" stroke="#624d2f" opacity=".12" stroke-width=".6" d="' + fibres + '"/>' : '') +
    '</svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(tile) + '")';
}
export function paperInk(paper: Paper) {
  return {
    '--reader-paper': paper.bg, '--reader-ink': paper.ink, '--paper-grain': paper.grain ?? 'none',
    '--reader-muted': paper.dark ? '#B5BDCA' : '#4B4A43',
    '--reader-accent': paper.accent ?? (paper.dark ? '#F2C88B' : '#77391F'),
    '--reader-rule': paper.dark ? '#6F7A85' : '#AAA9A3',
  };
}

export const papers: Paper[] = [
  { id: 'crisp', name: 'Trắng dịu', bg: '#FCFCFC', ink: '#1F2732', accent: '#A43929' },
  { id: 'quiet', name: 'Yên tĩnh', bg: '#E4E9EF', ink: '#182433' },
  { id: 'paper', name: 'Giấy in', bg: '#F3F2EE', ink: '#1E2229' },
  { id: 'bold', name: 'Đậm nét', bg: '#FFFFFF', ink: '#070B12' },
  { id: 'calm', name: 'Êm dịu', bg: '#EFE3CE', ink: '#2C2117' },
  { id: 'focus', name: 'Tập trung', bg: '#FAF6EC', ink: '#25201A' },
  { id: 'raw', name: 'Giấy mộc', bg: '#E9DECB', ink: '#32291C', accent: '#65442A',
    grain: texture('.24 .68', .28) + ',linear-gradient(108deg,#fffdf132,transparent 53%,#98775412)' },
  { id: 'vintage', name: 'Giấy cũ', bg: '#E8CB9F', ink: '#38220D', accent: '#733615',
    grain: texture('.09 .11', .19) + ',radial-gradient(ellipse at 46% 42%,#fff5d692 8%,#fff0cd4a 60%,#985c2a26)' },
  { id: 'do', name: 'Giấy dó', bg: '#EEEBD8', ink: '#2F3123', accent: '#54512C',
    grain: texture('.54 .47', .21,
      'M8 11l5 3m32 1l1 7m34-12l-9 4m40 12l3 -5M23 60l-6 3m28 4l12 -4m36 8l1 4m30 -20l-4 -3M6 103l6 -1m23 -12l-3 5m36 4l-8 1m26 32l5 -7m32 -14l-7 5M39 140l-8 -3') +
      ',radial-gradient(ellipse at 32% 27%,#fffef437,transparent 66%,#91925511)' },
  { id: 'night', name: 'Đêm than', bg: '#131720', ink: '#D6DEE9', dark: true },
  { id: 'night-navy', name: 'Đêm chàm', bg: '#0E1626', ink: '#CFDDF0', dark: true },
  { id: 'night-warm', name: 'Đêm ấm', bg: '#1B1714', ink: '#DFD3C3', dark: true },
  { id: 'night-moss', name: 'Đêm rêu', bg: '#101916', ink: '#CFE0DA', dark: true },
  { id: 'night-slate', name: 'Đêm xám', bg: '#1E2025', ink: '#DCDEE3', dark: true },
  { id: 'night-oled', name: 'Đêm OLED', bg: '#000000', ink: '#C4CDD9', dark: true },
];
const legacyPapers: Paper[] = [
  { id: 'ivory', name: 'Ngà', bg: '#FAF4E5', ink: '#30281E' },
  { id: 'white', name: 'Trắng', bg: '#FAFBFD', ink: '#202B3A' },
  { id: 'dark', name: 'Đêm', bg: '#202930', ink: '#EEE5D4', dark: true },
];

export type Face = { id: string; name: string; label?: string; embedded?: boolean };
export const faceGroups: Face[][] = [
  [
    { id: 'literata', name: 'Literata', label: 'Gốc', embedded: true },
    { id: 'jakarta', name: 'Plus Jakarta Sans', embedded: true },
    { id: 'georgia', name: 'Georgia' },
    { id: 'cambria', name: 'Cambria' },
    { id: 'times', name: 'Times New Roman' },
    { id: 'palatino', name: 'Palatino Linotype', label: 'Palatino' },
    { id: 'arial', name: 'Arial' },
    { id: 'segoe', name: 'Segoe UI' },
    { id: 'roboto', name: 'Roboto' },
    { id: 'notoserif', name: 'Noto Serif', embedded: true },
    { id: 'notosans', name: 'Noto Sans' },
    { id: 'dejavu', name: 'DejaVu Serif' },
    { id: 'courier', name: 'Courier New' },
    { id: 'menlo', name: 'Menlo' },
    { id: 'consolas', name: 'Consolas' },
  ],
  [
    { id: 'newsreader', name: 'Newsreader', embedded: true },
    { id: 'sourceserif', name: 'Source Serif 4', label: 'Source Serif', embedded: true },
    { id: 'lora', name: 'Lora', embedded: true },
    { id: 'ebgaramond', name: 'EB Garamond', embedded: true },
    { id: 'crimson', name: 'Crimson Pro', embedded: true },
    { id: 'alegreya', name: 'Alegreya', embedded: true },
    { id: 'bitter', name: 'Bitter', embedded: true },
    { id: 'vollkorn', name: 'Vollkorn', embedded: true },
    { id: 'merriweather', name: 'Merriweather' },
    { id: 'bevietnam', name: 'Be Vietnam Pro', embedded: true },
    { id: 'signika', name: 'Signika Negative', label: 'Signika', embedded: true },
    { id: 'plexmono', name: 'IBM Plex Mono', embedded: true },
    { id: 'jetmono', name: 'JetBrains Mono', embedded: true },
    { id: 'inter', name: 'Inter' },
    { id: 'lato', name: 'Lato' },
  ],
];
export const typefaces = faceGroups.flat();
// Keep the original HTML's order, followed by R4's system choices.
export const readingFaces = ['literata', 'newsreader', 'sourceserif', 'lora', 'ebgaramond',
  'crimson', 'alegreya', 'bitter', 'notoserif', 'vollkorn', 'palatino', 'bevietnam', 'signika',
  'plexmono', 'jetmono', 'georgia', 'times']
  .map(id => typefaces.find(face => face.id === id)!);

export const originalReadingFace = '"Literata", Cambria, Georgia, serif';
const faceFallbacks: Record<string, string> = {
  literata: 'Cambria, Georgia, serif',
  ebgaramond: 'Garamond, Georgia, serif',
  palatino: '"Book Antiqua", Georgia, serif',
  bevietnam: 'system-ui, sans-serif',
  signika: 'system-ui, sans-serif',
  plexmono: 'monospace',
  jetmono: 'monospace',
};

export function readingFaceStack(face: Face) {
  return '"' + face.name + '", ' + (faceFallbacks[face.id] ?? 'Georgia, serif');
}

export type Placement = 'off' | 'head' | 'foot';
export type ReadingStyle = {
  paper: string; font: string; size: number; weight: number; leading: number; inset: number;
  align: 'left' | 'justify'; frame: 'physical' | 'flat'; running: Placement; folio: Placement;
  verticalTap: boolean; wideTap: boolean; reverseTap: boolean;
  initialStyle: InitialStyle; headingStyle: 'centered' | 'left' | 'compact';
  motion: PageMotion; dropCap: boolean; indent: boolean; paragraphGap: number;
};

// Continuous reading has no book frame or page-turn animation. Keep the
// saved paged choices intact so an older preference cannot leak into scroll.
export function styleForReadingMode(style: ReadingStyle, paged: boolean, runningChosen: boolean): ReadingStyle {
  return paged ? style : {
    ...style, frame: 'flat', motion: 'none', running: runningChosen ? style.running : 'off',
  };
}

const prefix = 'keyv.reader.style.v1.';
function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function value(key: keyof ReadingStyle) { return read(prefix + key); }
function whole(raw: string | null, min: number, max: number, fallback: number) {
  if (!raw || !/^\d+$/.test(raw)) return fallback;
  const n = Number(raw);
  return n >= min && n <= max ? n : fallback;
}
function placement(p: string | null): Placement { return p === 'off' || p === 'foot' ? p : 'head'; }

export function hasRunningPreference() {
  const pref = value('running');
  return pref === 'head' || pref === 'off' || pref === 'foot';
}

export function priorPaper(): Paper | undefined {
  return legacyPapers[whole(read('keyv.reader.paper'), 0, 2, -1)];
}

export function loadReadingStyle(bookId: string): ReadingStyle {
  const oldSize = 15 + 2 * whole(read('keyv.reader.size'), 0, 6, 2);
  const paper = value('paper'), savedFont = value('font'), weight = Number(value('weight'));
  const font = savedFont === 'origin' ? 'literata' : savedFont === 'classic' ? 'palatino' : savedFont;
  const leading = Number(value('leading')), motion = read(bookPreference(bookId, 'motion'));
  const gap = value('paragraphGap');
  return {
    paper: papers.find(p => p.id === paper)?.id ?? priorPaper()?.id ?? 'crisp',
    font: typefaces.find(f => f.id === font)?.id ?? 'literata',
    size: whole(value('size'), 14, 32, oldSize),
    weight: [400, 600, 700].includes(weight) ? weight : 400,
    leading: leading >= 1.4 && leading <= 2.4 ? Math.round(leading * 20) / 20 : 1.6,
    inset: whole(value('inset'), 12, 84, 0),
    align: value('align') === 'left' ? 'left' : 'justify',
    frame: read(bookPreference(bookId, 'frame')) === 'flat' ? 'flat' : 'physical',
    running: placement(value('running')), folio: placement(value('folio')),
    initialStyle: value('initialStyle') === 'accent' ? 'accent' : value('initialStyle') === 'plain' ? 'plain' : value('initialStyle') === 'inline' ? 'inline' : 'auto',
    headingStyle: value('headingStyle') === 'left' ? 'left' : value('headingStyle') === 'compact' ? 'compact' : 'centered',
    dropCap: value('dropCap') !== 'false', indent: value('indent') !== 'false',
    paragraphGap: gap && /^(?:0(?:\.\d{1,2})?|1(?:\.00?)?)$/.test(gap) ? Number(gap) : .25,
    verticalTap: value('verticalTap') === 'true', wideTap: value('wideTap') === 'true',
    reverseTap: value('reverseTap') === 'true',
    motion: motion === 'slide' || motion === 'none' ? motion : 'flip',
  };
}

// Never write migration defaults on mount, or overwrite unrelated choices
// from a second tab. The old keys and the v2 paper ratios are read-only here.
export function saveStyleChoice<K extends keyof ReadingStyle>(key: K, choice: ReadingStyle[K], bookId?: string) {
  try { localStorage.setItem(bookId !== undefined && (key === 'frame' || key === 'motion')
    ? bookPreference(bookId, key) : prefix + key, String(choice)); }
  catch { /* Session-only when local storage is unavailable. */ }
}

export type PaperMode = 'auto' | 'light' | 'dark';
export const toneOf = (paper: Paper) => paper.dark ? 'dark' : 'light';

// A pre-4G explicit choice is manual, even on an OS using the opposite tone.
// Auto switches between the remembered papers without rewriting either.
export function loadPaperChoices() {
  const previous = priorPaper();
  const available = previous ? [...papers, previous] : papers;
  const selected = available.find(p => p.id === value('paper')) ?? previous;
  const mode: PaperMode = read(prefix + 'paperMode') === 'auto' || !selected ? 'auto' : toneOf(selected);
  function forTone(tone: 'light' | 'dark') {
    const id = read(prefix + tone + 'Paper');
    const remembered = available.find(p => p.id === id && toneOf(p) === tone);
    const prior = selected && toneOf(selected) === tone ? selected : undefined;
    return (mode === 'auto' ? remembered ?? prior : prior ?? remembered)
      ?? papers.find(p => toneOf(p) === tone)!;
  }
  return { previous, mode, light: forTone('light'), dark: forTone('dark') };
}

export function savePaperChoice(mode: PaperMode, paper: Paper, opposite: Paper) {
  try {
    // Remember a pre-4G choice before switching groups for the first time.
    const key = prefix + toneOf(opposite) + 'Paper';
    if (!read(key)) localStorage.setItem(key, opposite.id);
    localStorage.setItem(prefix + toneOf(paper) + 'Paper', paper.id);
    if (mode !== 'auto') saveStyleChoice('paper', paper.id);
    localStorage.setItem(prefix + 'paperMode', mode);
  } catch { /* Session-only. */ }
}

// Classic system families have no 600 face. Keep the user's saved weight
// for the next family rather than synthesising an intermediate cut.
const basicWeights = new Set(['georgia','cambria','times','palatino','arial','dejavu','courier','menlo','consolas']);
export function weightsOf(face: Face) {
  return basicWeights.has(face.id) ? [400, 700] : [400, 600, 700];
}

// Switching to scroll should not discard a deliberate column choice.
export function lastPageMode(bookId: string) {
  const value = read(bookPreference(bookId, 'pageMode'));
  return value === 'double' || value === 'single' ? value : 'auto';
}

export function rememberPageMode(mode: 'single' | 'double' | 'auto', bookId: string) {
  try { localStorage.setItem(bookPreference(bookId, 'pageMode'), mode); } catch { /* Current session only. */ }
}
