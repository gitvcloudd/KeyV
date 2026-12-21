import React, { useEffect, useMemo, useRef } from 'react';
import { useLibrary } from '../../store/LibraryContext';
import { ShelfFilter } from '../../types/keyv';
import {
  filterAndSortBooks,
  getPersonaBookPool,
  groupBooksIntoDisplayItems
} from '../../utils/seriesGrouping';
import { BookObject25D } from '../books/BookObjects';
import { Icon } from '../common/Icons';

import {foldVietnamese} from '../../utils/bookFormatting';
import {storageAdapter} from '../../db/storageAdapter';
const shelfState={query:'',status:'',offline:'',selected:''};
const FILTER_TABS: Array<{ id: ShelfFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'reading', label: 'Đang đọc' },
  { id: 'prose', label: 'Truyện chữ' },
  { id: 'comic', label: 'Truyện tranh' },
  { id: 'pdf', label: 'PDF' }
];

export const LibraryShowcase: React.FC = () => {
  const {
    books, setImportModalOpen,
    prefs,
    shelfFilter,
    optionsMenuOpen,
    setShelfFilter,
    setOptionsMenuOpen,
    closePopovers,
    setViewMode,
    toggleGroupSeries,
    setSortBy,
    openDossier,
    openSeriesModal
  } = useLibrary();

  const optionsWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!optionsMenuOpen) return;
    const onDocDown = (e: PointerEvent) => {
      if (optionsWrapRef.current && !optionsWrapRef.current.contains(e.target as Node)) {
        setOptionsMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, [optionsMenuOpen, setOptionsMenuOpen]);

  const [state,setState]=React.useState({...shelfState});
  const change=(patch:Partial<typeof shelfState>)=>{
    Object.assign(shelfState,patch);setState({...shelfState});
  };
  const [offline,setOffline]=React.useState(new Set<string>());
  useEffect(()=>{
    let live=true;
    storageAdapter.offlineIds().then(ids=>{if(live)setOffline(ids);}).catch(()=>{if(live)setOffline(new Set());});
    return ()=>{live=false;};
  },[books]);
  const rawFiltered = useMemo(() => {
    const pool = getPersonaBookPool(books, prefs.persona);
    const terms=foldVietnamese(state.query).split(/\s+/);
    return filterAndSortBooks(pool, shelfFilter, prefs.sortBy).filter(b=>
      (!state.status||state.status===b.status)&&(!state.offline||offline.has(b.id)===(state.offline==='yes'))&&
      terms.every(q=>foldVietnamese([b.title,b.author,b.series].join(' ')).includes(q)));
  }, [books, prefs.persona, prefs.sortBy, shelfFilter,state,offline]);

  const displayItems = useMemo(
    () => groupBooksIntoDisplayItems(rawFiltered, prefs.groupSeries),
    [rawFiltered, prefs.groupSeries]
  );

  const handleCardOpenDossier = (bookId: string, el: HTMLElement) => {
    change({selected:bookId});
    const coverEl = el.querySelector('.book-face-front') as HTMLElement | null;
    const r = coverEl?.getBoundingClientRect();
    openDossier(
      bookId,
      r ? { left: r.left, top: r.top, width: r.width, height: r.height, fromLectern: false } : null
    );
  };

  return (
    <section id="library-archive-section" className="archive-gallery-section" aria-label="Lưu trữ toàn bộ ấn bản">
      <div className="gallery-filter-header">
        <div className="archive-soft-summary tnum">
          Tủ sách <span>({rawFiltered.length})</span>
        </div>

        <div className="pure-liquid-glass centered-filter-capsule" role="tablist">
          {FILTER_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={shelfFilter === t.id}
              className={`gallery-filter-btn ${shelfFilter === t.id ? 'active' : ''}`}
              onClick={() => {setShelfFilter(t.id);if(t.id==='reading')change({status:''});}}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="archive-options-wrap" ref={optionsWrapRef}>
          <button
            type="button"
            className={`options-trigger-btn ${optionsMenuOpen ? 'active' : ''}`}
            onClick={() => {
              const next = !optionsMenuOpen;
              closePopovers();
              setOptionsMenuOpen(next);
            }}
            aria-label="Hiển thị và lọc"
            aria-haspopup="dialog"
            aria-expanded={optionsMenuOpen}
            title="Tùy chọn gộp bộ, sắp xếp và kiểu xem"
          >
            <Icon name="sliders" size={14.5} />
            <span className="opt-lbl">Hiển thị</span>
          </button>

          {optionsMenuOpen && (
            <div
              className="water-bezel-popover options-bezel-popover"
              role="dialog"
              aria-label="Tùy chọn hiển thị kệ sách"
            >
              <div className="water-bezel-popover-core">
                <strong style={{ fontSize: 12.5 }}>Cấu trúc hiển thị</strong>
                <div className="seg-two-pill">
                  <button
                    type="button"
                    className={prefs.viewMode === 'grid25d' ? 'active' : ''}
                    onClick={() => setViewMode('grid25d')}
                  >
                    Bìa trưng bày
                  </button>
                  <button
                    type="button"
                    className={prefs.viewMode === 'table' ? 'active' : ''}
                    onClick={() => setViewMode('table')}
                  >
                    Danh mục bảng
                  </button>
                </div>

                <button
                  type="button"
                  className={`palette-row-btn ${prefs.groupSeries ? 'active' : ''}`}
                  onClick={toggleGroupSeries}
                >
                  <span style={{ fontSize: 12.5, fontWeight: 500 }}>
                    Gộp bộ sách nhiều tập
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--signal)' }}>
                    {prefs.groupSeries ? 'Đang bật' : 'Đang tắt'}
                  </span>
                </button>

                <div className="sort-group-divider">
                  <span className="sort-group-label">Sắp xếp theo</span>
                  <div className="sort-pills-row">
                    <button
                      type="button"
                      className={`gallery-filter-btn ${prefs.sortBy === 'recent' ? 'active' : ''}`}
                      onClick={() => setSortBy('recent')}
                    >
                      Mới đọc
                    </button>
                    <button
                      type="button"
                      className={`gallery-filter-btn ${prefs.sortBy === 'title' ? 'active' : ''}`}
                      onClick={() => setSortBy('title')}
                    >
                      Tên A–Z
                    </button>
                    <button
                      type="button"
                      className={`gallery-filter-btn ${prefs.sortBy === 'chapters' ? 'active' : ''}`}
                      onClick={() => setSortBy('chapters')}
                    >
                      Độ dày
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="personal-filters">
        <input type="search" aria-label="Tìm trong tủ sách" placeholder="Tìm tên sách hoặc tác giả" value={state.query} onChange={e=>change({query:e.target.value})}/>
        <select aria-label="Trạng thái đọc" value={state.status} onChange={e=>{change({status:e.target.value});if(shelfFilter==='reading')setShelfFilter('all');}}>
          <option value="">Mọi trạng thái</option><option value="unread">Chưa đọc</option><option value="reading">Đang đọc</option><option value="completed">Đã đọc</option>
        </select>
        <select aria-label="Nội dung trên máy" value={state.offline} onChange={e=>change({offline:e.target.value})}>
          <option value="">Mọi ấn bản</option><option value="yes">Có trên máy</option><option value="no">Chưa có toàn văn</option>
        </select>
      </div>
      {displayItems.length === 0 ? (
        <div className="empty-shelf-block">
          <p>Chưa có ấn bản nào trong nhóm lọc này.</p>
          <button
            type="button"
            className="btn-quiet-pill"
            onClick={() => {setShelfFilter('all');change({query:'',status:'',offline:''});}}
          >
            Xem toàn bộ tủ sách
          </button>
          <button className="btn-solid-pill compact-pill-btn" onClick={()=>setImportModalOpen(true)}>Thêm sách</button>
        </div>
      ) : prefs.viewMode === 'table' ? (
        <div className="archival-table tnum">
          <div className="archival-row head">
            <span>#</span>
            <span>Ấn bản / Bộ sách</span>
            <span>Tác giả</span>
            <span>Định dạng</span>
            <span>Quy mô</span>
            <span>Tiến độ</span>
          </div>
          {displayItems.map((it, i) => {
            const isSeries = it.type === 'series';
            const b = isSeries ? it.leadBook : it.book;
            const titleLabel = isSeries
              ? `${it.seriesName} (${it.volumes.length} tập)`
              : b.title;
            const unknown = isSeries ? it.volumes.some(v => v.pctKnown === false) : b.pctKnown === false;
            const pct = isSeries ? it.avgPct : b.pct || 0;

            return (
              <div
                key={isSeries ? `series-${it.seriesName}` : b.id}
                role="button"
                tabIndex={0}
                className="archival-row"
                onClick={() =>
                  isSeries ? openSeriesModal(it.seriesName) : openDossier(b.id)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    isSeries ? openSeriesModal(it.seriesName) : openDossier(b.id);
                  }
                }}
              >
                <span className="col-num">{String(i + 1).padStart(2, '0')}</span>
                <div className="col-title">{titleLabel}{!isSeries&&!offline.has(b.id)&&<small> · Chưa có toàn văn</small>}</div>
                <span className="col-author">{b.author}</span>
                <span>
                  <span className="format-pill-mini">
                    {isSeries ? `${it.volumes.length} tập` : b.format}
                  </span>
                </span>
                <span className="col-scale">
                  {b.chapters || '…'} {b.kind === 'prose' ? 'ch' : 'tr'}
                </span>
                <span className={`col-pct ${pct > 0 ? 'has-pct' : ''}`}>
                  {prefs.persona === 'first_time'
                    ? 'Mẫu'
                    : unknown ? (isSeries ? 'Đang đọc' : 'Ch. ' + b.curCh)
                    : !isSeries && b.status === 'reading' && pct === 0 ? '0%'
                    : pct >= 100
                    ? 'Xong'
                    : pct > 0
                    ? `${pct}%`
                    : 'Mới'}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="edition-grid">
          {displayItems.map((it) => {
            if (it.type === 'series') {
              const lead = it.leadBook;
              const count = it.volumes.length;
              return (
                <article
                  key={`series-${it.seriesName}`}
                  role="button"
                  tabIndex={0}
                  className="edition-card"
                  onClick={() => openSeriesModal(it.seriesName)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openSeriesModal(it.seriesName);
                    }
                  }}
                >
                  <div className="series-stack-wrap">
                    <span className="series-stack-layer2" aria-hidden="true" />
                    <span className="series-stack-layer1" aria-hidden="true" />
                    <BookObject25D book={lead} />
                  </div>
                  {prefs.persona !== 'first_time' &&
                    it.volumes.every(v => v.pctKnown !== false) && it.avgPct > 0 &&
                    it.avgPct < 100 && (
                      <div className="edition-hairline-meter">
                        <i style={{ width: `${it.avgPct}%` }} />
                      </div>
                    )}
                  <div>
                    <h3 className="edition-title">{it.seriesName}</h3>
                    <p className="edition-sub">{lead.author}</p>
                    <span className="series-glass-badge tnum">Bộ {count} tập</span>
                  </div>
                </article>
              );
            }

            const b = it.book;
            const pct = prefs.persona === 'first_time' || b.pctKnown === false ? 0 : b.pct || 0;
            return (
              <article
                key={b.id}
                data-edition-id={b.id}
                aria-current={state.selected===b.id||undefined}
                role="button"
                tabIndex={0}
                className="edition-card"
                onClick={(e) => handleCardOpenDossier(b.id, e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardOpenDossier(b.id, e.currentTarget);
                  }
                }}
              >
                <BookObject25D book={b} />
                {pct > 0 && pct < 100 && (
                  <div className="edition-hairline-meter">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                )}
                <div>
                  <h3 className="edition-title">{b.title}</h3>
                  <p className="edition-sub">{b.author}</p>
                  <small className="edition-sub">{b.format} · {offline.has(b.id)?'Có trên máy':'Chưa có toàn văn'}</small>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
