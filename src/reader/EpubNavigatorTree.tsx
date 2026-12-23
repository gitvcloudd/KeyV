import { useMemo, useState } from 'react';
import type { EpubReadingToc } from '../engine/epubToc';
import type { KvbChapterMeta, ReadingLocation } from '../types/keyv';
import { foldQuery } from './navigationModel';

export function EpubNavigatorTree({ items, catalog, revision, select, showSpine,current,format,supplemented }: {
  current?:number; format:string; supplemented?:number;
  items: EpubReadingToc[]; catalog: KvbChapterMeta[]; revision: string;
  select: (meta: KvbChapterMeta, location?: ReadingLocation) => void; showSpine: () => void;
}) {
  const [filter,setFilter]=useState('');
  const [folded,setFolded]=useState<Set<string>>(new Set());
  const byIndex=useMemo(()=>new Map(catalog.map(m=>[m.chapterIndex,m])),[catalog]);
  const rows=useMemo(()=>{
    const result: {item:EpubReadingToc; key:string; depth:number}[]=[];
    const query=foldQuery(filter.trim());
    function visit(nodes:EpubReadingToc[],prefix:string,depth:number) {
      nodes.forEach((item,index)=>{
        const key=prefix+index;
        if(!query || foldQuery(item.label).includes(query)) result.push({item,key,depth});
        if(query || !folded.has(key)) visit(item.children,key+'.',depth+1);
      });
    }
    visit(items,'epub-',0);
    return result;
  },[items,filter,folded]);

  const active=current && (rows.find(r=>r.item.target?.chapterIndex===current && !r.item.target.anchor)
    ?? rows.find(r=>r.item.target?.chapterIndex===current))?.key;
  return <>
    <div className="nav-form">
      <input type="search" aria-label="Lọc tiêu đề" placeholder="Lọc tiêu đề" value={filter} onChange={e=>setFilter(e.target.value)} />
      <button type="button" onClick={showSpine}>Các phần</button>
    </div>
    <p className="nav-hint" role="status">{filter.trim()?rows.length+' tiêu đề phù hợp':'Mục lục gốc '+format+(supplemented?' · '+supplemented+' phần bổ sung':'')}</p>
    <div className="nav-list" role="list" aria-label={'Mục lục gốc '+format}>
      {rows.map(({item,key,depth})=>{
        const target=item.target;
        const meta=target && byIndex.get(target.chapterIndex);
        const available=meta && target && meta.downloaded && !meta.preview && meta.revision===revision;
        const label=item.label || 'Mục không tên';
        const expanded=!filter.trim() && !folded.has(key);
        return <div className="epub-toc-row" key={key} role="listitem" data-nested={depth>0} style={{paddingInlineStart:Math.min(depth,5)*18}}>
          {item.children.length>0 ? <button type="button" className="epub-toc-fold"
            aria-label={(expanded?'Thu gọn ':'Mở rộng ')+label} aria-expanded={expanded}
            disabled={!!filter.trim()} onClick={()=>setFolded(old=>{
              const next=new Set(old);if(next.has(key))next.delete(key);else next.add(key);return next;
            })}>{expanded?'▾':'▸'}</button> : <span className="epub-toc-space" aria-hidden="true"/>}
          <button type="button" className="nav-chapter" data-epub-toc-key={key}
            aria-current={key===active ? 'location' : undefined} disabled={!available} title={label} onClick={()=>{
              if(!available || !meta || !target)return;
              const location=target.anchor ? {chapterKey:meta.key,contentRevision:revision,...target.anchor} : undefined;
              select(meta,location);
            }}><span>{label}</span>
            {!available && !item.children.length && <small>Chưa có đích</small>}
          </button>
        </div>;
      })}
    </div>
  </>;
}
