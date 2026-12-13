import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { loadReadingStyle, papers, priorPaper, saveStyleChoice, typefaces } from './readingStyle';
import type { ReadingStyle, Face } from './readingStyle';

const fallback = '"Literata", serif';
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
  if (face.embedded) return {
    family: face.id === 'jakarta' ? '"Plus Jakarta Sans", ' + fallback : fallback,
    message: '',
  };
  if (loaded?.key !== key) return { family: fallback, message: 'Đang nạp ' + face.name + '… Tạm dùng Literata.' };
  if (!loaded.alias) return {
    family: fallback,
    message: 'Không nạp được ' + face.name + ' ' + weight + ' trên máy này. Đang dùng Literata.',
  };
  // The embedded fallback also covers Vietnamese glyphs absent in a local face.
  return { family: '"' + loaded.alias + '", ' + fallback, message: '' };
}

export function useReadingStyle() {
  const [style, setStyle] = useState(loadReadingStyle);
  const [previous] = useState(priorPaper);
  const face = typefaces.find(f => f.id === style.font) ?? typefaces[0];
  const paper = papers.find(p => p.id === style.paper) ?? previous ?? papers[0];
  const { family, message } = useFace(face, style.weight);
  function choose<K extends keyof ReadingStyle>(key: K, choice: ReadingStyle[K]) {
    if (style[key] === choice) return;
    if (key !== 'paper' && key !== 'frame' && key !== 'motion') window.dispatchEvent(new Event('keyv:flush-reader'));
    saveStyleChoice(key, choice);
    setStyle(current => ({ ...current, [key]: choice }));
  }
  const variables = {
    '--reader-paper': paper.bg, '--reader-ink': paper.ink, '--paper-grain': paper.grain ?? 'none',
    '--reader-muted': paper.dark ? '#B5BDCA' : '#4F4C48',
    '--reader-accent': paper.dark ? '#F2C88B' : '#77391F',
    '--reader-rule': paper.dark ? '#6F7A85' : '#AAA9A3',
    '--text-size': style.size + 'px', '--reading-face': family, '--reading-weight': style.weight,
    '--reading-leading': style.leading, '--reading-align': style.align,
    '--reading-inset': style.inset ? style.inset + 'px' : undefined,
  } as CSSProperties;
  return { style, face, paper, previous, choose, variables, message };
}
