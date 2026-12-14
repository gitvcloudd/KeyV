import React, { RefObject, useLayoutEffect, useRef } from 'react';
import { BookRecord } from '../types/keyv';
import { inferDefaultBinding } from '../utils/bookFormatting';
import { ReaderSession } from './types';
import { useCoverArtwork } from './CoverArtwork';
import { COVER_DURATION_MS, COVER_STRIPS, coverProjection, coverStripPose } from './coverGeometry';

const paperLight = (value: number) => value > 0 ? `rgb(255 249 225 / ${value})` : `rgb(6 15 31 / ${-value})`;

export const CoverMotion: React.FC<{
  book: BookRecord; phase: ReaderSession['phase']; origin?: ReaderSession['origin'];
  inside?: HTMLElement; paged: boolean; animate: boolean; shell: RefObject<HTMLDivElement>; onDone: () => void;
}> = ({ book, phase, origin, shell, onDone, paged, animate, inside }) => {
  const hard = inferDefaultBinding(book) === 'hardcover';
  const layer = useRef<HTMLDivElement>(null);
  const { definitions, surface } = useCoverArtwork(book, shell);

  useLayoutEffect(() => {
    if (!paged) {
      const stage = shell.current;
      if (stage) {
        stage.style.scale = '';
        stage.style.removeProperty('--ink-scale');
        stage.style.transform = '';
        const board = stage.querySelector<HTMLElement>('.reader-case');
        if (board) {
          board.style.opacity = '';
          board.style.clipPath = '';
        }
      }
      if (['arriving','opening','closing'].includes(phase)) onDone();
      return;
    }
    const host = layer.current;
    if (!host) return;
    const strips = [...host.querySelectorAll<HTMLElement>('.reader-soft-strip')];
    const hardLeaf = host.querySelector<HTMLElement>('.reader-hard-leaf');
    const stage = shell.current;
    const copies: HTMLElement[] = [];
    if (inside && stage?.dataset.pageView === 'content' && stage.dataset.columns === '2' &&
      (phase === 'opening' || phase === 'closing')) {
      const backs = [...host.querySelectorAll<HTMLElement>('.reader-leaf-back,.reader-strip-back')];
      backs.forEach((back, index) => {
        const copy = inside.cloneNode(true) as HTMLElement;
        const width = inside.offsetWidth || parseFloat(inside.style.width);
        const height = parseFloat(inside.style.height);
        copy.style.left = (hard ? (hardLeaf?.clientWidth ?? width) - width
          : -(width - (index + 1) * width / COVER_STRIPS)) + 'px';
        copy.style.top = (hard ? ((hardLeaf?.clientHeight ?? height) - height) / 2 : 0) + 'px';
        back.append(copy);
        copy.querySelectorAll<HTMLElement>('[data-cover-scroll-left]').forEach(table => {
          table.scrollLeft = Number(table.dataset.coverScrollLeft);
          table.scrollTop = Number(table.dataset.coverScrollTop);
        });
        copies.push(copy);
      });
    }
    const clearCopies = () => copies.forEach(copy => copy.remove());
    const backBoard = stage?.querySelector<HTMLElement>('.reader-case');
    const compact = matchMedia('(max-width:760px),(max-height:520px)');
    const measureGap = () => {
      if (!stage?.parentElement) return;
      const css = getComputedStyle(stage.parentElement);
      // A cover may lift into the desk margin, but not into a system inset.
      const safeTop = parseFloat(css.getPropertyValue('--reader-safe-top')) || 0;
      const safeBottom = parseFloat(css.getPropertyValue('--reader-safe-bottom')) || 0;
      return Math.max(0, Math.min(parseFloat(css.paddingTop) - safeTop,
        parseFloat(css.paddingBottom) - safeBottom));
    };
    let chapterGap = measureGap();
    let width = host.clientWidth, height=host.clientHeight;
    let lastProgress = phase === 'title' || phase === 'content' || phase === 'closing' ? 1 : 0;
    // Choose a single painted face even in embedded renderers with unreliable backface culling.
    const face=(el:HTMLElement,back:boolean)=>{
      if(el.classList.contains('verso')!==back) el.classList.toggle('verso',back);
    };
    const pose = (progress: number) => {
      lastProgress = progress;
      // Keep the paper behind the moving board until it clears the hinge.
      // Expanding it sooner exposes an extra horizontal strip above the cover.
      // The board and paper share one rectangle throughout the sequence.
      if (stage) {
        stage.style.scale = "";
        stage.style.removeProperty("--ink-scale");
      }
      host.style.scale = "";
      if (backBoard) {
        // Occlude the stationary case behind the page block until the hard
        // front has lifted. Fading the whole case creates a second grey rim.
        const hide = hard && compact.matches;
        const x = Math.min(1, Math.max(0, (progress - .5) / .22));
        const inset = 1 - x*x*(3 - 2*x);
        backBoard.style.opacity = hide ? (x ? '1' : '0') : String(Math.min(1, progress * 6));
        backBoard.style.clipPath = hide && inset ? `inset(${inset*6}px ${inset*7}px ${inset*6}px ${inset*6}px round 4px)` : '';
      }
      stage?.style.setProperty('--cast',String(Math.sin(progress*Math.PI)));
      stage?.style.setProperty('--shift', '0%');
      const { distance, scaleY } = coverProjection(width, height, progress, hard, chapterGap, true);
      host.style.perspective=distance+'px';
      if (hardLeaf) {
        face(hardLeaf,progress>.5);
        hardLeaf.style.visibility = compact.matches && progress > .5 ? 'hidden' : '';
      }
      if (hardLeaf) hardLeaf.style.transform = `rotateY(${-180 * progress}deg)`;
      strips.forEach((strip, index) => {
        const p = coverStripPose(index, width, progress, compact.matches);
        const theta=p.degrees*Math.PI/180;
        face(strip,(distance-p.z)*Math.cos(theta)-p.x*Math.sin(theta)<0);
        const contour = ` skewY(${p.shear}rad)`;
        strip.style.transform = `translate3d(${p.x}px,${p.y*scaleY}px,${p.z}px) rotateY(${p.degrees}deg) scale(${p.scaleX},${scaleY})${contour}`;
        strip.style.setProperty('--strip-shade', String(p.shade));
        if (compact.matches) {
          strip.style.setProperty('--light-start', paperLight(p.lightStart));
          strip.style.setProperty('--light-end', paperLight(p.lightEnd));
        }
      });
    };
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      chapterGap = measureGap();
      pose(lastProgress);
    });
    resize.observe(host);
    const opened = phase === 'title' || phase === 'content';
    if (!['opening', 'closing', 'arriving'].includes(phase)) {
      pose(opened ? 1 : 0);
      if (shell.current) shell.current.style.transform = '';
      return () => { clearCopies(); resize.disconnect(); };
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(frame);
      pose(phase === 'closing' ? 0 : phase === 'arriving' ? 0 : 1);
      if (shell.current) shell.current.style.transform = '';
      onDone();
    };
    if (!animate || mq.matches || document.hidden || (phase==='arriving' && compact.matches)) { finish(); return () => resize.disconnect(); }
    let start: number | undefined;
    const initial = phase === 'closing' ? 1 : 0;
    pose(initial);
    const bounds = stage?.getBoundingClientRect();
    const cover = host.getBoundingClientRect();
    const sx = origin && cover.width > 0 ? origin.width / cover.width : 1;
    const sy = origin && cover.height > 0 ? origin.height / cover.height : 1;
    const tx = origin && bounds ? origin.left - bounds.left - (cover.left - bounds.left) * sx : 0;
    const ty = origin && bounds ? origin.top - bounds.top : 0;
    const tick = (now: number) => {
      start ??= now;
      const raw = Math.min(1, (now - start) / (phase === 'arriving' ? 220 : COVER_DURATION_MS));
      const eased = raw * raw * (3 - 2 * raw);
      if (phase === 'arriving') {
        pose(0);
        if (stage && origin) stage.style.transform = `translate3d(${tx * (1 - eased)}px,${ty * (1 - eased)}px,0) scale(${sx + (1 - sx) * eased},${sy + (1 - sy) * eased})`;
      } else pose(initial + (phase === 'closing' ? -eased : eased));
      if (raw < 1) frame = requestAnimationFrame(tick); else finish();
    };
    if (phase==='arriving' && stage && origin) {
      stage.style.transform = 'translate3d('+tx+'px,'+ty+'px,0) scale('+sx+','+sy+')';
    }
    frame = requestAnimationFrame(tick);
    // Background tabs can suspend rAF for minutes. This is a committed
    // cover turn, not a pending page drag: settle on its intended face.
    const settle = () => { if (mq.matches || document.hidden) finish(); };
    mq.addEventListener('change', settle);
    document.addEventListener('visibilitychange', settle);
    return () => {
      if (stage) stage.style.transform = '';
      ended = true;
      clearCopies();
      resize.disconnect();
      cancelAnimationFrame(frame);
      mq.removeEventListener('change', settle);
      document.removeEventListener('visibilitychange', settle);
    };
  }, [phase, hard, origin, shell, onDone, paged, animate, inside]);

  if (!paged) return <>{definitions}
    <div className="reader-static-cover" aria-hidden="true">{surface()}</div>
  </>;
  return <>
    {definitions}
    {!hard && <div className="flat-soft-cover" aria-hidden="true">{surface()}</div>}
    <div className={`reader-cover-layer ${hard ? 'is-hard' : 'is-soft'}`} ref={layer} aria-hidden="true">
      {hard ? <div className="reader-hard-leaf">
        <div className="reader-leaf-front">{surface()}</div>
        <div className="reader-leaf-back" />
        <div className="reader-board-edge" />
      </div> : Array.from({ length: COVER_STRIPS }, (_, i) => <div className="reader-soft-strip" key={i}>
        <div className="reader-strip-front">{surface(i, COVER_STRIPS)}<span className="reader-strip-shade" /></div>
        <div className="reader-strip-back" />
      </div>)}
    </div>
  </>;
};
