import React from 'react';
import {chaptersForDossier} from '../../reader/contentBridge';
import { useLibrary } from '../../store/LibraryContext';
import { BookRecord } from '../../types/keyv';
import { inferDefaultBinding } from '../../utils/bookFormatting';
import { useReader } from '../../reader/ReaderContext';
import { BookObject25D } from '../books/BookObjects';
import { Icon, SeparatedCredits } from '../common/Icons';

export const DossierModal: React.FC<{ book: BookRecord }> = ({ book }) => {
  const { openReader, returnChapter } = useReader();
  const {
    books,
    dossierChapters,
    closeDossier,
    setBookBinding,
    closeAllModals,
    togglePinBook,
    cleanDirtyBook,
    applyRealCoverImage,
    showToast
  } = useLibrary();

  const isLocalBook = books.some((b) => b.id === book.id);
  const activeBinding = inferDefaultBinding(book);

  const chapters = React.useMemo(()=>chaptersForDossier(book.id,dossierChapters),[book.id,dossierChapters]);
  const [limit,setLimit]=React.useState(12);
  const restored=React.useRef(false);
  React.useLayoutEffect(()=>{
    if(!returnChapter || restored.current)return;
    const i=chapters.findIndex(c=>c.key===returnChapter);
    if(i<0)return;
    if(i>=limit){setLimit(i+1);return;}
    const button=document.querySelectorAll<HTMLElement>('.toc-chip-btn')[i];
    if(button){
      restored.current=true;
      button.focus({preventScroll:true});
      button.scrollIntoView({block:'nearest'});
    }
  },[returnChapter,chapters,limit]);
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
            <div className="pedestal-binding-col">
              <span className="binding-caption">
                {isLocalBook ? 'Kiểu bìa' : 'Lưu vào Tủ để chọn kiểu gáy'}
              </span>
              {isLocalBook && (
                <div className="seg-two-pill">
                  <button
                    type="button"
                    className={activeBinding === 'hardcover' ? 'active' : ''}
                    onClick={() => setBookBinding(book.id, 'hardcover')}
                  >
                    Bìa cứng
                  </button>
                  <button
                    type="button"
                    className={activeBinding === 'paperback' ? 'active' : ''}
                    onClick={() => setBookBinding(book.id, 'paperback')}
                  >
                    Bìa mềm
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="dossier-content">
            <div>
              <div className="editorial-soft-kicker" style={{ marginBottom: 4 }}>
                {book.format} · {book.genre || 'Ấn bản'} · {book.chapters || 1}{' '}
                {book.kind === 'prose' ? 'chương' : 'trang'}
              </div>
              <h2 className="modal-serif-title">{book.title}</h2>
              <SeparatedCredits book={book} />
            </div>

            <p className="dossier-summary">{book.summary || 'Chưa có giới thiệu tác phẩm.'}</p>

            {book.dirty && (
              <div className="dirty-warning-banner">
                <span>Phát hiện 14 mẫu chữ ký web lặp cuối chương.</span>
                <button
                  type="button"
                  className="btn-quiet-pill xs-pill-btn"
                  onClick={() => cleanDirtyBook(book.id)}
                >
                  <Icon name="spark" size={13} />
                  <span>Làm sạch 1 chạm</span>
                </button>
              </div>
            )}

            <div className="dossier-actions-wrap">
              <button
                type="button"
                className="btn-solid-pill compact-pill-btn"
                data-reader-entry
                onClick={() => openReader(book.id)}
              >
                <span>
                  Mở sách
                </span>
                <Icon name="arrow" size={15} />
              </button>

              {isLocalBook && (
                <>
                  <button
                    type="button"
                    className="btn-quiet-pill compact-pill-btn"
                    onClick={() => togglePinBook(book.id)}
                  >
                    <Icon name="pin" size={14} />
                    <span>{book.pinned ? 'Đang trên khay' : 'Đưa lên khay'}</span>
                  </button>

                  <label className="btn-quiet-pill compact-pill-btn" style={{ cursor: 'pointer' }}>
                    <Icon name="upload" size={14} />
                    <span>Đổi ảnh bìa</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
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

            <div className="kvb-preview-box">
              <div className="kvb-preview-head">
                <strong>Mục lục</strong>
                <span>{chapters.length ? chapters.length+' chương trên thiết bị' : 'Chưa có chương trên thiết bị'}</span>
              </div>
              <div className="toc-mini-grid">
                {chapters.slice(0,limit).map(ch=>(
                  <button key={ch.key} type="button" data-chapter-key={ch.key}
                    className="toc-chip-btn" title={ch.title}
                    onClick={()=>openReader(book.id,{mode:'chapter',chapterKey:ch.key})}>
                    <span className="toc-chip-txt">{ch.title || 'Chương '+ch.chapterIndex}</span>
                    <span>{ch.preview===false?'→':'Đọc thử'}</span>
                  </button>
                ))}
              </div>
              {chapters.length>limit && <button className="btn-quiet-pill" onClick={()=>setLimit(n=>n+24)}>Xem thêm chương</button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
