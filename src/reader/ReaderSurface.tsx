import { BOOK_PALETTES } from '../data/catalog';
import React, { useRef, useState, useLayoutEffect } from 'react';
import { BindingMode } from '../types/keyv';
import { inferDefaultBinding } from '../utils/bookFormatting';
import { ReaderPhase, ReaderSession } from './types';
import { CoverMotion } from './CoverMotion';
import { ReaderBody } from './ReaderBody';
import { useReaderLifecycle } from './useReaderLifecycle';

import '../styles/reading-room.css';

const papers = ['Ngà','Trắng','Đêm'];
function setting(key:string, fallback:number, max:number) {
  try {
    const n=Number(localStorage.getItem('keyv.reader.'+key) ?? fallback);
    return Number.isInteger(n) && n>=0 && n<=max ? n : fallback;
  } catch { return fallback; }
}

export const ReaderSurface: React.FC<{
  session: ReaderSession; onExit: () => void; onPhase: (phase: ReaderPhase) => void;
  onMotionEnd: () => void; onBinding: (mode: BindingMode) => void; onSaveError: () => void;
}> = ({ session: s, onExit, onPhase, onMotionEnd, onBinding, onSaveError }) => {
  const root = useRef<HTMLDivElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  useReaderLifecycle(root, onExit, s.phase);
  const [paper,setPaper]=useState(()=>setting('paper',0,2));
  const [size,setSize]=useState(()=>setting('size',2,6));
  const resizeText = (step: number) => {
    window.dispatchEvent(new Event('keyv:flush-reader'));
    setSize(n => Math.min(6, Math.max(0, n + step)));
  };
  useLayoutEffect(()=>{
    try {
      localStorage.setItem('keyv.reader.paper',String(paper));
      localStorage.setItem('keyv.reader.size',String(size));
    } catch { /* Settings still work in memory. */ }
  },[size,paper]);
  const binding = inferDefaultBinding(s.book);
  const busy = ['preparing', 'arriving', 'opening', 'closing'].includes(s.phase);
  const closed = ['cover', 'arriving', 'preparing'].includes(s.phase);
  const textVisible = s.pageView === 'content' && !closed;

  return <div ref={root} className={`reader-portal binding-${binding}`} role="dialog" aria-modal="true"
    aria-label={`Phòng đọc · ${s.book.title}`} aria-busy={busy} tabIndex={-1}
    data-keyv-reader data-paper={paper} style={{"--text-size":(15+2*size)+"px"} as React.CSSProperties} data-phase={s.phase} data-reader-preview={s.preview}>
    <header className="reader-toolbar">
      <button type="button" className="reader-tool" onClick={onExit} aria-label="Thoát phòng đọc">← <span>Quay lại</span></button>
      <span className="reader-toolbar-title">{s.book.title}</span>
      {s.phase==='content' ? <div className="reader-binding-control" role="group" aria-label="Tùy chỉnh trang đọc">
        <button onClick={()=>resizeText(-1)} disabled={size===0} aria-label="Giảm cỡ chữ">A−</button>
        <button onClick={()=>resizeText(1)} disabled={size===6} aria-label="Tăng cỡ chữ">A+</button>
        <button onClick={()=>setPaper(n=>(n+1)%papers.length)} title="Đổi màu giấy" aria-label={'Đổi màu giấy · '+papers[paper]}>{papers[paper]}</button>
      </div> : <div className="reader-binding-control" role="group" aria-label="Kiểu bìa của ấn bản"
        title={!s.bindingEditable ? 'Lưu ấn bản vào tủ sách để chọn kiểu bìa' : undefined}>
        <button type="button" disabled={busy || !s.bindingEditable} aria-pressed={binding === 'hardcover'} onClick={() => onBinding('hardcover')}>Bìa cứng</button>
        <button type="button" disabled={busy || !s.bindingEditable} aria-pressed={binding === 'paperback'} onClick={() => onBinding('paperback')}>Bìa mềm</button>
      </div>}
    </header>

    <div className="reader-status" role="status">{s.phase === 'preparing' ? 'Đang chuẩn bị sách…' : s.notice || (s.preview ? 'Bản thử · Không thay đổi tiến độ đọc' : 'Vị trí đọc được lưu trên thiết bị')}</div>

    <main className="reader-stage" aria-label="Sách đang mở">
      <div className={`reader-book-shell ${closed ? 'is-closed' : 'is-open'} ${s.phase === 'preparing' ? 'is-preparing' : ''}`}
        ref={shell} style={{"--reader-case":(BOOK_PALETTES[s.book.pal] || BOOK_PALETTES.fjord).bg} as React.CSSProperties} data-page-view={s.pageView}>
        <div className="reader-case" aria-hidden="true" />
        <aside className="reader-endpaper" hidden={closed} aria-hidden={busy || closed || undefined}>
          <div className="reader-colophon">
            <p className="reader-page-kicker">{textVisible ? s.book.author : 'Giới thiệu tác phẩm'}</p>
            <h2>{s.book.title}</h2>
            <b aria-hidden="true">◆</b>
            <p>{textVisible && s.chapter ? s.chapter.title : s.book.summary || s.book.author}</p>
          </div>
        </aside>
        <div className="reader-right-page" aria-hidden={busy || closed || undefined}
          ref={node => { if (node) node.inert = busy || closed; }}>
          <div className="reader-title-page" hidden={s.pageView === 'content'} tabIndex={0} aria-label="Trang tên sách">
            <p className="reader-page-kicker">{s.book.genre}</p>
            <h1>{s.book.title}</h1>
            <span className="reader-title-rule" aria-hidden="true">◆</span>
            <p className="reader-title-author">{s.book.author}</p>
            {s.book.translator && <p className="reader-title-translator">Dịch giả · {s.book.translator}</p>}
            {s.book.edition && <p className="reader-title-edition">{s.book.edition}</p>}
            {!s.chapter && s.book.summary && <p className="mobile-intro">{s.book.summary}</p>}
            <p className="reader-imprint">KeyV <span>Thư phòng cá nhân</span></p>
          </div>
          <div className="reader-content-page" hidden={s.pageView !== 'content'}>
            <ReaderBody key={s.book.id + (s.chapter?.key || '')} book={s.book} chapter={s.chapter}
              preview={s.preview} active={textVisible && s.phase === 'content'} restore={s.restore} error={s.contentError} onSaveError={onSaveError} />
          </div>
        </div>
        <div className="reader-spine-fold" aria-hidden="true" />
        {s.phase==='cover' && <button type="button" className="cover-hit" aria-label="Chạm bìa để mở" onClick={()=>onPhase('opening')}/>}
        <CoverMotion book={s.book} phase={s.phase} origin={s.origin} shell={shell} onDone={onMotionEnd} />
      </div>
    </main>

    <footer className="reader-footer">
      <span>{!s.chapter ? 'Thông tin sách' : s.preview ? 'Bản đọc thử' : 'Trên thiết bị'} · {binding === 'hardcover' ? 'Bìa cứng' : 'Bìa mềm'}</span>
      <div>
        {s.phase === 'cover' && <button className="reader-open-cover" type="button" onClick={() => onPhase('opening')}>Mở bìa sách →</button>}
        {!closed && <button type="button" className="reader-tool" disabled={busy} onClick={() => onPhase('closing')}>Gập về bìa</button>}
        {s.chapter && s.pageView === 'title' && s.phase === 'title' && <button type="button" className="reader-primary" onClick={() => onPhase('content')}>{s.preview ? 'Đọc thử →' : 'Bắt đầu đọc →'}</button>}
        {s.pageView === 'content' && s.phase === 'content' && <button type="button" className="reader-tool" onClick={() => onPhase('title')}>Trang tên sách</button>}
      </div>
    </footer>
  </div>;
};
