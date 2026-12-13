import React, { RefObject, useLayoutEffect, useRef } from 'react';
import { BookRecord } from '../types/keyv';
import { inferDefaultBinding } from '../utils/bookFormatting';
import { ReaderSession } from './types';
import { useCoverArtwork } from './CoverArtwork';
import { COVER_DURATION_MS, COVER_STRIPS, coverProjection, coverStripPose } from './coverGeometry';

const paperLight = (value: number) => value > 0 ? `rgb(255 249 225 / ${value})` : `rgb(6 15 31 / ${-value})`;

export const CoverMotion: React.FC<{
  book: BookRecord; phase: ReaderSession['phase']; origin?: ReaderSession['origin'];
  shell: RefObject<HTMLDivElement>; onDone: () => void;
}> = ({ book, phase, origin, shell, onDone }) => {
  const hard = inferDefaultBinding(book) === 'hardcover';
  const layer = useRef<HTMLDivElement>(null);
  const { definitions, surface } = useCoverArtwork(book);

  useLayoutEffect(() => {
    const host = layer.current;
    if (!host) return;
    const strips = [...host.querySelectorAll<HTMLElement>('.reader-soft-strip')];
    const hardLeaf = host.querySelector<HTMLElement>('.reader-hard-leaf');
    const stage = shell.current;
    const backBoard = stage?.querySelector<HTMLElement>('.reader-case');
    const compact = matchMedia('(max-width:760px),(max-height:520px)');
    const measureGap = () => {
      if (!compact.matches || stage?.dataset.pageView !== 'content' || !stage.parentElement) return;
      const css = getComputedStyle(stage.parentElement);
      return Math.min(parseFloat(css.paddingTop), parseFloat(css.paddingBottom));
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
      // The desk, hinge and inside paper follow the same timeline in both directions.
      if(stage) {
        // Fit the closed cover without reflowing the text underneath on a wide phone.
        const ratio = width * 1.4 / Math.max(1,height);
        const fit = compact.matches && ratio>0 ? 1-Math.min(1,progress*2) : 0;
        stage.style.scale = fit ? [1-fit*Math.max(0,1-1/ratio),1-fit*Math.max(0,1-ratio)].join(' ') : '';
      }
      // Account for the desk scaling separately: the board stays portrait as the page expands.
      if(compact.matches && height && width){
        const ratio=width*1.4/height;
        const fit=1-Math.min(1,progress*2);
        const x=Math.min(1,1/ratio),y=Math.min(1,ratio);
        host.style.scale=[x/(1-fit*(1-x)),y/(1-fit*(1-y))].join(' ');
      } else host.style.scale='';
      if (backBoard) {
        // Occlude the stationary case behind the page block until the hard
        // front has lifted. Fading the whole case creates a second grey rim.
        const hide = hard && compact.matches;
        const x = Math.min(1, Math.max(0, (progress - .20) / .32));
        const inset = 1 - x*x*(3 - 2*x);
        backBoard.style.opacity = hide ? '1' : String(Math.min(1, progress * 6));
        backBoard.style.clipPath = hide && inset ? `inset(${inset*6}px ${inset*7}px ${inset*6}px ${inset*6}px round 4px)` : '';
      }
      host.style.setProperty('--cast',String(Math.sin(progress*Math.PI)));
      stage?.style.setProperty('--shift', (25*(progress-1))+'%');
      const { distance, scaleY } = coverProjection(width, height, progress, hard, chapterGap);
      host.style.perspective=distance+'px';
      if (hardLeaf) face(hardLeaf,progress>.5);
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
      return () => resize.disconnect();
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
    if (mq.matches || document.hidden || (phase==='arriving' && compact.matches)) { finish(); return () => resize.disconnect(); }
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
      resize.disconnect();
      cancelAnimationFrame(frame);
      mq.removeEventListener('change', settle);
      document.removeEventListener('visibilitychange', settle);
    };
  }, [phase, hard, origin, shell, onDone]);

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
