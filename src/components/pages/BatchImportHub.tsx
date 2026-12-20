import React, { useState } from 'react';
import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';

export const BatchImportHub: React.FC = () => {
  const { ingestFiles, batchItems, diagnostics } = useLibrary();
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

      <p className="file-hint">Bản nhập thử: EPUB văn bản, TXT, MD và KVB/JSONL tối đa 32 MiB. EPUB bố cục cố định và các định dạng khác sẽ được bổ sung sau.</p>
      {diagnostics.engine.includes('RAM') && <p role="status" className="file-hint">Lưu trữ bền vững không khả dụng. Sách chỉ nằm trong bộ nhớ phiên hiện tại.</p>}
      {!!batchItems.length && <div className="source-list" aria-live="polite" style={{width:"100%",maxHeight:"min(40vh, 24rem)",overflowY:"auto",textAlign:"left"}}>
        <h2>Kết quả nhập</h2>
        {batchItems.map((item,i)=><div className="source-line" key={i}>
          <span><span>{item.name}</span><small>{item.message}</small></span><small>{item.size}</small>
        </div>)}
      </div>}
    </div>
  );
};
