import {storageAdapter} from '../db/storageAdapter';
import type {Prepared} from '../db/personalLibrary';
import {prepareBook} from '../engine/importBook';
import {readerRaster} from '../reader/readerRaster';
import {matchesLocation} from '../reader/textAddress';
import type {LibraryBackupPayload,UserPreferencesRecord} from '../types/keyv';
import {BOOK_PALETTES} from '../data/catalog';

interface SourceCopy {wordReflow?:true;id:string;name:string;data:string}
type Backup=LibraryBackupPayload & {originals?:SourceCopy[]};
const limit=64*1024*1024;
const invalid=()=>new Error('Bản sao không hợp lệ hoặc không khớp ấn bản.');
const unique=(items:string[])=>items.every(s=>typeof s==='string'&&s.length>0)&&new Set(items).size===items.length;

export async function packBackup(prefs:UserPreferencesRecord,includeSources:boolean){
  const payload:Backup=await storageAdapter.exportBackupPayload({...prefs,profileSignedIn:false});
  if(includeSources){
    payload.originals=[];
    let bytes=0;
    for(const book of payload.books){
      if(!book.id.startsWith('local-')||book.detached)continue;
      const src=await storageAdapter.getOriginalSource(book.id);
      if(!src)throw new Error('Thiếu tệp gốc của '+book.title+'. Hãy sao lưu hồ sơ riêng.');
      bytes+=src.blob.size;
      if(bytes>limit)throw new Error('Tổng nguồn vượt 64 MiB. Hãy xuất hồ sơ riêng và giữ các tệp gốc.');
      const data=await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(String(reader.result).split(',')[1]);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(src.blob);
      });
      payload.originals.push({id:book.id,name:src.name,data,wordReflow:src.wordReflow});
    }
  }
  const blob=new Blob([JSON.stringify(payload)],{type:'application/json'});
  if(blob.size>128*1024*1024)throw new Error('Bản sao vượt giới hạn 128 MiB.');
  return blob;
}

export function validateBackup(p:Backup){
  if(p?.schema!=='keyv-backup-v2'||![p.books,p.bookmarks,p.progress,p.originals??[]].every(Array.isArray)
    ||!unique(p.books.map(b=>b.id))||!unique(p.progress.map(b=>b.bookId))||
    !unique(p.bookmarks.map(b=>b.id))||!unique((p.originals??[]).map(s=>s.id)))throw invalid();
  const ids=new Set(p.books.map(b=>b.id));
  for(const b of p.books){
    if(![b.title,b.author,b.format,b.genre,b.summary,b.quote,b.hours].every(v=>typeof v==='string')||
      !Object.prototype.hasOwnProperty.call(BOOK_PALETTES,b.pal)||!['prose','pdf','comic'].includes(b.kind)||
      !['reading','completed','unread'].includes(b.status)||!Number.isFinite(b.updatedAt)||
      (b.id.startsWith('local-')&&!/^local-[a-f0-9]{64}$/.test(b.id)))throw invalid();
    if(!b.title.trim()||!b.format.trim()||![b.pinned,b.detached,b.pctKnown].every(v=>v===undefined||typeof v==='boolean'))throw invalid();
    if(![b.series,b.vol,b.edition,b.translator,b.size,b.coverStyle].every(s=>s===undefined||typeof s==='string')
      ||![b.chapters,b.curCh,b.pct].every(n=>Number.isFinite(n)&&n>=0)||b.pct>100)throw invalid();
    // Restore only data, never CSS embedded in a portable backup.
    delete b.autoSpineTheme;
    if(b.customCoverUrl&&!readerRaster(b.customCoverUrl))delete b.customCoverUrl;
  }
  const natural=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
  const validAddress=(v:typeof p.progress[number]['location'])=>v===undefined||
    (!!v&&typeof v.blockId==='string'&&typeof v.chapterKey==='string'&&typeof v.contentRevision==='string'&&
      (v.offset===undefined||natural(v.offset)));
  for(const r of [...p.bookmarks,...p.progress]){
    if(!ids.has(r.bookId))throw invalid();
    if(!validAddress(r.location))throw invalid();
  }
  if(p.progress.some(r=>!natural(r.curCh)||!Number.isFinite(r.updatedAt)||!Number.isFinite(r.pct)||r.pct<0||r.pct>100||
    !['reading','unread','completed'].includes(r.status)||(r.completionHistory!==undefined&&
      (!Array.isArray(r.completionHistory)||r.completionHistory.some(h=>!natural(h.curCh)||!Number.isFinite(h.pct)||
       h.pct<0||h.pct>100||!validAddress(h.location))))))throw invalid();
  if(p.bookmarks.some(r=>!natural(r.chapterIndex)||!Number.isFinite(r.createdAt)||
    typeof r.label!=='string'||typeof r.excerpt!=='string'))throw invalid();
  if(p.preferences){
    const q=p.preferences;
    if(!['grid25d','table'].includes(q.viewMode)||!['title','recent','chapters'].includes(q.sortBy)||
      typeof q.groupSeries!=='boolean'||!['day','night'].includes(q.theme)||!['morning','noon','golden','sunset','night'].includes(q.lighting)
      ||!['clear','rain','snow'].includes(q.weather)||!['auto','xianxia','scifi','gothic','winter_town','coastal','desert','minimal'].includes(q.landscapeMode)
      ||!['returning','first_time','few_books'].includes(q.persona)||!Number.isFinite(q.updatedAt))throw invalid();
    p.preferences={theme:q.theme,lighting:q.lighting,lightingAuto:q.lightingAuto,weather:q.weather,landscapeMode:q.landscapeMode,
      deskBookId:q.deskBookId&&ids.has(q.deskBookId)?q.deskBookId:null,groupSeries:q.groupSeries,viewMode:q.viewMode,
      sortBy:q.sortBy,persona:q.persona,profileSignedIn:false,updatedAt:q.updatedAt};
  }
}

