import React, { useState } from 'react';
import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';

export const BatchImportHub: React.FC = () => {
  const { cancelImport, ingestFiles, batchItems, importStep, diagnostics, importing } = useLibrary();
  const [dragOver, setDragOver] = useState(false);

  const setFolderAttr = (el: HTMLInputElement | null) => {
    if (el) {
      el.setAttribute('webkitdirectory', '');
      el.setAttribute('directory', '');
    }
  };

  return (
    <div
      aria-busy={importing}
      className={`drop-hub ${dragOver ? 'drag-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (!importing && e.dataTransfer?.files?.length) {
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
            disabled={importing}
            multiple
            accept=".kvb,.jsonl,.epub,.mobi,.prc,.azw,.azw3,.txt,.md,.docx,.html,.htm,.pdb,.cbz,.cbr,.zip,.pdf"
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
            disabled={importing}
            multiple
            onChange={(e) => {
              if (e.target.files) ingestFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      <p className="file-hint">Bản nhập thử tối đa 32 MiB/tệp: EPUB văn bản, TXT, MD, KVB/JSONL, HTML và DOCX đơn giản, MOBI/PRC/AZW kiểu cũ không DRM. KF8/AZW3 đơn luồng đang thử nghiệm; không hỗ trợ DRM, gói hybrid, HUFF/CDIC và EPUB bố cục cố định. Với Word phức tạp, có thể thử bản đọc đơn giản.</p>
      {diagnostics.engine.includes('RAM') && <p role="status" className="file-hint">Lưu trữ bền vững không khả dụng. Sách chỉ nằm trong bộ nhớ phiên hiện tại.</p>}
      {importing && <p role="status" className="file-hint"><span style={{display:'block',overflowWrap:'anywhere'}}>{importStep || 'Đang nhập sách'}</span>Đã xử lý {batchItems.length} tệp. <button type="button" className="btn-quiet-pill" onClick={cancelImport}>Hủy phần còn lại</button></p>}
      {!!batchItems.length && <div className="source-list" aria-live="polite" style={{width:"100%",maxHeight:"min(40vh, 24rem)",overflowY:"auto",textAlign:"left"}}>
        <h2>Kết quả nhập</h2>
        {batchItems.map((item,i)=><div className="source-line" data-word-option={item.wordOption || undefined} key={i}>
          <span><span>{item.name}</span><small>{item.message}</small>
            {item.wordOption && item.retry && !importing && <>
              <small>Giữ nguyên tệp gốc. Bảng và ảnh có thể đổi vị trí. Một số hình vẽ không hiển thị.</small>
              <button type="button" className="btn-quiet-pill" onClick={()=>ingestFiles([item.retry!],true)}>Nhập bản đọc đơn giản</button>
            </>}
          </span><small>{item.size} · {item.elapsedMs} ms</small>{item.retry && !item.wordOption && !importing && <button className="btn-quiet-pill" onClick={()=>ingestFiles([item.retry!])}>Thử lại</button>}
        </div>)}
      </div>}
    </div>
  );
};
