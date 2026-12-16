import React, { useState } from 'react';
import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';

export const BatchImportHub: React.FC = () => {
  const { ingestFiles } = useLibrary();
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
      <div className="folder-art" aria-hidden="true">
        <div/><i/><b><Icon name="key" size={24}/></b>
      </div>
      <div>
        <strong className="drop-hub-title">
          Thêm từ thiết bị
        </strong>
        <span className="drop-hub-sub">
          <span className="drop-hint">Thả sách vào đây hoặc chọn từ máy. </span>Tối đa 16 tệp mỗi lần.
        </span>
      </div>

      <div className="drop-hub-actions">
        <label className="btn-solid-pill compact-pill-btn pick-file">
          <Icon name="plus" size={14} />
          <span>Chọn tệp sách</span>
          <input
            type="file"
            multiple
            accept=".kvb,.jsonl,.epub,.mobi,.prc,.azw3,.txt,.md,.docx,.html,.pdb,.cbz,.cbr,.zip,.pdf"
            onChange={(e) => {
              if (e.target.files) ingestFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>

        <label className="btn-quiet-pill compact-pill-btn pick-file">
          <Icon name="folder" size={14} />
          <span>Chọn thư mục</span>
          <input
            ref={setFolderAttr}
            type="file"
            multiple
            onChange={(e) => {
              if (e.target.files) ingestFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      <p className="file-hint">Tệp văn bản TXT, MD, KVB và JSONL dưới 2,5 MB có thể mở để đọc. Với các tệp khác, KeyV chỉ lưu hồ sơ sách.</p>
    </div>
  );
};