export async function restoreBackup(file:File){
  if(file.size>128*1024*1024)throw new Error('Bản sao vượt giới hạn 128 MiB.');
  const p:Backup=JSON.parse(await file.text());
  validateBackup(p);
  const existing=new Map((await storageAdapter.getAllBooks()).map(b=>[b.id,b]));
  const prepared=new Map<string,Prepared>();
  let size=0;
  for(const s of p.originals??[]){
    const b=p.books.find(b=>b.id===s.id);
    if(!b||typeof s.data!=='string'||typeof s.name!=='string'||s.data.length>44739244)throw invalid();
    if(!/^[A-Za-z0-9+/]*={0,2}$/.test(s.data))throw invalid();
    const binary=atob(s.data);
    size+=binary.length;
    if(size>limit)throw invalid();
    const book=await prepareBook(new File([Uint8Array.from(binary,c=>c.charCodeAt(0))],s.name),s.wordReflow===true?{wordReflow:true}:undefined);
    if(book.id!==s.id||book.source.format!==b.format||book.chapters.length!==b.chapters||
      (existing.has(s.id)&&existing.get(s.id)?.format!==b.format))throw invalid();
    prepared.set(book.id,book);
  }
  let unmatched=0;
  for(const r of [...p.progress,...p.bookmarks]){
    const source=prepared.get(r.bookId);
    if(r.location&&source&&!source.chapters.some(ch=>matchesLocation(ch,r.location)))unmatched++;
  }
  const duplicate=p.books.filter(b=>existing.has(b.id)).length;
  const missing=p.books.filter(b=>b.id.startsWith('local-')&&!prepared.has(b.id)&&
    (!existing.has(b.id)||existing.get(b.id)?.detached)).length;
  const current=await storageAdapter.listProgress();
  const conflict=p.progress.filter(r=>current.some(x=>x.bookId===r.bookId&&JSON.stringify(x.location)!==JSON.stringify(r.location))).length;
  const message=['Xem trước khôi phục',p.books.length+' hồ sơ · '+prepared.size+' tệp gốc',
    duplicate+' hồ sơ trùng · '+missing+' ấn bản cần nhập lại nguồn',
    conflict+' tiến độ khác nhau · ưu tiên mốc trên máy',
    unmatched+' mốc không khớp với nguồn đính kèm. Giữ nguyên địa chỉ cũ.',
    'Giữ hồ sơ và tiến độ hiện có khi trùng. Bổ sung dấu trang còn thiếu. Tiếp tục?'].join('\n');
  if(!window.confirm(message))return;
  return storageAdapter.restorePersonal(p,prepared);
}
