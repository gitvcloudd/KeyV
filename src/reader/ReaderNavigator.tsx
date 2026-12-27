import { displayedToc } from './editionLabels';
import { readerOutline } from "./epubPresentation";
import { useMemo, useLayoutEffect, useRef, useState } from 'react';
import { storageAdapter } from '../db/storageAdapter';
import { chapterMeta } from '../db/chapterCatalog';
import type { KvbChapterMeta } from '../types/keyv';
import { UnavailableContent, useReaderNavigation, type Tool } from './ReaderNavigation';
import type { OriginalBookSource } from '../engine/bookModel';
import { EpubNavigatorTree } from './EpubNavigatorTree';
import { NavigatorTree } from './NavigatorTree';
import { NavigatorSearch } from './NavigatorSearch';
import { NavigatorMarks } from './NavigatorMarks';
import '../styles/reader-navigator.css';

const choices = [['toc', 'Mục lục'], ['find', 'Tìm trong sách'], ['marks', 'Dấu trang']] as const;
export function ReaderNavigator({ onClose }: { onClose: () => void }) {
  const { session, go, memory } = useReaderNavigation();
  const [active, setActive] = useState<Tool>(memory.active);
  const [catalog, setCatalog] = useState<KvbChapterMeta[]>();
  const [source,setSource] = useState<OriginalBookSource>();
  const [spine,setSpine] = useState(!!memory.spine);
  const [ready,setReady] = useState(false);
  const [error, setError] = useState('');
  const [generation, setGeneration] = useState(0);
  const [markCount, setMarkCount] = useState<number>();
  const request = useRef<AbortController>();
  const { book, preview, chapter } = session;
  useLayoutEffect(() => {
    if (preview || active === 'marks') return;
    let mounted = true;
    storageAdapter.bookmarks.count(book.id)
      .then(n => { if (mounted) setMarkCount(n); })
      .catch(() => { if (mounted) setMarkCount(undefined); });
    return () => { mounted = false; };
  }, [book.id, preview, active]);

  useLayoutEffect(() => {
    let mounted = true;
    if (preview) setCatalog(chapter ? [chapterMeta(chapter)] : []);
    else storageAdapter.getChapterCatalog(book.id)
      .then(items => { if (mounted) setCatalog(items); })
      .catch(() => { if (mounted) setError('Không thể đọc mục lục trên thiết bị.'); });
    return () => { mounted = false; };
  }, [book.id, preview, chapter, active, generation]);

  useLayoutEffect(()=>{
    let mounted=true;
    setSource(undefined);

    if(!preview && ['EPUB','MOBI','AZW','PRC','AZW3','HTML','HTM','DOCX'].includes(book.format)) storageAdapter.getOriginalSource(book.id).then(value=>{
      if(mounted && value?.format===book.format && book.id==='local-'+value.sha256) setSource(value);
    }).catch(()=>{ /* keep the verified spine available */ }).finally(()=>{ if(mounted) setReady(true); });
    else setReady(true);
    return()=>{mounted=false};
  },[book.id,book.format,preview]);
  const outline = useMemo(() => readerOutline(
    displayedToc(source?.readingToc ?? [], source?.supplementalToc),
    session.firstReadable, source?.format === 'EPUB' ? catalog : undefined, source?.sha256
  ), [source, session.firstReadable, catalog]);
  const epub=outline.items.length ? outline.items : undefined;
  const sections=useMemo(()=>session.firstReadable===2 ? catalog?.filter(m=>m.chapterIndex!==1) : catalog,[catalog,session.firstReadable]);

  useLayoutEffect(() => () => request.current?.abort(), [book.id, chapter]);

  async function visit(target: Parameters<typeof go>[0]) {
    request.current?.abort();
    const { signal } = request.current = new AbortController();
    setError('');
    try {
      await go(target, signal);
      if (!signal.aborted) onClose();
    } catch (error) {
      if (!signal.aborted) setError(error instanceof UnavailableContent ? error.message :
        'Nội dung đã thay đổi hoặc không còn trên thiết bị. Mốc cũ được giữ nguyên. Hãy mở lại sách.');
    }
  }

  // An IndexedDB read for a selected row may be waiting on another tab.
  // A later edit, resubmit or action supersedes that visit, not just its worker.
  const cancelVisit = () => {
    if (request.current) {
      request.current.abort();
      request.current = undefined;
      setError('');
    }
  };
  return <div className="reader-nav-inner" onInputCapture={cancelVisit}
    onSubmitCapture={cancelVisit} onClickCapture={cancelVisit}>
    <header>
      <h2 title={book.title}>{book.title}</h2>
      <button type="button" className="nav-close" aria-label="Đóng mục lục" onClick={onClose}>
        <svg width="17" height="17" aria-hidden="true" viewBox="0 0 20 20" fill="none">
          <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </header>
    <div className="nav-tools" role="group" aria-label="Công cụ đọc">
        {choices.map(([tool, title]) => <button type="button" key={tool} aria-pressed={active === tool}
          aria-label={title}
          aria-describedby={tool === 'toc' && catalog ? 'toc-size' :
            tool === 'marks' && markCount !== undefined ? 'marks-size' : undefined}
          onClick={() => {
            if (tool === active) return;
            request.current?.abort();
            setError('');
            memory.focus = undefined;
            setActive(memory.active = tool);
          }}>{title}
            {tool === 'toc' && catalog && <span className="nav-count" id="toc-size">{epub && !spine ? outline.count : sections?.length}</span>}
            {tool === 'marks' && markCount !== undefined &&
              <span className="nav-count" id="marks-size">{markCount}</span>}
          </button>)}
    </div>
    {error && <p className="nav-hint" role="alert">{error}</p>}
    {!catalog && !error && <p className="nav-hint" role="status">Đang đọc mục lục…</p>}
    {catalog && active === 'toc' && epub && !spine && <EpubNavigatorTree supplemented={outline.supplemented} current={chapter?.chapterIndex} format={book.format} items={epub} catalog={catalog}
      revision={source!.sha256} select={(meta,location)=>visit({meta,location})} showSpine={()=>setSpine(memory.spine = true)} />}
    {catalog && active === 'toc' && ready && (!epub || spine) && <>
      {epub && <div className="nav-form"><button type="button" onClick={()=>setSpine(memory.spine = false)}>Mục lục gốc {book.format}</button></div>}
      <NavigatorTree items={sections!} select={meta => visit({ meta })} />
    </>}
    {catalog && active === 'find' && <NavigatorSearch items={catalog} refresh={() => setGeneration(g => g + 1)}
      select={hit => visit({ meta: hit.meta, location: hit.location, hash: hit.hash, hit })} />}
    {catalog && active === 'marks' && <NavigatorMarks onCount={setMarkCount} select={mark => {
      const meta = catalog.find(item => item.key === mark.location?.chapterKey);
      if (meta && mark.location) visit({ meta, location: mark.location, hash: mark.sourceHash });
      else setError('Chương có dấu trang không còn trên thiết bị.');
    }} />}
  </div>;
}
