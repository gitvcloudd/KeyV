import React, { useLayoutEffect, useRef, useState } from 'react';
import type { BookRecord } from '../../types/keyv';
import { BookCuboid3D, bookDepthRatio } from '../books/BookObjects';
import { traySpineHeightDesktop } from '../../utils/bookFormatting';
import { carrierRatio } from '../../utils/coverSize';
import { attachShelf } from './shelfGestures';
import css from '../../styles/shelf-trial.css?inline';

interface Props {
  compare: boolean;
  books: BookRecord[];
  selected?: BookRecord;
  choose: (id:string) => void;
  active: boolean;
  motion: boolean;
  onInfo: (id:string) => void;
  children: React.ReactNode;
}

function Next({back, onClick}:{back?:boolean; onClick:()=>void}) {
  return <button type="button" className="kv-step" aria-label={back?'Cuốn trước':'Cuốn tiếp theo'} onClick={onClick}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={back?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'} stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  </button>;
}

function fitTitle(title:HTMLElement) {
  title.style.removeProperty('font-size');
  const max = parseFloat(getComputedStyle(title).fontSize);
  const width = title.clientWidth;
  if (width && title.scrollWidth > width) {
    title.style.fontSize = Math.max(17, max*(width-6)/title.scrollWidth)+'px';
  }
}

export function ShelfTrial({compare, books, selected, choose, active, motion, onInfo, children}:Props) {
  const [variant, setVariant] = useState<'A'|'B'>('B');
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof attachShelf>>();
  const current = useRef({choose,onInfo});
  // Older libraries have no stored dimensions. Read the existing image
  // in memory only, and update projection and CSS in the same render.
  const [legacy, setLegacy] = useState<Record<string,number>>({});
  const ratio = (b: BookRecord) => carrierRatio({
    customCoverUrl: b.customCoverUrl, coverAspect: b.coverAspect ?? legacy[b.id]
  });
  const keys = JSON.stringify(books.map(b=>[b.id,bookDepthRatio(b),ratio(b)]));
  const index = Math.max(0,books.findIndex(b=>b.id===selected?.id));

  useLayoutEffect(()=> {current.current = {choose,onInfo};});
  useLayoutEffect(()=>{
    if (!books.length) return;
    const items = books.map(b=>({
      ratio:ratio(b), thickness:bookDepthRatio(b), height:(traySpineHeightDesktop(b)-254)/28, hover:0
    }));
    const control = attachShelf(stage.current!, items, index, variant==='B',
      i=>current.current.choose(books[i].id), i=>current.current.onInfo(books[i].id));
    controller.current = control;
    return ()=>{control.dispose(); controller.current = undefined;};
  }, [keys]);
  useLayoutEffect(()=>{ controller.current?.sync(index,variant==='B',active); },[index,variant,active,keys]);
  useLayoutEffect(()=>{
    const title = copy.current!.querySelector('h1')!;
    const refresh = ()=>{ if (title.isConnected) fitTitle(title); };
    refresh();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    });
    observer.observe(copy.current!);
    document.fonts.ready.then(refresh);
    return ()=>{ observer.disconnect(); cancelAnimationFrame(frame); };
  }, [selected?.title]);
  return <div className="kv-trial" data-home={!compare || undefined} data-variant={variant} data-alive={motion && active}>
    <style>{css}</style>
    {compare && <div className="kv-variants" role="group" aria-label="So sánh hai kiểu kệ">
      {(['A','B'] as const).map(v=>
        <button type="button" key={v} aria-pressed={variant===v} onClick={()=>setVariant(v)}>
          <b>{v}</b>{v==='A'?'Hàng thẳng':'Chiều sâu'}
        </button>)}
    </div>}
    <div className="kv-display">
      <div className="kv-plinth" aria-hidden="true" />
      <div ref={stage} className="kv-rail" role="group" aria-label="Kệ sách tương tác" aria-description="Kéo ngang, cuộn ngang hoặc giữ Shift khi lăn chuột để chọn sách.">
        {books.map((book,i)=>
          <div className="kv-volume" key={book.id} data-palette={book.pal}
            data-binding={book.kind} style={{'--cover-aspect':ratio(book)} as React.CSSProperties}
            onLoad={event => {
              const img = event.target;
              if (book.coverAspect || !(img instanceof HTMLImageElement) || !img.naturalHeight) return;
              const value = img.naturalWidth / img.naturalHeight;
              setLegacy(old => old[book.id] === value ? old : {...old, [book.id]: value});
            }}>
            <span className="kv-contact" />
            <button className="kv-hit" type="button" data-book-id={book.id} data-slot={i}
              aria-label={book.title} aria-pressed={book.id===selected?.id} tabIndex={i===index?0:-1}
              onClick={e=>controller.current?.select(i,e.detail===0)} />
            <span className="kv-pose" aria-hidden="true"><BookCuboid3D book={book}
              imprint={book.vol || book.author.trim().split(/\s+/).slice(0,3).map(part=>part[0]).join('')}/></span>
          </div>)}
      </div>
    </div>
    <div className="kv-details">
      {books.length>1 && <Next back onClick={()=>controller.current?.step(-1)}/>}
      <div ref={copy} className="kv-info" aria-live="polite" aria-atomic="true">{children}</div>
      {books.length>1 && <Next onClick={()=>controller.current?.step(1)}/>}
    </div>
  </div>;
}
