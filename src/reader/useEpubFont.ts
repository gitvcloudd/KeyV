import { useEffect, useState } from 'react';
import { storageAdapter } from '../db/storageAdapter';
import type { OriginalBookSource } from '../engine/bookModel';
import { epubFontChoices, readEpubFont } from '../engine/epubFonts';

const pref = (id: string) => 'keyv.reader.book.v1.'+id+'.epubFont';
function remembered(id: string) {
  try { return localStorage.getItem(pref(id)) || ''; } catch { return ''; }
}

/** Explicit book-specific override, never a global font or automatic CSS font.
 * The native browser loads a verified binary with a generated family name. */
export function useEpubFont(bookId: string, format?: string) {
  const [source, setSource] = useState<{id:string;source:OriginalBookSource}>();
  const [choice, setChoice] = useState(()=>({id:bookId,path:remembered(bookId)}));
  const [loaded, setLoaded] = useState<{id:string;path:string;family?:string;error?:boolean}>();
  const path=choice.id===bookId ? choice.path : remembered(bookId);
  const current=source?.id===bookId ? source.source : undefined;
  const choices=current ? epubFontChoices(current.publication?.resources ?? []) : [];
  useEffect(()=>{
    if(format!=='EPUB' || !bookId.startsWith('local-')) return;
    let active=true;
    storageAdapter.getOriginalSource(bookId).then(value=>{
      if(active && value?.format==='EPUB' && bookId==='local-'+value.sha256) setSource({id:bookId,source:value});
    }).catch(()=>{ /* existing standard font remains */ });
    return()=>{active=false;};
  },[bookId,format]);
  useEffect(()=>{
    if(!current || !path) return;
    let active=true;
    let face:FontFace|undefined;
    const failed=()=>{if(active) setLoaded({id:bookId,path,error:true});};
    const index=epubFontChoices(current.publication?.resources ?? []).findIndex(f=>f.path===path);
    if(index<0) {failed();return;}
    const alias='KeyVEPUB-'+current.sha256.slice(0,16)+'-'+index;
    void readEpubFont(current,path).then(async bytes=>{
      if(!active) return;
      face=new FontFace(alias,bytes,{weight:'400',style:'normal',display:'swap'});
      await face.load();
      if(!active) return;
      window.dispatchEvent(new Event('keyv:flush-reader'));
      document.fonts.add(face);
      setLoaded({id:bookId,path,family:'"'+alias+'"'});
    }).catch(failed);
    return()=>{active=false;if(face) document.fonts.delete(face);};
  },[current,path,bookId]);
  function select(next:string) {
    if(next && !choices.some(f=>f.path===next)) return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    setLoaded(undefined);
    setChoice({id:bookId,path:next});
    try {if(next) localStorage.setItem(pref(bookId),next);else localStorage.removeItem(pref(bookId));} catch { /* session only */ }
  }
  const result=loaded?.id===bookId && loaded.path===path ? loaded : undefined;
  const selected=choices.some(f=>f.path===path) ? path : '';
  return {choices,selected,select,family:result?.family,error:result?.error,
    message: selected ? result?.error ? 'Không nạp được phông nhúng. Đang dùng phông KeyV.' :
      result?.family ? 'Phông nhúng đang dùng cho sách này.' : 'Đang nạp phông nhúng…' : ''};
}
