import React, { useState } from 'react';
import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';

export const BatchImportHub: React.FC = () => {
  const { batchItems, ingestFiles } = useLibrary();
  const [dragOver, setDragOver] = useState(false);

  const setFolderAttr = (el: HTMLInputElement | null) => {
    if (el) {
      el.setAttribute('webkitdirectory', '');
      el.setAttribute('directory', '');
    }
  };

  return (
    <div
      className={`drop-hub ${dragOver ? 'drag-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer?.files?.length) {
          ingestFiles(e.dataTransfer.files);
        }
      }}
    >
      <div>
        <strong className="drop-hub-title">
          Thả nhiều tệp sách hoặc quét trọn thư mục vào IndexedDB v2
        </strong>
        <span className="drop-hub-sub">
          KVB (.kvb.jsonl) · EPUB · PRC/MOBI · TXT (TCVN3/VNI) · CBZ/CBR · PDF — Tự gộp bộ theo thư mục &amp; trích màu gáy
        </span>
      </div>

      <div className="drop-hub-actions">
        <label className="btn-solid-pill compact-pill-btn">
          <Icon name="plus" size={14} />
          <span>Chọn tệp sách</span>
          <input
            type="file"
            multiple
            accept=".kvb,.jsonl,.epub,.mobi,.prc,.azw3,.txt,.md,.docx,.html,.pdb,.cbz,.cbr,.zip,.pdf"
            hidden
            onChange={(e) => {
              if (e.target.files) ingestFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>

        <label className="btn-quiet-pill compact-pill-btn">
          <Icon name="folder" size={14} />
          <span>Chọn thư mục</span>
          <input
            ref={setFolderAttr}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) ingestFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {batchItems.length > 0 && (
        <div className="inpage-subpanel tnum" style={{ padding: '10px 12px' }}>
          {batchItems.map((it, idx) => (
            <div key={`${it.name}-${idx}`} className="ingested-file-row">
              <span className="ingested-name">{it.name}</span>
              <span className="ingested-meta">
                ✓ {it.size} · {it.blocksCount} khối .kvb
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
