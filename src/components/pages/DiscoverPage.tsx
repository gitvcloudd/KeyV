import React, { useMemo } from 'react';
import { CLOUD_CATALOG } from '../../data/catalog';
import { useLibrary } from '../../store/LibraryContext';
import { useReader } from '../../reader/ReaderContext';
import { hashString } from '../../utils/bookFormatting';
import { BookObject25D } from '../books/BookObjects';
import { Icon } from '../common/Icons';

export const DiscoverPage: React.FC = () => {
  const { openReader } = useReader();
  const {
    books,
    discoverCat,
    shuffleSeed,
    setDiscoverCat,
    shuffleCatalog,
    openDossier,
    saveCatalogBook,
    showToast
  } = useLibrary();

  const items = useMemo(() => {
    const filtered = CLOUD_CATALOG.filter(
      (c) => discoverCat === 'all' || c.cat === discoverCat
    );
    if (shuffleSeed <= 1) return filtered;
    return [...filtered].sort(
      (a, b) =>
        (hashString(a.id + shuffleSeed) % 97) -
        (hashString(b.id + shuffleSeed) % 97)
    );
  }, [discoverCat, shuffleSeed]);

  const cats: Array<{
    id: 'all' | 'history' | 'fantasy' | 'classic' | 'comic';
    label: string;
  }> = [
    { id: 'all', label: 'Tất cả' },
    { id: 'history', label: 'Sử học & Cổ tịch' },
    { id: 'fantasy', label: 'Tiên hiệp · Kỳ ảo' },
    { id: 'classic', label: 'Kinh điển' },
    { id: 'comic', label: 'Manga CBZ' }
  ];

  return (
    <main className="gallery-container">
      <section className="page-editorial-intro">
        <div style={{ maxWidth: 560 }}>
          <div className="editorial-soft-kicker">Thư viện KeyV</div>
          <h1 className="editorial-serif-heading" style={{ marginBottom: 8 }}>
            Khám phá sách
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13.5 }}>
            Chọn một ấn bản để xem giới thiệu và các chương hiện có trên thiết bị.
          </p>
        </div>
        <button type="button" className="btn-quiet-pill" onClick={shuffleCatalog}>
          <Icon name="shuffle" />
          <span>Đảo danh mục</span>
        </button>
      </section>

      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'center' }}>
        <div className="pure-liquid-glass centered-filter-capsule">
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`gallery-filter-btn ${discoverCat === c.id ? 'active' : ''}`}
              onClick={() => setDiscoverCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <section className="catalog-grid">
        {items.map((item) => {
          const alreadyOnShelf = books.some((b) => b.id === item.id);
          return (
            <article
              key={item.id}
              className="catalog-card"
              onClick={() => openDossier(item.id)}
            >
              <div>
                <BookObject25D book={item} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="catalog-card-tags">
                  <span className="format-pill-mini">{item.format}</span>
                  <span className="catalog-genre">{item.genre}</span>
                </div>
                <h3 className="catalog-title">{item.title}</h3>
                <p className="catalog-author">
                  {item.author} · {item.size}
                </p>
                <div className="catalog-actions">
                  <button
                    type="button"
                    className="btn-solid-pill mini-pill-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      openReader(item.id);
                    }}
                  >
                    Mở sách
                  </button>
                  <button
                    type="button"
                    className="btn-quiet-pill mini-pill-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      saveCatalogBook(item);
                    }}
                  >
                    {alreadyOnShelf ? '✓ Đã lưu' : '+ Lưu kệ'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};
