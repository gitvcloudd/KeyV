import { useLayoutEffect, useRef, useState } from 'react';
import { CLOUD_CATALOG } from '../../data/catalog';
import { useLibrary } from '../../store/LibraryContext';
import { foldVietnamese } from '../../utils/bookFormatting';
import { BookObject25D } from '../books/BookObjects';
import { Icon } from '../common/Icons';

const options = {
  genre: [...new Set(CLOUD_CATALOG.map(b => b.genre))],
  format: [...new Set(CLOUD_CATALOG.map(b => b.format))],
  saved: ['Đã lưu', 'Chưa lưu'],
};
const headings = { genre:'Thể loại', format:'Định dạng', saved:'Trong tủ cá nhân' };
const fields = Object.keys(options) as (keyof typeof options)[];
const initial = { genre:'', format:'', saved:'' };
const ordering = ['Mặc định', 'Tên sách A–Z', 'Tác giả A–Z', 'Ngẫu nhiên'];

function shuffledIds() {
  const ids = CLOUD_CATALOG.map(b => b.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i],ids[j]] = [ids[j],ids[i]];
  }
  return ids;
}

let savedView={query:'',filters:initial,order:0,shuffle:[] as string[]};
export function DiscoverPage() {
  const { books, openDossier, saveCatalogBook } = useLibrary();
  const [query,setQuery] = useState(savedView.query);
  const [filters,setFilters] = useState(savedView.filters);
  const [draft,setDraft] = useState(initial);
  const [order,setOrder] = useState(savedView.order);
  const [shuffle,setShuffle] = useState<string[]>(savedView.shuffle);
  useLayoutEffect(()=>{savedView={query,filters,order,shuffle};},[query,filters,order,shuffle]);
  const [panel,setPanel] = useState<'sort'|'filter'|null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const saved = new Map(books.map(b => [b.id,b]));
  const active = fields.filter(k => filters[k]);
  const terms = foldVietnamese(query).split(/\s+/);

  function matching(selection: typeof initial) {
    return CLOUD_CATALOG.filter(b =>
      (!selection.genre || selection.genre === b.genre) &&
      (!selection.format || selection.format === b.format) &&
      (!selection.saved || (selection.saved === 'Đã lưu') === saved.has(b.id)) &&
      terms.every(t => foldVietnamese([b.title,b.author,b.translator,b.genre].join(' ')).includes(t))
    );
  }
  const results = matching(filters);
  if (order === 3) results.sort((a,b) => shuffle.indexOf(a.id) - shuffle.indexOf(b.id));
  else if (order) {
    const key = order === 1 ? 'title' : 'author';
    results.sort((a,b) => a[key].localeCompare(b[key], 'vi'));
  }

  useLayoutEffect(() => {
    if (!panel) return;
    const menu = dialog.current!;
    const trigger = opener.current!;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    menu.showModal();
    const place = () => {
      const r = trigger.getBoundingClientRect();
      menu.style.setProperty('--right', Math.max(16, innerWidth - r.right) + 'px');
      menu.style.setProperty('--top', Math.max(12,Math.min(r.bottom+10,innerHeight-menu.offsetHeight-16)) + 'px');
    };
    place();
    window.addEventListener('resize',place);
    return () => {
      window.removeEventListener('resize',place);
      menu.close();
      document.body.style.overflow = old;
      trigger.focus({preventScroll:true});
    };
  },[panel]);

  return <main className="gallery-container library-page">
    <div className="inventory-head">
      <h1>Kho sách</h1>
      <span role="status">{results.length} ấn bản</span>
    </div>
    <div className="inventory-tools">
      <div className="inventory-search">
        <Icon name="search" size={18}/>
        <input ref={search} aria-label="Tìm trong kho" placeholder="Tìm trong kho theo tên sách, tác giả, thể loại…"
          value={query} onChange={e=>setQuery(e.target.value)} />
        {query && <button aria-label="Xóa từ khóa" onClick={()=>{setQuery('');search.current?.focus()}}>
          <Icon name="close" size={15}/>
        </button>}
      </div>
      <div className="pure-liquid-glass inventory-actions">
        <button aria-haspopup="dialog" aria-expanded={panel==='filter'} aria-label="Lọc"
          onClick={e=>{opener.current=e.currentTarget;setDraft(filters);setPanel('filter')}}>
          <Icon name="sliders" size={17}/><span>Lọc</span>
          {active.length>0 && <b>{active.length}</b>}
        </button>
        <button aria-haspopup="dialog" aria-expanded={panel==='sort'} aria-label="Sắp xếp"
          title={ordering[order]} onClick={e=>{opener.current=e.currentTarget;setPanel('sort')}}>
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M4 8l4-4 4 4M8 4v16m4-4 4 4 4-4M16 20V4"/></svg>
          <span>{order ? ordering[order] : 'Sắp xếp'}</span>
        </button>
      </div>
    </div>
    {!!active.length && <div className="inventory-chips">
      {active.map(key=><button key={key} aria-label={'Bỏ lọc ' + filters[key]}
        onClick={()=>setFilters({...filters,[key]:''})}>{filters[key]} <Icon name="close" size={12}/></button>)}
    </div>}
    <section className="inventory-grid" aria-label="Danh mục sách">
      {results.map(b => {
        const copy = saved.get(b.id);
        return <article key={b.id} className="inventory-item">
          <button className="edition-card" aria-label={'Xem hồ sơ ' + b.title} onClick={()=>openDossier(b.id)}>
            <BookObject25D book={copy || b}/>
            <span className="edition-title">{b.title}</span>
            <span className="inventory-author">{b.author}</span>
          </button>
          <div className="catalog-actions">
            <button aria-label={(copy?'Đã lưu ':'Lưu vào tủ ')+b.title}
              title={copy?'Đã lưu hồ sơ vào tủ':'Lưu hồ sơ vào tủ'} aria-disabled={!!copy}
              onClick={()=>{if (!copy) saveCatalogBook(b)}}>
              {copy ? <svg width="17" height="17" aria-hidden="true" viewBox="0 0 20 20">
                <path d="M3 10l4.5 4.5L17 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg> : <Icon name="plus" size={16}/>}
            </button>
          </div>
        </article>
      })}
    </section>
    {!results.length && <div className="inventory-empty">
      <h2>Không tìm thấy sách phù hợp</h2>
      <button className="btn-quiet-pill" onClick={()=>{setFilters(initial);setQuery('');search.current?.focus()}}>Xem tất cả sách</button>
    </div>}

    {panel && <dialog ref={dialog} className="inventory-popup" aria-label={panel==='filter'?'Bộ lọc':'Sắp xếp'}
      onCancel={()=>setPanel(null)} onClick={e=>{
        if(e.target!==e.currentTarget) return;
        const r=e.currentTarget.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) setPanel(null);
      }}>
      <header><strong>{panel==='filter'?'Bộ lọc':'Sắp xếp'}</strong>
        <button aria-label="Đóng" onClick={()=>setPanel(null)}><Icon name="close"/></button>
      </header>
      {panel==='sort' ? ordering.map((name,i)=>
        <button key={name} className="sort-choice" aria-pressed={order===i}
          onClick={()=>{if(i===3)setShuffle(shuffledIds());setOrder(i);setPanel(null)}}>
          {name}{i===order && <span aria-hidden="true">✓</span>}
        </button>
      ) : <>
        {fields.map(k=><fieldset key={k}>
          <legend>{headings[k]}</legend>
          {options[k].map(option=><button key={option} aria-pressed={draft[k]===option}
            onClick={()=>setDraft({...draft,[k]:draft[k]===option?'':option})}>{option}</button>)}
        </fieldset>)}
        <footer>
          <button className="btn-quiet-pill" onClick={()=>setDraft(initial)}>Đặt lại</button>
          <button className="btn-solid-pill" onClick={()=>{setFilters(draft);setPanel(null)}}>
            Xem {matching(draft).length} ấn bản
          </button>
        </footer>
      </>}
    </dialog>}
  </main>;
}
