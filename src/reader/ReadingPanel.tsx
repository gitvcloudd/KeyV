import { readingPresets } from './readingPresets';
import { ToolsIcon } from './ReaderTools';
import React, { useLayoutEffect, useRef, useState } from 'react';
import type { BindingMode } from '../types/keyv';
import type { ReadingMode } from './usePaperSize';
import type { useReadingStyle } from './useReadingStyle';
import type { Placement } from './readingStyle';
import { readingFaces, readingFaceStack, papers, toneOf, paperInk } from './readingStyle';

type Options = ReturnType<typeof useReadingStyle>;
type PageOptions = {
  compact: boolean; mode: ReadingMode; columns: number; canPair: boolean; paged: boolean;
  select: (mode: ReadingMode) => void; resumeMode: Exclude<ReadingMode, 'scroll'>;
  binding: BindingMode; bindingEditable: boolean; onBinding: (mode: BindingMode) => void;
  hasTitle: boolean; title?: string; pageNumber?: number; viewCover?: () => void;
  canDrag: boolean; width: number; minWidth: number; maxWidth: number; setWidth: (width: number) => void;
};

function Group({ label, caption, children }: { label: string; caption?: string; children: React.ReactNode }) {
  return <section className="reading-group" role="group" aria-label={label}>
    <h3>{caption ?? label}</h3>
    <div className="reading-segments">{children}</div>
  </section>;
}

function Scale({ label, min, max, step, value, format, set }: {
  label: string; min: number; max: number; step: number; value: number;
  format: string; set: (value: number) => void;
}) {
  return <label className="reading-scale">
    <span>{label}</span>
    <input aria-label={label} type="range" min={min} max={max} step={step}
      value={value} aria-valuetext={format} onChange={e => set(e.target.valueAsNumber)} />
    <span>{format}</span>
  </label>;
}

function PaperSettings({ style, paper, previous, choose, paperMode, selectPaper }: Options) {
  // Keep every stored paper available even when its swatch is folded away.
  const [expanded, expand] = useState(false);
  const primary = ['crisp','quiet','focus','raw','vintage','do','night','night-warm','night-oled'];
  const choices = papers.filter(p => toneOf(p) === toneOf(paper));
  const visible = choices.filter(p => primary.includes(p.id));
  if (choices.includes(paper) && !visible.includes(paper)) visible[visible.length - 1] = paper;
  return <div className="reading-column">
    <div className="reading-quick">
      <button aria-label="Giảm cỡ chữ" disabled={style.size <= 14}
        onClick={() => choose('size', Math.max(14, style.size - 2))}><span className="size-sm">A</span></button>
      <button aria-label="Tăng cỡ chữ" disabled={style.size >= 32}
        onClick={() => choose('size', Math.min(32, style.size + 2))}><span className="size-lg">A</span></button>
      <div className="reading-segments" role="group" aria-label="Ánh sáng">
        {(['auto','light','dark'] as const).map((mode, i) => <button key={mode}
          aria-pressed={paperMode === mode} onClick={() => selectPaper(mode)}>
          {['Tự động', 'Sáng', 'Tối'][i]}</button>)}
      </div>
    </div>
    <section className="reading-adjust quick-scales">
      <Scale label="Cỡ chữ" min={14} max={32} step={1} value={style.size}
        format={style.size + ' px'} set={value => choose('size', value)} />
      <Scale label="Giãn dòng" min={1.4} max={2.4} step={.05} value={style.leading}
        format={style.leading.toFixed(2).replace('.', ',')} set={value => choose('leading', value)} />
    </section>
    <section role="group" aria-label="Màu giấy">
      <div className="reading-papers">
        {(expanded ? choices : visible).map(p =>
          <button key={p.id} aria-label={p.name} data-paper-id={p.id} aria-pressed={p.id === paper.id}
            style={paperInk(p) as React.CSSProperties}
            onClick={() => selectPaper(paperMode, p)}>
            <span>Aa</span>{p.name}
            {paper.id === p.id && <i aria-hidden="true">✓</i>}
          </button>)}
      </div>
      <button className="reading-more" aria-expanded={expanded} onClick={() => expand(!expanded)}>
        {expanded ? 'Thu gọn' : 'Thêm màu giấy'} <span aria-hidden="true"></span>
      </button>
      {previous && toneOf(previous) === toneOf(paper) &&
        <button className="reading-prior" aria-pressed={previous.id === paper.id}
          onClick={() => selectPaper(paperMode, previous)}>Giấy đã dùng · {previous.name}</button>}
    </section>
  </div>;
}

