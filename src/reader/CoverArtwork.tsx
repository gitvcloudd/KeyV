import { inferDefaultBinding } from '../utils/bookFormatting';
import React, { useId, useLayoutEffect, useState, useRef } from 'react';
import { SmartBookCover } from '../components/books/SmartBookCover';
import { BookRecord } from '../types/keyv';

export function useCoverArtwork(book: BookRecord, paged: boolean) {
  const definitionsRef = useRef<SVGSVGElement>(null);
  const soft = inferDefaultBinding(book) === 'paperback';
  const [canvas, setCanvas] = useState({ height: 420, clearance: 0, side: 0 });
  useLayoutEffect(() => {
    const face = definitionsRef.current?.parentElement?.querySelector<HTMLElement>(!paged ? '.reader-static-cover'
      : soft ? '.reader-cover-layer' : '.reader-leaf-front');
    if (!face) return;
    // Measure the face before perspective/flight transforms. Scroll covers
    // have their own reserved space and may be narrower than the paper.
    const compact = matchMedia('(max-width:760px),(max-height:520px)');
    const measure = () => {
      // offsetWidth/Height round fractional CSS pixels, distorting the print.
      const style = getComputedStyle(face);
      const width = parseFloat(style.width), faceHeight = parseFloat(style.height);
      if (!(width > 0 && faceHeight > 0)) return;
      const unit = 300 / width;
      const height = faceHeight * unit;
      const vertical = faceHeight >= width;
      const clearance = compact.matches && vertical ? Math.min(height * .16, 53 * unit) : 0;
      const side = compact.matches && !vertical ? Math.min(60, 102 * unit) : 0;
      setCanvas(old => old.height === height && old.clearance === clearance && old.side === side
        ? old : { height, clearance, side });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(face);
    compact.addEventListener('change', measure);
    measure();
    return () => { resize.disconnect(); compact.removeEventListener('change', measure); };
  }, [soft, paged]);
  const artHeight = canvas.height;
  const rim = Math.min(soft ? 1.5 : 5, artHeight / 12);
  const side = Math.max(rim, canvas.side);
  const inset = Math.max(rim, canvas.clearance);
  const id = `reader-art-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const definitions = <svg ref={definitionsRef} className="reader-cover-definitions" aria-hidden="true" width="0" height="0">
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
      ? <>
        <rect width="300" height={artHeight} fill="var(--reader-case)" />
        <image href={book.customCoverUrl} x={side} y={inset} width={300 - 2 * side}
          height={artHeight - 2 * inset} preserveAspectRatio="xMidYMid meet" />
      </>
      : <SmartBookCover book={book} canvasHeight={artHeight} />}
      {soft && <rect width="300" height={artHeight} fill={'url(#'+id+'-paper)'}/>}
      </g></defs>
  </svg>;
  return { definitions, surface: (index = 0, count = 1) => <svg className="reader-cover-art" aria-hidden="true"
    viewBox={`${300 * index / count} 0 ${300 / count} ${artHeight}`} preserveAspectRatio="none">
    <use href={`#${id}`} />
  </svg> };
}
