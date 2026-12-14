import { inferDefaultBinding } from '../utils/bookFormatting';
import React, { useId, useEffect, useState, type RefObject } from 'react';
import { SmartBookCover } from '../components/books/SmartBookCover';
import { BookRecord } from '../types/keyv';

export function useCoverArtwork(book: BookRecord, shell: RefObject<HTMLDivElement>) {
  const [artHeight, setArtHeight] = useState(420);
  useEffect(() => {
    const el = shell.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const leaf = rect.width / (el.dataset.columns === '2' ? 2 : 1);
      if (leaf) setArtHeight(300 * rect.height / leaf);
    };
    const resize = new ResizeObserver(measure);
    const columns = new MutationObserver(measure);
    resize.observe(el);
    columns.observe(el, { attributes: true, attributeFilter: ['data-columns'] });
    measure();
    return () => { resize.disconnect(); columns.disconnect(); };
  }, [shell]);
  const artScale = Math.min(1, artHeight / 420);
  const id = `reader-art-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const soft = inferDefaultBinding(book)==='paperback';
  const definitions = <svg className="reader-cover-definitions" aria-hidden="true" width="0" height="0">
    <defs>
      {soft && <linearGradient id={id+'-paper'}>
        <stop stopColor="#000" stopOpacity=".28"/>
        <stop offset=".006" stopColor="#000" stopOpacity=".12"/>
        <stop offset=".008" stopColor="#fff" stopOpacity=".08"/>
        <stop offset=".016" stopColor="#000" stopOpacity="0"/>
        <stop offset=".019" stopColor="#000" stopOpacity=".13"/>
        <stop offset=".021" stopColor="#fff" stopOpacity=".09"/>
        <stop offset=".024" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>}
      <g id={id}>{book.customCoverUrl
      ? <image href={book.customCoverUrl} width="300" height="420" preserveAspectRatio="xMidYMid slice" />
      : <SmartBookCover book={book} canvasHeight={artHeight} />}
      {soft && <rect width="300" height={artHeight} fill={'url(#'+id+'-paper)'}/>}
      </g></defs>
  </svg>;
  return { definitions, surface: (index = 0, count = 1) => <svg className="reader-cover-art" aria-hidden="true"
    viewBox={`${300 * index / count} 0 ${300 / count} ${artHeight}`} preserveAspectRatio="none">
    <use href={`#${id}`} transform={book.customCoverUrl ? `translate(${(300 - 300 * artScale) / 2} ${(artHeight - 420 * artScale) / 2}) scale(${artScale})` : undefined} />
  </svg> };
}
