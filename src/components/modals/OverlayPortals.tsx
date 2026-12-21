import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { CLOUD_CATALOG } from '../../data/catalog';
import { useLibrary } from '../../store/LibraryContext';
import { foldVietnamese } from '../../utils/bookFormatting';
import { BookObject25D } from '../books/BookObjects';
import { Icon, SeparatedCredits } from '../common/Icons';
import { BatchImportHub } from '../pages/BatchImportHub';
import { DossierModal } from './DossierModal';
import { useModalFocus } from './useModalFocus';
import { WaterBezelDialog } from './WaterBezelDialog';

export const OverlayPortals: React.FC = () => {
  const {
    books,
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
    exportBackupFile,
    importMergeBackupFile,
    setPage,
    findBookById
  } = useLibrary();

  useModalFocus(anyModalOpen, dossierBookId || seriesModalName ||
    (spotlightOpen ? 'search' : importModalOpen ? 'import' : 'profile'));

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
                className="edition-card" aria-label={v.title}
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
                <h3 className="edition-title" title={v.title}>
                  {v.seriesOrder ? 'Tập ' + String(v.seriesOrder).padStart(2, '0') : v.title}</h3>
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
              Trên thiết bị
            </div>
            <h2 className="modal-serif-title">Thêm sách</h2>
          </div>
          <BatchImportHub />
          <div className="modal-footer-split">
            <span>Quản lý tệp và nguồn sách</span>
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
            <div className="editorial-soft-kicker">Hồ sơ</div>
            <h2 className="modal-serif-title">Tủ sách trên thiết bị</h2>
          </div>
          <div className="storage-summary">
            <span><strong>{diagnostics.booksCount}</strong> ấn bản</span>
            <span><strong>{diagnostics.bookmarksCount}</strong> dấu trang</span>
          </div>
          <div className="backup-panel">
            <strong>Sao lưu và khôi phục</strong>
            <p>Bản sao hồ sơ gồm tiến độ, dấu trang và tùy chọn. Chọn kèm tệp gốc để khôi phục cả sách đã nhập trên máy này (tối đa 64 MiB nguồn).</p>
            <div className="backup-actions">
              <button type="button" className="btn-solid-pill compact-pill-btn" onClick={()=>exportBackupFile()}>
                Xuất bản sao
              </button>
              <button type="button" className="btn-quiet-pill compact-pill-btn" onClick={()=>exportBackupFile(true)}>
                Kèm tệp gốc
              </button>
              <label className="btn-quiet-pill compact-pill-btn pick-file">
                Gộp bản sao
                <input type="file" accept=".json" onChange={(e) => {
                  if (e.target.files?.[0]) importMergeBackupFile(e.target.files[0]);
                  e.target.value = '';
                }} />
              </label>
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
              aria-label="Tìm kiếm nhanh"
              type="text"
              value={spotlightQuery}
              onChange={(e) => setSpotlightQuery(e.target.value)}
              placeholder="Tìm tên sách, tác giả, dịch giả, bộ sách..."
              className="spotlight-text-field"
            />
            <button type="button" className="dismiss-search" aria-label="Đóng" onClick={() => setSpotlightOpen(false)}>
              <Icon name="close" size={17} />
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
