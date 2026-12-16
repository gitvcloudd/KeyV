import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';
import { BatchImportHub } from './BatchImportHub';

export function SourcesHubPage() {
  const {books, diagnostics, setShelfFilter, setPage, openDossier, batchItems} = useLibrary();
  const dirty = books.filter(b=>b.dirty);
  const types = [
    ['prose','Truyện chữ','KVB, EPUB, TXT'],
    ['comic','Truyện tranh','CBZ, CBR'],
    ['pdf','Tài liệu','PDF']
  ] as const;

  return <main className="gallery-container library-page source-page">
    <div className="inventory-head"><h1>Nguồn &amp; Tệp</h1></div>
    <div className="source-layout">
      <section aria-label="Thêm sách">
        <BatchImportHub />
        {!!batchItems.length && <div className="source-list">
          <h2>Vừa thêm</h2>
          {batchItems.map((it,i)=><div className="source-line" key={i}>
            <span>{it.name}</span><small>{it.size}</small>
          </div>)}
        </div>}
        {!!dirty.length && <div className="source-list">
          <h2>Cần kiểm tra</h2>
          {dirty.map(b=><button className="source-line" key={b.id} onClick={()=>openDossier(b.id)}>
            <i className="source-dot"/><span>{b.title}<small>Kiểm tra văn bản</small></span>
            <Icon name="arrow" />
          </button>)}
        </div>}
      </section>
      <section className="source-list" aria-label="Thư viện trên máy">
        <h2>Trong tủ sách</h2>
        {types.map(([kind,name,formats])=><button className="source-line" key={kind}
          onClick={()=>{setShelfFilter(kind);setPage('shelf');
            requestAnimationFrame(()=>document.getElementById('library-archive-section')
              ?.scrollIntoView({block:'start'}))}}>
          <i className={'file-icon '+kind} aria-hidden="true">
            {kind==='prose'?'Aa':kind==='pdf'?'PDF':<Icon name="image" size={17}/>}
          </i>
          <span>{name}<small>{formats}</small></span>
          <span className="file-number">{books.filter(b=>b.kind===kind).length}</span><Icon name="arrow" size={15}/>
        </button>)}
        <details className="storage-details">
          <summary>Chi tiết lưu trữ</summary>
          <p>{diagnostics.engine}</p>
          <p>{diagnostics.booksCount} hồ sơ sách · {diagnostics.chaptersCount} chương · {diagnostics.bookmarksCount} dấu trang</p>
        </details>
        <div className="source-remote">
          <h2>Nguồn bên ngoài</h2>
          <p>Google Drive, OPDS và nhập từ liên kết chưa được hỗ trợ. Sách của bạn được lưu trên thiết bị này.</p>
        </div>
      </section>
    </div>
  </main>;
}
