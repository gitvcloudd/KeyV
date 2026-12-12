import React, { useState } from 'react';
import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';
import { BatchImportHub } from './BatchImportHub';

export const SourcesHubPage: React.FC = () => {
  const {
    books,
    diagnostics,
    activeConnector,
    gdriveFolder,
    setActiveConnector,
    setGdriveFolder,
    setShelfFilter,
    setPage,
    openDossier,
    showToast
  } = useLibrary();

  const [directUrl, setDirectUrl] = useState('');

  const proseN = books.filter((b) => b.kind === 'prose').length;
  const comicN = books.filter((b) => b.kind === 'comic').length;
  const pdfN = books.filter((b) => b.kind === 'pdf').length;
  const dirtyN = books.filter((b) => b.dirty).length;

  const folders =
    gdriveFolder === 'root'
      ? [
          { id: 'novels', name: '01 · Tủ Truyện Chữ Biên Tập (.kvb / .epub)', count: '18 tệp', isDir: true },
          { id: 'manga', name: '02 · Truyện Tranh Bản Nét Cao (.cbz)', count: '9 tệp', isDir: true },
          { id: 'papers', name: '03 · Sách Chuyên Khảo & Sử Liệu (.pdf)', count: '7 tệp', isDir: true }
        ]
      : [
          { id: 'f1', name: 'Dai_Phung_Da_Canh_Nhan_Full.kvb.jsonl', count: '6,8 MB', isDir: false },
          { id: 'f2', name: 'Thien_Quan_Tu_Phuc_Hieu_Dinh.epub', count: '2,1 MB', isDir: false },
          { id: 'f3', name: 'Co_Hoc_Tinh_Hoa_Chu_Giai.epub', count: '1,2 MB', isDir: false }
        ];

  const opdsPresets = [
    { name: 'Project Gutenberg', url: 'https://m.gutenberg.org/ebooks.opds/' },
    { name: 'Calibre Content Server', url: 'OPDS kho mạng nội bộ' },
    { name: 'Komga (Manga / CBZ)', url: 'OPDS v1.2 truyện tranh' },
    { name: 'Kavita Reader', url: 'OPDS thư viện cá nhân' }
  ];

  return (
    <main className="gallery-container">
      <section className="page-editorial-intro">
        <div>
          <div className="editorial-soft-kicker">
            Kiến trúc lưu trữ 5 kho · {diagnostics.engine}
          </div>
          <h1 className="editorial-serif-heading" style={{ marginBottom: 0 }}>
            Nguồn Dữ Liệu, Tệp &amp; Kết Nối Đám Mây
          </h1>
        </div>
      </section>

      <section className="sources-two-col">
        <div className="architectural-section-block">
          <BatchImportHub />

          <div className="inpage-subpanel tnum">
            <div className="db-inspector-head">
              <span className="db-title-inline">
                <Icon name="database" size={14} />
                <strong>{diagnostics.engine}</strong>
              </span>
              <span className="db-badge-ok">● Hoạt động</span>
            </div>
            <div className="db-stores-strip">
              <div><span>books</span><strong>{diagnostics.booksCount}</strong></div>
              <div><span>chapters</span><strong>{diagnostics.chaptersCount}</strong></div>
              <div><span>progress</span><strong>{diagnostics.progressCount}</strong></div>
              <div><span>bookmarks</span><strong>{diagnostics.bookmarksCount}</strong></div>
            </div>
          </div>

          <div className="smart-shelves-grid tnum">
            <button
              type="button"
              className="smart-shelf-tile"
              onClick={() => { setShelfFilter('prose'); setPage('shelf'); }}
            >
              <div>
                <div className="tile-title">Tiểu thuyết chữ</div>
                <div className="tile-sub">EPUB · KVB · TXT</div>
              </div>
              <strong style={{ fontSize: 15 }}>{proseN}</strong>
            </button>

            <button
              type="button"
              className="smart-shelf-tile"
              onClick={() => { setShelfFilter('comic'); setPage('shelf'); }}
            >
              <div>
                <div className="tile-title">Truyện tranh</div>
                <div className="tile-sub">CBZ · RTL</div>
              </div>
              <strong style={{ fontSize: 15 }}>{comicN}</strong>
            </button>

            <button
              type="button"
              className="smart-shelf-tile"
              onClick={() => { setShelfFilter('pdf'); setPage('shelf'); }}
            >
              <div>
                <div className="tile-title">Chuyên khảo PDF</div>
                <div className="tile-sub">Xén lề tự động</div>
              </div>
              <strong style={{ fontSize: 15 }}>{pdfN}</strong>
            </button>

            <button
              type="button"
              className="smart-shelf-tile"
              onClick={() => openDossier('pham-nhan')}
            >
              <div>
                <div className="tile-title" style={{ color: 'var(--warn)' }}>Lọc rác chương</div>
                <div className="tile-sub">Chữ ký web lặp</div>
              </div>
              <strong style={{ fontSize: 15, color: 'var(--warn)' }}>{dirtyN}</strong>
            </button>
          </div>
        </div>

        <div className="architectural-section-block">
          <div style={{ display: 'grid', gap: 10 }}>
            <button
              type="button"
              className={`connector-row ${activeConnector === 'gdrive' ? 'active' : ''}`}
              onClick={() => setActiveConnector('gdrive')}
            >
              <div className="conn-left">
                <span className="conn-icon-badge">GD</span>
                <div style={{ minWidth: 0 }}>
                  <div className="tile-title">Google Drive cá nhân</div>
                  <div className="tile-sub">Duyệt thư mục trực tiếp trong trang</div>
                </div>
              </div>
              <span className="format-pill-mini" style={{ color: 'var(--ok)' }}>Sẵn sàng</span>
            </button>

            <button
              type="button"
              className={`connector-row ${activeConnector === 'opds' ? 'active' : ''}`}
              onClick={() => setActiveConnector('opds')}
            >
              <div className="conn-left">
                <span className="conn-icon-badge">OP</span>
                <div style={{ minWidth: 0 }}>
                  <div className="tile-title">Máy chủ OPDS (Calibre / Komga)</div>
                  <div className="tile-sub">Kết nối 1 chạm kho sách tự host</div>
                </div>
              </div>
              <span className="format-pill-mini">4 mẫu</span>
            </button>

            <button
              type="button"
              className={`connector-row ${activeConnector === 'link' ? 'active' : ''}`}
              onClick={() => setActiveConnector('link')}
            >
              <div className="conn-left">
                <span className="conn-icon-badge">URL</span>
                <div style={{ minWidth: 0 }}>
                  <div className="tile-title">Đường dẫn Web trực tiếp</div>
                  <div className="tile-sub">Nạp tệp sách qua Vercel Edge Proxy</div>
                </div>
              </div>
              <span className="format-pill-mini">Mở</span>
            </button>
          </div>

          {activeConnector === 'gdrive' && (
            <div className="inpage-subpanel">
              <div className="db-inspector-head">
                <strong style={{ fontSize: 12.5 }}>
                  Google Drive · {gdriveFolder === 'root' ? 'Thư mục gốc' : '01 · Tủ Truyện Chữ'}
                </strong>
                {gdriveFolder !== 'root' ? (
                  <button
                    type="button"
                    style={{ fontSize: 12, fontWeight: 600 }}
                    onClick={() => setGdriveFolder('root')}
                  >
                    ← Quay lại
                  </button>
                ) : (
                  <span className="db-badge-ok">● Kết nối trực tiếp</span>
                )}
              </div>
              {folders.map((f) => (
                <div key={f.id} className="folder-row">
                  <span className="ingested-name">{f.isDir ? '📁 ' : '📘 '}{f.name}</span>
                  {f.isDir ? (
                    <button
                      type="button"
                      className="btn-quiet-pill xs-pill-btn"
                      onClick={() => setGdriveFolder(f.id)}
                    >
                      {f.count} →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-quiet-pill xs-pill-btn"
                      onClick={() => showToast(`Đã xếp hàng tải "${f.name}"`)}
                    >
                      Tải về kệ
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeConnector === 'opds' && (
            <div className="inpage-subpanel">
              <strong style={{ fontSize: 12.5 }}>Mẫu kết nối OPDS 1 chạm</strong>
              <div className="smart-shelves-grid">
                {opdsPresets.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className="smart-shelf-tile"
                    onClick={() => showToast(`Đã chọn nguồn OPDS: ${p.name}`)}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div className="tile-title">{p.name}</div>
                      <div className="tile-sub">{p.url}</div>
                    </div>
                    <span style={{ fontWeight: 700 }}>+</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeConnector === 'link' && (
            <div className="inpage-subpanel">
              <strong style={{ fontSize: 12.5 }}>Nhập từ đường dẫn Web trực tiếp</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="url"
                  value={directUrl}
                  onChange={(e) => setDirectUrl(e.target.value)}
                  placeholder="https://example.org/sach.epub..."
                  className="clean-pill-input"
                />
                <button
                  type="button"
                  className="btn-solid-pill compact-pill-btn"
                  onClick={() =>
                    showToast(
                      directUrl.trim()
                        ? `Đang phân tích gói: ${directUrl.trim()}`
                        : 'Hãy dán đường dẫn tệp sách hợp lệ'
                    )
                  }
                >
                  Phân tích
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
