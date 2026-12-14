import React, { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CLOUD_CATALOG } from '../../data/catalog';
import { useLibrary } from '../../store/LibraryContext';
import { foldVietnamese } from '../../utils/bookFormatting';
import { BookObject25D } from '../books/BookObjects';
import { Icon, SeparatedCredits } from '../common/Icons';
import { BatchImportHub } from '../pages/BatchImportHub';
import { DossierModal } from './DossierModal';
import { WaterBezelDialog } from './WaterBezelDialog';

export const OverlayPortals: React.FC = () => {
  const {
    books,
    prefs,
    diagnostics,
    anyModalOpen,
    dossierBookId,
    seriesModalName,
    profileModalOpen,
    importModalOpen,
    spotlightOpen,
    spotlightQuery,
    closeSeriesModal,
    setProfileModalOpen,
    setImportModalOpen,
    setSpotlightOpen,
    setSpotlightQuery,
    openDossier,
    toggleProfileAuth,
    setPersona,
    exportBackupFile,
    importMergeBackupFile,
    setPage,
    findBookById
  } = useLibrary();

  const spotlightInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prev = document.body.style.overflow;
    if (anyModalOpen) document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [anyModalOpen]);

  useEffect(() => {
    if (spotlightOpen && spotlightInputRef.current) {
      spotlightInputRef.current.focus();
    }
  }, [spotlightOpen]);

  const dossierBook = useMemo(
    () => (dossierBookId ? findBookById(dossierBookId) : undefined),
    [dossierBookId, findBookById]
  );

  const seriesVolumes = useMemo(() => {
    if (!seriesModalName) return [];
    return books
      .filter((b) => b.series === seriesModalName)
      .sort((a, b) => (a.seriesOrder || 0) - (b.seriesOrder || 0));
  }, [books, seriesModalName]);

  const spotlightHits = useMemo(() => {
    if (!spotlightOpen) return [];
    const q = foldVietnamese(spotlightQuery);
    const mergedPool = [
      ...books,
      ...CLOUD_CATALOG.filter((c) => !books.some((b) => b.id === c.id))
    ];
    return mergedPool
      .filter((b) => {
        if (!q) return true;
        const hay = `${b.title} ${b.author} ${b.translator || ''} ${
          'series' in b && b.series ? b.series : ''
        } ${b.genre || ''}`;
        return foldVietnamese(hay).includes(q);
      })
      .slice(0, 6);
  }, [books, spotlightOpen, spotlightQuery]);

  const overlayRoot =
    typeof document !== 'undefined' ? document.getElementById('overlay-root') : null;
  if (!overlayRoot) return null;

  return createPortal(
    <>
      {dossierBook && <DossierModal book={dossierBook} />}

      {seriesModalName && seriesVolumes.length > 0 && (
        <WaterBezelDialog width={620} ariaLabel="Bộ sách" onClose={closeSeriesModal}>
          <button type="button" className="close-circle-btn" onClick={closeSeriesModal} aria-label="Đóng">
            <Icon name="close" />
          </button>
          <div>
            <div className="editorial-soft-kicker" style={{ marginBottom: 4 }}>
              Bộ sách · {seriesVolumes.length} tập
            </div>
            <h2 className="modal-serif-title">{seriesModalName}</h2>
            <SeparatedCredits book={seriesVolumes[0]} />
          </div>
          <div className="series-volumes-grid">
            {seriesVolumes.map((v) => (
              <article
                key={v.id}
                role="button"
                tabIndex={0}
                className="edition-card"
                onClick={() => openDossier(v.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openDossier(v.id);
                  }
                }}
              >
                <BookObject25D book={v} />
                {v.pctKnown !== false && v.pct > 0 && v.pct < 100 && (
                  <div className="edition-hairline-meter">
                    <i style={{ width: `${v.pct}%` }} />
                  </div>
                )}
                <h3 className="edition-title">{v.title}</h3>
              </article>
            ))}
          </div>
        </WaterBezelDialog>
      )}

      {importModalOpen && (
        <WaterBezelDialog width={520} ariaLabel="Nhập sách nhanh" onClose={() => setImportModalOpen(false)}>
          <button
            type="button"
            className="close-circle-btn"
            onClick={() => setImportModalOpen(false)}
            aria-label="Đóng"
          >
            <Icon name="close" />
          </button>
          <div>
            <div className="editorial-soft-kicker" style={{ marginBottom: 4 }}>
              Nhập ấn bản nhanh
            </div>
            <h2 className="modal-serif-title">Thêm tệp hoặc thư mục sách</h2>
          </div>
          <BatchImportHub />
          <div className="modal-footer-split">
            <span>Kết nối Google Drive, OPDS hoặc xem kho IndexedDB?</span>
            <button
              type="button"
              className="btn-quiet-pill xs-pill-btn"
              onClick={() => {
                setImportModalOpen(false);
                setPage('sources');
              }}
            >
              Mở Nguồn &amp; Tệp →
            </button>
          </div>
        </WaterBezelDialog>
      )}

      {profileModalOpen && (
        <WaterBezelDialog width={480} ariaLabel="Hồ sơ và Lưu trữ" onClose={() => setProfileModalOpen(false)}>
          <button
            type="button"
            className="close-circle-btn"
            onClick={() => setProfileModalOpen(false)}
            aria-label="Đóng"
          >
            <Icon name="close" />
          </button>
          <div>
            <div className="editorial-soft-kicker" style={{ marginBottom: 4 }}>
              Hồ sơ độc giả &amp; Động cơ dữ liệu
            </div>
            <h2 className="modal-serif-title">
              {prefs.profileSignedIn ? 'Đã kết nối Google Drive' : 'Lưu trữ Cục bộ (0đ / tháng)'}
            </h2>
          </div>

          <div className="inpage-subpanel tnum">
            <div className="db-inspector-head">
              <span className="db-title-inline">
                <Icon name="database" size={14} />
                <strong>{diagnostics.engine}</strong>
              </span>
              <span className="db-badge-ok">v{diagnostics.version}.0</span>
            </div>
            <div className="db-stores-strip">
              <div><span>books</span><strong>{diagnostics.booksCount}</strong></div>
              <div><span>chapters</span><strong>{diagnostics.chaptersCount}</strong></div>
              <div><span>progress</span><strong>{diagnostics.progressCount}</strong></div>
              <div><span>bookmarks</span><strong>{diagnostics.bookmarksCount}</strong></div>
            </div>
          </div>

          <div className="inpage-subpanel">
            <div className="db-inspector-head">
              <div style={{ minWidth: 0 }}>
                <strong style={{ fontSize: 13 }}>Đồng bộ tiến độ Google Drive</strong>
                <div className="tile-sub">
                  {prefs.profileSignedIn
                    ? 'Tự gộp mốc đọc mới nhất giữa Điện thoại & PC'
                    : 'Tùy chọn · Không bắt buộc đăng nhập'}
                </div>
              </div>
              <button
                type="button"
                className={`${prefs.profileSignedIn ? 'btn-quiet-pill' : 'btn-solid-pill'} compact-pill-btn`}
                onClick={toggleProfileAuth}
              >
                {prefs.profileSignedIn ? 'Ngắt nối' : 'Kết nối'}
              </button>
            </div>
          </div>

          <div className="inpage-subpanel">
            <strong style={{ fontSize: 12.5 }}>Sao lưu gộp không mất dữ liệu (Timestamp Merge)</strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn-solid-pill compact-pill-btn" onClick={exportBackupFile}>
                Xuất .kvbackup.json
              </button>
              <label className="btn-quiet-pill compact-pill-btn" style={{ cursor: 'pointer' }}>
                <span>Khôi phục gộp</span>
                <input
                  type="file"
                  accept=".json"
                  hidden
                  onChange={(e) => {
                    if (e.target.files?.[0]) importMergeBackupFile(e.target.files[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div className="inpage-subpanel">
            <strong style={{ fontSize: 12 }}>Thử trạng thái tủ sách (Demo)</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className={`gallery-filter-btn ${prefs.persona === 'returning' ? 'active' : ''}`}
                onClick={() => setPersona('returning')}
              >
                Độc giả quen ({books.length} cuốn)
              </button>
              <button
                type="button"
                className={`gallery-filter-btn ${prefs.persona === 'first_time' ? 'active' : ''}`}
                onClick={() => setPersona('first_time')}
              >
                Khách mới
              </button>
              <button
                type="button"
                className={`gallery-filter-btn ${prefs.persona === 'few_books' ? 'active' : ''}`}
                onClick={() => setPersona('few_books')}
              >
                Ít sách (2 cuốn)
              </button>
            </div>
          </div>
        </WaterBezelDialog>
      )}

      {spotlightOpen && (
        <WaterBezelDialog
          width={520}
          topAligned
          noPadding
          ariaLabel="Tìm kiếm nhanh"
          onClose={() => setSpotlightOpen(false)}
        >
          <div className="spotlight-input-bar">
            <Icon name="search" />
            <input
              ref={spotlightInputRef}
              type="text"
              value={spotlightQuery}
              onChange={(e) => setSpotlightQuery(e.target.value)}
              placeholder="Tìm tên sách, tác giả, dịch giả, bộ sách..."
              className="spotlight-text-field"
            />
            <button type="button" className="format-pill-mini" onClick={() => setSpotlightOpen(false)}>
              ESC
            </button>
          </div>

          <div className="spotlight-results-box">
            {spotlightHits.length > 0 ? (
              spotlightHits.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className="smart-shelf-tile"
                  onClick={() => openDossier(b.id)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="tile-title">{b.title}</div>
                    <div className="tile-sub">
                      {b.author}
                      {b.translator ? ` · Dịch giả: ${b.translator}` : ''}
                    </div>
                  </div>
                  <span className="format-pill-mini">{b.format}</span>
                </button>
              ))
            ) : (
              <div className="spotlight-empty">Không tìm thấy ấn bản phù hợp.</div>
            )}
          </div>
        </WaterBezelDialog>
      )}
    </>,
    overlayRoot
  );
};
