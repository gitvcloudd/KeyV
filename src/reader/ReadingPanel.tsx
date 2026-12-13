import React, { useLayoutEffect, useRef, useState } from 'react';
import type { BindingMode } from '../types/keyv';
import type { ReadingMode } from './usePaperSize';
import type { useReadingStyle } from './useReadingStyle';
import type { Placement } from './readingStyle';
import { faceGroups, papers } from './readingStyle';

type Options = ReturnType<typeof useReadingStyle>;
type PageOptions = {
  mode: ReadingMode; columns: number; canPair: boolean; paged: boolean;
  select: (mode: ReadingMode) => void; resumeMode: Exclude<ReadingMode, 'scroll'>;
  binding: BindingMode; bindingEditable: boolean; onBinding: (mode: BindingMode) => void;
  hasTitle: boolean;
};

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return <section className="reading-group" role="group" aria-label={label}>
    <h3>{label}</h3>
    <div className="reading-segments">{children}</div>
  </section>;
}

function Scale({ label, min, max, step, value, format, set }: {
  label: string; min: number; max: number; step: number; value: number;
  format: string; set: (value: number) => void;
}) {
  return <label className="reading-scale">
    <span>{label}</span><span>{format}</span>
    <input aria-label={label} type="range" min={min} max={max} step={step}
      value={value} aria-valuetext={format} onChange={e => set(e.target.valueAsNumber)} />
  </label>;
}

function Appearance({ options }: { options: Options }) {
  const { style, paper, previous, choose, face, message } = options;
  const [fontsOpen, setFontsOpen] = useState(false);
  const [group, setGroup] = useState(() => faceGroups.findIndex(g => g.includes(face)));
  return <>
    <section role="group" aria-label="Màu giấy">
      <h3>Màu giấy <span>{paper.name}</span></h3>
      <div className="reading-papers">
        {papers.map(p => <button key={p.id} title={p.name} aria-label={p.name}
          data-paper-id={p.id} aria-pressed={paper.id === p.id} onClick={() => choose('paper', p.id)}>
          <span style={{ backgroundColor: p.bg, backgroundImage: p.grain, color: p.ink }}>
            {paper.id === p.id ? '✓' : 'Aa'}
          </span>
        </button>)}
      </div>
      {previous && <button className="reading-prior" aria-pressed={previous.id === paper.id}
        onClick={() => choose('paper', previous.id)}>Giấy đã dùng · {previous.name}</button>}
    </section>
    <section role="group" aria-label="Phông chữ">
      <button className="reading-face" aria-label="Chọn phông chữ" aria-expanded={fontsOpen}
        onClick={() => setFontsOpen(!fontsOpen)}>
        <strong>Phông chữ</strong><span>{face.name}</span><span aria-hidden="true">{fontsOpen ? '−' : '+'}</span>
      </button>
      {message && <p role="status">{message}</p>}
      {fontsOpen && <>
        <div className="reading-segments">
          {['Thường dùng', 'Phông khác'].map((name, i) => <button key={name}
            aria-pressed={group === i} onClick={() => setGroup(i)}>{name}</button>)}
        </div>
        <p>Literata và Plus Jakarta Sans có sẵn. Phông khác chỉ nạp từ máy khi bạn chọn.</p>
        <div className="reading-fonts">
          {faceGroups[group].map(f => <button key={f.id} data-font-id={f.id}
            aria-pressed={f.id === face.id} onClick={() => choose('font', f.id)}>{f.name}</button>)}
        </div>
      </>}
    </section>
    <Scale label="Cỡ chữ" min={14} max={32} step={1} value={style.size}
      format={style.size + ' px'} set={value => choose('size', value)} />
    <Group label="Độ đậm">
      {[400, 600, 700].map(w => <button key={w} aria-pressed={style.weight === w}
        style={{ fontWeight: w }} onClick={() => choose('weight', w)}>{w}</button>)}
    </Group>
    <Scale label="Giãn dòng" min={1.4} max={2.4} step={.05} value={style.leading}
      format={style.leading.toFixed(2).replace('.', ',')} set={value => choose('leading', value)} />
    <section>
      <Scale label="Lề chữ" min={11} max={84} step={1} value={style.inset || 11}
        format={style.inset ? style.inset + ' px' : 'Tự động'} set={value => choose('inset', value === 11 ? 0 : value)} />
      <button className="reading-prior" aria-pressed={!style.inset}
        onClick={() => choose('inset', 0)}>Lề tự động</button>
      {style.inset > 0 && <p>Lề thực tế có thể thay đổi để chừa gáy sách và giữ đủ chỗ cho chữ.</p>}
    </section>
    <Group label="Căn chữ">
      <button aria-pressed={style.align === 'left'} onClick={() => choose('align', 'left')}>Căn trái</button>
      <button aria-pressed={style.align === 'justify'} onClick={() => choose('align', 'justify')}>Căn đều</button>
    </Group>
  </>;
}

