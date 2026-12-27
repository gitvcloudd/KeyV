import React from 'react';
import { CLOUD_CATALOG } from '../../data/catalog';
import { DossierToc, dossierItems } from './DossierToc';
import { useLibrary } from '../../store/LibraryContext';
import { BookRecord } from '../../types/keyv';
import { inferDefaultBinding } from '../../utils/bookFormatting';
import { useReader } from '../../reader/ReaderContext';
import { BookObject25D } from '../books/BookObjects';
import { Icon, SeparatedCredits } from '../common/Icons';

export const DossierModal: React.FC<{ book: BookRecord }> = ({ book }) => {
  const { openReader } = useReader();
  const {
    removePersonal, books,
    dossierChapters,
    closeDossier,
    setBookBinding,
    saveCatalogBook,
    togglePinBook,
    cleanDirtyBook,
    applyRealCoverImage,
    showToast
  } = useLibrary();

  const isLocalBook = books.some((b) => b.id === book.id);
  const listing = CLOUD_CATALOG.find(b => b.id === book.id);
  const available = dossierChapters && dossierItems(book.id, dossierChapters).filter(c => c.downloaded);
  const withoutText = available?.length === 0;
  const previewOnly = available?.length && available.every(c => c.preview);
  const activeBinding = inferDefaultBinding(book);

  return (
    <div
      className="overlay-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) closeDossier();
      }}
    >
      <div
        className="water-bezel-shell dossier-bezel-shell"
        role="dialog"
        aria-modal="true"
        aria-label="Hồ sơ ấn bản"
      >
        <div className="water-bezel-core dossier-core-grid">
          {/* Pinned top-right of the outer core so Mobile 1-column view never pushes ✕ mid-sheet! */}
          <button
            type="button"
            className="close-circle-btn dossier-top-close"
            onClick={closeDossier}
            aria-label="Đóng"
          >
            <Icon name="close" />
          </button>

          <div className="dossier-pedestal">
            <div className="pedestal-book-slot">
              <BookObject25D book={book} />
            </div>
            {isLocalBook && <div className="pedestal-binding-col">
              <span className="binding-caption">
                Kiểu bìa
              </span>
              {isLocalBook && (
                <div className="seg-two-pill">
                  <button
                    type="button"
                    aria-pressed={activeBinding === 'hardcover'}
                    className={activeBinding === 'hardcover' ? 'active' : ''}
                    onClick={() => setBookBinding(book.id, 'hardcover')}
                  >
                    Bìa cứng
                  </button>
                  <button
                    type="button"
                    aria-pressed={activeBinding === 'paperback'}
                    className={activeBinding === 'paperback' ? 'active' : ''}
                    onClick={() => setBookBinding(book.id, 'paperback')}
                  >
                    Bìa mềm
                  </button>
                </div>
              )}
            </div>}
          </div>

          <div className="dossier-content">
            <div>
              <div className="editorial-soft-kicker" style={{ marginBottom: 4 }}>
                {book.format} · {book.genre || 'Ấn bản'} · {book.chapters || 1}{' '}
                {book.format === 'EPUB' ? 'phần nguồn' : book.kind === 'prose' ? 'chương' : 'trang'}
              </div>
              <h2 className="modal-serif-title">{book.title}</h2>
              <SeparatedCredits book={book} />
            </div>

            <p className="dossier-summary">{book.summary || 'Chưa có giới thiệu tác phẩm.'}</p>

            {book.dirty && (
              <div className="dirty-warning-banner">
                <span>Văn bản cần kiểm tra.</span>
                <button
                  type="button"
                  className="btn-quiet-pill xs-pill-btn"
                  onClick={() => cleanDirtyBook(book.id)}
                >
                  <Icon name="spark" size={13} />
                  <span>Đánh dấu đã kiểm tra</span>
                </button>
              </div>
            )}

            {!!previewOnly && <p className="listing-note">Bản trích đọc · Không lưu tiến độ</p>}
            {withoutText && <p className="listing-note">{isLocalBook ? 'Đã lưu hồ sơ. Chưa có nội dung trên thiết bị.' : 'Chưa có nội dung trên thiết bị. Lưu vào tủ chỉ thêm hồ sơ sách.'}</p>}
            <div className="dossier-actions-wrap">
              {listing && !isLocalBook &&
                <button type="button" className="btn-solid-pill compact-pill-btn" onClick={() => saveCatalogBook(listing)}>
                  <Icon name="plus" size={15} /> Lưu vào tủ
                </button>}
              <button
                type="button"
                className={(listing && !isLocalBook ? "btn-quiet-pill" : "btn-solid-pill") + " compact-pill-btn"}
                data-reader-entry
                onClick={() => openReader(book.id)}
              >
                <span>
                  {withoutText ? 'Xem bìa' : previewOnly ? 'Đọc thử' : 'Mở sách'}
                </span>
                <Icon name="arrow" size={15} />
              </button>

              {isLocalBook && (
                <>
                  <button
                    type="button"
                    className="btn-quiet-pill compact-pill-btn"
                    aria-pressed={!!book.pinned}
                    onClick={() => togglePinBook(book.id)}
                  >
                    <Icon name="pin" size={14} />
                    <span>{book.pinned ? 'Đang trên khay' : 'Đưa lên khay'}</span>
                  </button>

                  <label className="btn-quiet-pill compact-pill-btn pick-file">
                    <Icon name="upload" size={14} />
                    <span>Đổi ảnh bìa</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) applyRealCoverImage(f, book.id);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </>
              )}
            </div>

            {isLocalBook && <details className="storage-details">
              <summary>Quản lý ấn bản · {book.format}</summary>
              <div className="dossier-actions-wrap">
                {!withoutText && !previewOnly && <button className="btn-quiet-pill compact-pill-btn" onClick={()=>removePersonal(book.id,false)}>Gỡ nội dung</button>}
                <button className="btn-quiet-pill compact-pill-btn" onClick={()=>removePersonal(book.id,true)}>Xóa hồ sơ</button>
              </div>
            </details>}
            <DossierToc epub={book.format === 'EPUB'} key={book.id} bookId={book.id} catalog={dossierChapters} />
          </div>
        </div>
      </div>
    </div>
  );
};
