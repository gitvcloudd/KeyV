import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { turnRenderer } from './turnRenderer';
import { turnDuration } from './pageFold';
import type { ReaderPhase } from './types';

// In a spread the inside board is already on the left. A single viewport
// needs its own stop before the title, outside the chapter's page numbers.
export function useEndpaper(shell: RefObject<HTMLElement>, phase: ReaderPhase, single: boolean, motion: string) {
  const [blank, setBlank] = useState(false);
  const running = useRef<() => void>();
  useLayoutEffect(() => {
    if (!single || phase === 'content') setBlank(false);
    else if (phase === 'cover') setBlank(true);
    return () => running.current?.();
  }, [single, phase, motion]);
  const intercept = (next: ReaderPhase) => {
    if (!single || phase !== 'title') return false;
    if (running.current) return true;
    if (!(blank && next === 'content') && !(!blank && next === 'closing')) return false;
    const paper = shell.current?.querySelector<HTMLElement>('.reader-right-page > .reader-title-page');
    if (paper && motion !== 'none' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const board = { key:'endpaper', first:0, title:'', leaf:()=>undefined };
      const title = { ...board, key:'title', titleSheet:true };
      const layer = turnRenderer(paper, 1, blank ? 1 : -1, motion === 'slide' ? 'slide' : 'flip',
        blank ? board : title, blank ? title : board, shell.current!);
      layer.draw(0,.7);
      const clear = () => {
        if (running.current !== clear) return;
        running.current = undefined;
        layer.clear();
      };
      running.current = clear;
      if (!layer.play(0,1,.7,turnDuration,clear)) clear();
    }
    setBlank(!blank);
    return true;
  };
  return { blank: single && blank, intercept };
}