function ParagraphGap({ style, choose }: Pick<Options, 'style' | 'choose'>) {
  return <Scale label="Cách đoạn" min={0} max={1} step={.01} value={style.paragraphGap}
    format={style.paragraphGap.toFixed(2).replace('.', ',') + ' em'} set={value => choose('paragraphGap', value)} />;
}

function FontSettings({ epubBook, original, selectEdition, style, choose, typography, selectTypography, face, weights, message, missing, epubFont }: Options) {
  return <>
    <div className="reading-edition-controls">
    {epubBook && <section className="reading-adjust">
      <Group label="Sách này">
        <button aria-pressed={!original} onClick={()=>selectEdition(false)}>KeyV</button>
        <button aria-pressed={original} onClick={()=>selectEdition(true)}>Nguyên bản EPUB</button>
      </Group>
      <small>{original ? 'Ưu tiên màu, chữ đầu và căn đoạn an toàn từ tệp. Nếu thiếu kiểu nguồn, trang dùng chữ đọc hiện tại.' : 'Dàn trang theo tùy chỉnh đang chọn, giữ điểm nhấn của sách.'}</small>
    </section>}
    <section className="reading-adjust" role="group" aria-label="Phong cách dàn trang">
      <label className="reading-epub-font">
        <span>Phong cách theo sách</span>
        <select aria-label="Phong cách theo sách" value={typography} onChange={e=>selectTypography(e.target.value)}>
          <option value="default">Thiết lập chung</option>
          {readingPresets.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </label>
      {typography!=='default' && <small>{readingPresets.find(p=>p.id===typography)?.description}. Có thể tùy chỉnh bên dưới.</small>}
    </section>
    <section className="reading-font-choices" role="group" aria-label="Phông chữ">
      <div className="reading-font-heading">
        <h3>Phông chữ</h3>

      </div>
      <div className="reading-fonts">
        {readingFaces.map(f => <button key={f.id} data-font-id={f.id}
          aria-label={f.label ? f.label + (f.id === 'literata' ? ' · Literata' : '') : f.name} aria-description={f.embedded ? 'Có sẵn trong KeyV' :
            f === face && missing ? message : 'Phông trên máy · kiểm tra khi chọn'} aria-pressed={!epubFont.selected && f.id === face.id} onClick={() => choose('font', f.id)}
          title={f.embedded ? 'Có sẵn trong KeyV' : 'Phông trên máy · kiểm tra khi chọn'}
          style={{ fontFamily: readingFaceStack(f) }}>
          {f.label ?? f.name}{f.embedded && <i aria-hidden="true">●</i>}
          {f === face && missing && <small>Không có · {style.weight}</small>}
        </button>)}
      </div>
      {!!epubFont.choices.length && <label className="reading-epub-font">
        <span>Phông nhúng trong sách</span>
        <select aria-label="Phông nhúng trong sách" value={epubFont.selected} onChange={e=>epubFont.select(e.target.value)}>
          <option value="">Dùng phông KeyV</option>
          {epubFont.choices.map(f=><option key={f.path} value={f.path}>{f.label}</option>)}
        </select>
      </label>}
      {epubFont.message && <p role="status">{epubFont.message}</p>}
      {message ? <p role="status">{message}</p> :
        <p>{readingFaces.some(f => f.id === face.id) ? <><span aria-hidden="true">● </span>Phông có sẵn trong KeyV</> : "Phông đã lưu · " + face.name}</p>}
    </section>
    </div>
    <div className="reading-adjust">
      <Group label="Độ đậm">
        {weights.map(w => <button key={w} aria-pressed={style.weight === w}
          style={{ fontWeight: w }} onClick={() => choose('weight', w)}>{w}</button>)}
      </Group>
      <ParagraphGap style={style} choose={choose} />
      <Scale label="Lề chữ" min={11} max={84} step={1} value={style.inset || 11}
        format={style.inset ? style.inset + ' px' : 'Tự động'} set={value => choose('inset', value === 11 ? 0 : value)} />
      {style.inset > 0 && <div className="reading-reset">
        <span>Lề thực tế còn tùy khổ trang và gáy sách.</span>
        <button onClick={() => choose('inset', 0)}>Lề tự động</button>
      </div>}
    </div>
 </>;
}

function PlacementPicker({ label, value, pick, caption }: {
  caption?: string;
  label: string; value: Placement; pick: (value: Placement) => void;
}) {
  return <Group label={label} caption={caption}>
    {(['off', 'head', 'foot'] as const).map((placement, i) =>
      <button key={placement} aria-label={['Ẩn', 'Đầu trang', 'Chân trang'][i]} aria-pressed={placement === value} onClick={() => pick(placement)}>
        {['Ẩn', 'Trên', 'Dưới'][i]}
      </button>)}
  </Group>;
}

function PageSettings({ options: { style, choose }, layout }: { options: Options; layout: PageOptions }) {
  const { mode, select, binding, onBinding, setWidth, width, minWidth, maxWidth } = layout;
  const paged = mode !== 'scroll';
  const edge = (position: Placement) => <div data-sample-edge={position}>
    {layout.hasTitle && style.running === position && <span>{layout.title}</span>}
    {paged && style.folio === position && <b>{layout.pageNumber || '…'}</b>}
  </div>;
  return <>
    <div className="reading-column">
      <div className="reading-method">
        <Group label="Cách đọc">
          <button aria-pressed={mode === 'scroll'} onClick={() => select('scroll')}>Cuộn dọc</button>
          <button aria-pressed={mode !== 'scroll'} onClick={() => select(layout.resumeMode)}>Phân trang</button>
        </Group>
        {paged && <section className="reading-motion">
          <Group label="Hiệu ứng chuyển trang" caption="Lật trang">
            {(['flip', 'slide', 'none'] as const).map((motion, index) =>
              <button key={motion} aria-label={motion === 'none' ? 'Không chuyển động' : undefined} aria-pressed={style.motion === motion} onClick={() => choose('motion', motion)}>
                {['Lật giấy', 'Trượt', 'Tắt'][index]}
              </button>)}
          </Group>
          {style.motion !== 'none' && <p className="reading-motion-note">
            Thiết bị đang giảm chuyển động. Hiệu ứng sẽ trở lại khi bạn tắt chế độ này.
          </p>}
        </section>}
      </div>
      <section className="reading-layout-section">
        <h3>Bố cục</h3>
        <div className="reading-adjust">
          <Group label="Căn chữ">
            <button aria-pressed={style.align === 'left'} onClick={() => choose('align', 'left')}>Căn trái</button>
            <button aria-pressed={style.align === 'justify'} onClick={() => choose('align', 'justify')}>Căn đều</button>
          </Group>
          <button role="switch" aria-checked={style.dropCap} onClick={() => choose('dropCap', !style.dropCap)}>Chữ hoa đầu chương</button>
          {style.dropCap && <Group label="Kiểu chữ đầu">
            {(['auto','inline','accent','plain'] as const).map((v,i)=><button key={v} aria-pressed={style.initialStyle===v}
              onClick={()=>choose('initialStyle',v)}>{['Tự động','Lớn','Màu nhấn','Thường'][i]}</button>)}
          </Group>}
          <Group label="Tiêu đề chương">
            {(['centered','left','compact'] as const).map((v,i)=><button key={v} aria-pressed={style.headingStyle===v}
              onClick={()=>choose('headingStyle',v)}>{['Giữa','Trái','Gọn'][i]}</button>)}
          </Group>
          <button role="switch" aria-checked={style.indent} onClick={() => choose('indent', !style.indent)}>Thụt đầu dòng</button>
        </div>
      </section>
      {!layout.compact && layout.canDrag && maxWidth > minWidth && <section className="reading-adjust">
        <Scale label="Khổ sách" min={minWidth} max={maxWidth} step={1} value={width}
          format={width + ' px'} set={setWidth} />
        <div className="reading-reset"><button onClick={() => setWidth(0)}>Khổ tự động</button></div>
      </section>}
      {paged && !layout.compact && <section>
        <Group label="Số cột">
          {(['auto', 'single', 'double'] as const).filter(m => m !== 'double' || layout.canPair || layout.columns === 2).map((m, i) =>
            <button key={m} aria-pressed={m === mode}
              onClick={() => select(m)}>{['Tự động', '1 trang', '2 trang'][i]}</button>)}
        </Group>
        {layout.columns === 1 && (!layout.canPair || mode === 'double') &&
          <p>{mode === 'double' && 'Đã chọn 2 trang. '}Khổ hiện tại chỉ đủ chỗ cho một trang.</p>}
      </section>}

    </div>
    <div className="reading-column">
      <section className="reading-book-section">
      <h3>Quyển sách</h3>
      <div className="reading-binding">
        <Group label="Khung trang">
          <button aria-pressed={style.frame === 'physical'} disabled={!paged} onClick={() => choose('frame', 'physical')}>Khung sách</button>
          <button aria-pressed={style.frame === 'flat'} onClick={() => choose('frame', 'flat')}>Trang phẳng</button>
        </Group>
        {paged && layout.bindingEditable && <Group label="Kiểu bìa">
          <button aria-pressed={binding === 'hardcover'} onClick={() => onBinding('hardcover')}>Bìa cứng</button>
          <button aria-pressed={binding === 'paperback'} onClick={() => onBinding('paperback')}>Bìa mềm</button>
        </Group>}
        {layout.viewCover && <button className="reading-cover" aria-label="Xem bìa" title="Về bìa sách · Alt+PageUp"
          aria-keyshortcuts="Alt+PageUp" onClick={layout.viewCover}>Về bìa sách</button>}
      </div>
      </section>
      <section className="reading-furniture-section">
      <h3>Thông tin trên trang</h3>
      {(layout.hasTitle || paged) && <div className="reading-page-preview" aria-label="Mẫu trang">
        {edge('head')}<i aria-hidden="true"/>{edge('foot')}
        {(!layout.hasTitle || style.running === 'off') && (!paged || style.folio === 'off') && <small>Thông tin đang ẩn</small>}
      </div>}
      <div className="reading-edges">
        {layout.hasTitle && <PlacementPicker label="Tiêu đề chạy" caption="Tên chương" value={style.running}
          pick={value => choose('running', value)} />}
        {paged && <PlacementPicker label="Số trang trên giấy" caption="Số trang" value={style.folio}
          pick={value => choose('folio', value)} />}
      </div>
      </section>
    </div>
  </>;
}

export function ReadingPanel({ options, layout, dismiss }: {
  options: Options; layout: PageOptions; dismiss: () => void;
}) {
  const [pages, setPages] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  // Leave the range in its original coordinates so the native thumb
  // continues to follow the finger while the rest of the sheet is hidden.
  const restore = () => {
    const dialog = ref.current;
    if (dialog) {
      delete dialog.dataset.adjusting;
      dialog.querySelector('[data-dragging]')?.removeAttribute('data-dragging');
    }
  };
  useLayoutEffect(() => {
    window.addEventListener('blur', restore);
    return () => window.removeEventListener('blur', restore);
  }, []);
  return <dialog className="reading-panel" aria-label="Tùy chỉnh đọc" ref={ref}
    onPointerDownCapture={e => {
      const slider = e.target;
      if (slider instanceof HTMLInputElement && slider.type === 'range' && e.isPrimary && e.button === 0) {
        slider.closest('label')?.setAttribute('data-dragging', '');
        slider.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.adjusting = 'true';
      }
    }}
    onLostPointerCapture={restore} onPointerUpCapture={restore} onPointerCancelCapture={restore}
    onCancel={e => { e.preventDefault(); dismiss(); }}
    onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
    <div>
      <header>
        <div className="reading-heading" onPointerDown={e => {
          if (!e.isPrimary || e.pointerType === 'mouse' || (e.target as Element).closest('button')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientY;
        }} onPointerUp={e => {
          if (e.currentTarget.hasPointerCapture(e.pointerId) && e.clientY - start.current > 58) dismiss();
        }}>
          <h2>Chủ đề &amp; Cài đặt</h2>
          <button className="reading-close" aria-label="Đóng tùy chỉnh" onClick={dismiss}><ToolsIcon kind="close" /></button>
        </div>
        <div className="reading-segments" role="group" aria-label="Tùy chỉnh">
          <button aria-pressed={!pages} onClick={() => setPages(false)}>Giao diện</button>
          <button aria-pressed={pages} onClick={() => setPages(true)}>Trang</button>
        </div>
      </header>
      <div key={String(pages)} className="reading-options" data-tab={pages ? 'page' : 'appearance'}>
        {pages ? <PageSettings options={options} layout={layout}/> : <><PaperSettings {...options}/><FontSettings {...options}/></>}
      </div>
    </div>
  </dialog>;
}