function PlacementPicker({ label, value, pick }: {
  label: string; value: Placement; pick: (value: Placement) => void;
}) {
  return <Group label={label}>
    {(['off', 'head', 'foot'] as const).map((placement, i) =>
      <button key={placement} aria-pressed={placement === value} onClick={() => pick(placement)}>
        {['Ẩn', 'Đầu trang', 'Chân trang'][i]}
      </button>)}
  </Group>;
}

function PageSettings({ options: { style, choose }, layout }: { options: Options; layout: PageOptions }) {
  const { mode, select, paged, binding, onBinding } = layout;
  return <>
    <Group label="Cách đọc">
      <button aria-pressed={!paged} onClick={() => select('scroll')}>Cuộn dọc</button>
      <button aria-pressed={paged} onClick={() => select(layout.resumeMode)}>Phân trang</button>
    </Group>
    {paged && <section>
      <Group label="Số cột">
        {(['auto', 'single', 'double'] as const).filter(m => m !== 'double' || layout.canPair || layout.columns === 2).map((m, i) =>
          <button key={m} aria-pressed={m === mode}
            onClick={() => select(m)}>{['Tự động', '1 trang', '2 trang'][i]}</button>)}
      </Group>
      {layout.columns === 1 && (!layout.canPair || mode === 'double') &&
        <p>{mode === 'double' && 'Đã chọn 2 trang. '}Khổ hiện tại chỉ đủ chỗ cho một trang.</p>}
    </section>}
    {paged && <section className="reading-motion">
      <Group label="Hiệu ứng chuyển trang">
        {(['flip', 'slide', 'none'] as const).map((motion, index) =>
          <button key={motion} aria-pressed={style.motion === motion} onClick={() => choose('motion', motion)}>
            {['Lật giấy', 'Trượt', 'Không chuyển động'][index]}
          </button>)}
      </Group>
      {style.motion !== 'none' && <p className="reading-motion-note">
        Thiết bị đang giảm chuyển động. Hiệu ứng sẽ trở lại khi bạn tắt chế độ này.
      </p>}
    </section>}
    <Group label="Khung trang">
      <button aria-pressed={style.frame === 'physical'} onClick={() => choose('frame', 'physical')}>Khung sách</button>
      <button aria-pressed={style.frame === 'flat'} onClick={() => choose('frame', 'flat')}>Trang phẳng</button>
    </Group>
    {layout.bindingEditable && <Group label="Kiểu bìa">
      <button aria-pressed={binding === 'hardcover'} onClick={() => onBinding('hardcover')}>Bìa cứng</button>
      <button aria-pressed={binding === 'paperback'} onClick={() => onBinding('paperback')}>Bìa mềm</button>
    </Group>}
    {layout.hasTitle && <PlacementPicker label="Tiêu đề chạy" value={style.running}
      pick={value => choose('running', value)} />}
    {paged && <PlacementPicker label="Số trang trên giấy" value={style.folio}
      pick={value => choose('folio', value)} />}
  </>;
}

export function ReadingPanel({ options, layout, dismiss }: {
  options: Options; layout: PageOptions; dismiss: () => void;
}) {
  const [pages, setPages] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="reading-panel" aria-label="Tùy chỉnh đọc" ref={ref}
    onCancel={e => { e.preventDefault(); dismiss(); }}
    onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
    <div>
      <header>
        <div className="reading-segments">
          <button aria-pressed={!pages} onClick={() => setPages(false)}>Giao diện</button>
          <button aria-pressed={pages} onClick={() => setPages(true)}>Trang</button>
        </div>
        <button className="reading-close" aria-label="Đóng tùy chỉnh" onClick={dismiss}>×</button>
      </header>
      <div key={String(pages)} className="reading-options">
        {pages ? <PageSettings options={options} layout={layout}/> : <Appearance options={options}/>}
      </div>
    </div>
  </dialog>;
}
