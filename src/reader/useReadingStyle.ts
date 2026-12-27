import { loadTypography, saveTypography, readingPresets, presetFields, type PresetField } from './readingPresets';
import { useEpubFont } from './useEpubFont';
import { useSystemDark } from '../utils/useSystemDark';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { hasRunningPreference, loadPaperChoices, loadReadingStyle, savePaperChoice, saveStyleChoice, typefaces, weightsOf, paperInk, originalReadingFace, readingFaceStack } from './readingStyle';
import type { ReadingStyle, Face, PaperMode } from './readingStyle';

type FontStatus = { key: string; alias?: string };

// The catalogue is text, not a local font probe. Only load the exact selected
// face and weight. A late promise for another selection cannot replace it.
function useFace(face: Face, weight: number) {
  const [loaded, setLoaded] = useState<FontStatus>();
  const key = face.id + '-' + weight;
  useEffect(() => {
    setLoaded(undefined);
    if (face.embedded) return;
    let active = true;
    const alias = 'KeyV-' + key;
    const suffix = weight === 700 ? ' Bold' : weight === 600 ? ' SemiBold' : '';
    const full = face.name + suffix;
    const sources = ['local("' + full + '")'];
    if (!suffix) sources.push('local("' + face.name + ' Regular")');
    else sources.push('local("' + face.name.replace(/ /g, '') + '-' + suffix.trim() + '")');
    if (face.id === 'palatino') sources.push('local("Book Antiqua' + suffix + '")');
    let local: FontFace | undefined;
    const failed = () => { if (active) setLoaded({ key }); };
    try {
      local = new FontFace(alias, sources.join(','), { weight: String(weight), display: 'swap' });
      local.load().then(font => {
        if (!active) return;
        document.fonts.add(font);
        setLoaded({ key, alias });
      }).catch(failed);
    } catch { failed(); }
    return () => { active = false; if (local) document.fonts?.delete(local); };
  }, [face, key, weight]);
  if (face.embedded) return { family: readingFaceStack(face), message: '' };
  const fallback = face.id === 'palatino' ? 'Georgia, serif' : originalReadingFace;
  const fallbackLabel = face.id === 'palatino' ? 'Georgia hoặc serif hệ thống' : 'Literata';
  if (loaded?.key !== key) return { family: fallback, message: 'Đang nạp ' + face.name + '… Tạm dùng ' + fallbackLabel + '.' };
  if (!loaded.alias) return {
    family: fallback, missing: true,
    message: 'Không nạp được ' + face.name + ' ' + weight + ' trên máy này. Đang dùng ' + fallbackLabel + '.',
  };
  return { family: '"' + loaded.alias + '", ' + fallback, message: '' };
}

export function usePaperTone() {
  const [choices, setChoices] = useState(loadPaperChoices);
  const systemDark = useSystemDark();
  const { mode: paperMode, previous } = choices;
  const systemTone = systemDark ? 'dark' : 'light';
  const paper = choices[paperMode === 'auto' ? systemTone : paperMode];
  function selectPaper(mode: PaperMode, selected = choices[mode === 'auto' ? systemTone : mode]) {
    savePaperChoice(mode, selected, selected.dark ? choices.light : choices.dark);
    setChoices({ ...choices, mode, [selected.dark ? 'dark' : 'light']: selected });
  }
  return { paper, previous, paperMode, selectPaper };
}

export function useReadingStyle(bookId: string, format?: string) {
  const epubBook = format==='EPUB' && bookId.startsWith('local-');
  const sourceKey='keyv.reader.book.v1.'+bookId+'.edition';
  const [original,setOriginal]=useState(()=>{
    try { return epubBook && localStorage.getItem(sourceKey)==='original'; } catch { return false; }
  });
  function selectEdition(value:boolean) {
    if(!epubBook || original===value) return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    setOriginal(value);
    try { localStorage.setItem(sourceKey,value?'original':'keyv'); } catch { /* session only */ }
  }
  const epubFont = useEpubFont(bookId, format);
  const [runningChosen, setRunningChosen] = useState(hasRunningPreference);
  const [base, setStyle] = useState(() => loadReadingStyle(bookId));
  const [typography, setTypography] = useState(() => loadTypography(bookId));
  const saved = {...base,...typography.overrides};
  function selectTypography(id:string) {
    const preset=readingPresets.find(p=>p.id===id);
    if(!preset && id!=='default')return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    if(epubFont.selected)epubFont.select('');
    const next={id,overrides:preset ? {...preset.style} : {}};
    saveTypography(bookId,next.id,next.overrides);
    setTypography(next);
  }
  const { paper, previous, paperMode, selectPaper } = usePaperTone();
  const face = typefaces.find(f => f.id === saved.font) ?? typefaces[0];
  const weights = weightsOf(face);
  const style = { ...saved, paper: paper.id, weight: weights.includes(saved.weight) ? saved.weight : 400 };
  const { family, message, missing } = useFace(face, style.weight);
  function choose<K extends Exclude<keyof ReadingStyle, 'paper'>>(key: K, choice: ReadingStyle[K]) {
    if (key === 'font' && epubFont.selected) epubFont.select('');
    if (style[key] === choice && (key !== 'running' || runningChosen)) return;
    if (key === 'running') setRunningChosen(true);
    if (key !== 'frame' && key !== 'motion') window.dispatchEvent(new Event('keyv:flush-reader'));
    if(typography.id!=='default' && (presetFields as readonly string[]).includes(key)) {
      const next={...typography,overrides:{...typography.overrides,[key as PresetField]:choice}};
      saveTypography(bookId,next.id,next.overrides);
      setTypography(next);
      return;
    }
    saveStyleChoice(key, choice, bookId);
    setStyle(current => ({ ...current, [key]: choice }));
  }
  const variables = {
    ...paperInk(paper),
    '--text-size': style.size + 'px', '--reading-face': epubFont.family ? epubFont.family + ', ' + family : family, '--reading-weight': style.weight,
    '--keyv-edition':original?'original':'keyv', '--keyv-initial-style':style.initialStyle,'--keyv-heading-style':style.headingStyle,'--keyv-drop-cap':String(style.dropCap),
    '--reading-leading': style.leading, '--reading-align': style.align,
    '--reading-paragraph-gap': style.paragraphGap + 'em', '--reading-indent': style.indent ? '1.4em' : '0px',
    '--reading-inset': style.inset ? style.inset + 'px' : undefined,
  } as CSSProperties;
  return { epubBook, original, selectEdition, style, typography:typography.id, selectTypography, runningChosen, face, weights, missing, paper, previous, paperMode, selectPaper, choose, variables, message, epubFont };
}
