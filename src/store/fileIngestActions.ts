import { coverAspect } from '../utils/coverSize';
import {packBackup} from './portableBackup';
export {restoreBackup as parseAndMergeBackupFile} from './portableBackup';
import { prepareBook, UnsupportedBookError } from '../engine/importBook';
import type { ImportStatus } from '../engine/bookModel';
import { BOOK_PALETTES } from '../data/catalog';
import { storageAdapter } from '../db/storageAdapter';
import {
  BookPaletteKey,
  BookRecord,
  CoverArchetype,

  UserPreferencesRecord
} from '../types/keyv';
import { extractSpineThemeFromCoverImage } from '../utils/bookFormatting';

export interface BatchIngestSummaryItem {
  name: string;
  size: string;
  blocksCount: number;
  retry?: File;
  wordOption?: boolean;
  elapsedMs: number;
  status: ImportStatus;
  message: string;
}

const ARCHETYPES: CoverArchetype[] = [
  'literary-card',
  'wuxia-ink',
  'scholar-folio',
  'classic-thread',
  'scifi-astral'
];

function downscaleCoverToCompactDataUrl(rawUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxW = 540;
        const maxH = 756;
        const scale = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        const ctx = cv.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', 0.84));
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export async function processPickedFilesToIndexedDB(
  fileList: FileList | File[],
  existingCount: number,
  onResult?: (item: BatchIngestSummaryItem) => void,
  signal?: AbortSignal,
  onProgress?: (message: string) => void,
  wordReflow=false
): Promise<{
  createdBooks: BookRecord[];
  summaries: BatchIngestSummaryItem[];
}> {
  const valid = Array.from(fileList || []).filter(f => f && f.name && !f.name.startsWith('.'));
  const palKeys = Object.keys(BOOK_PALETTES) as BookPaletteKey[];
  const createdBooks: BookRecord[] = [];
  const summaries: BatchIngestSummaryItem[] = [];
  for (const [i, f] of valid.entries()) {
    const started=performance.now();
    const size = f.size > 1048576 ? `${(f.size / 1048576).toFixed(1).replace('.', ',')} MB`
      : `${Math.max(1, Math.round(f.size / 1024))} KB`;
    const report = (status: ImportStatus, message: string, blocksCount = 0) => {
      const item = {name:f.name,size,status,message,blocksCount,elapsedMs:Math.round(performance.now()-started),wordOption:!wordReflow && /\.docx$/i.test(f.name) && /^DOCX:.*(chưa hỗ trợ|vượt 8 MiB)/.test(message),retry:status==="error"?f:undefined};
      summaries.push(item); onResult?.(item);
    };
    if (i >= 16) { report('error','Tối đa 16 tệp mỗi lần; hãy nhập lại tệp này.'); continue; }
    try {
      if(signal?.aborted){report('error','Đã hủy');continue;}
      const update = (step: string) => onProgress?.('Tệp '+(i+1)+'/'+valid.length+' · '+f.name+' · '+step);
      update('Kiểm tra tệp');
      const prepared = await prepareBook(f,{signal,report:update,wordReflow});
      if(signal?.aborted){report('error','Đã hủy');continue;}
      const { id, source, model, chapters } = prepared;
      const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath || '';
      const segments = path.split('/').filter(Boolean);
      const ratio = await coverAspect(model.cover);
      if (signal?.aborted) { report('error','Đã hủy'); continue; }
      const book: BookRecord = {
        ...(ratio ? {coverAspect: ratio} : {}),
        id,title:model.title,author:model.author||'',customCoverUrl:model.cover,genre:'Ấn bản lưu trữ',kind:'prose',format:source.format,
        series:segments.length>=2 ? segments[segments.length-2] : undefined,
        chapters:chapters.length,curCh:0,pct:0,pctKnown:true,status:'unread',pinned:true,
        pal:palKeys[(existingCount+i)%palKeys.length],coverStyle:ARCHETYPES[(existingCount+i)%ARCHETYPES.length],
        hours:'',quote:'',summary:'',size,updatedAt:Date.now(),
      };
      update('Đang lưu');
      if (!await storageAdapter.storeImportedBook(book,chapters,source,signal)) {
        report('duplicate','Sách đã có trong tủ; giữ nguyên dữ liệu đọc.'); continue;
      }
      createdBooks.push(book);
      const durable = storageAdapter.durableStorage;
      const message = durable ? 'Đã nhập nội dung' : 'Đã nhập vào bộ nhớ tạm · Sẽ mất khi đóng hoặc tải lại';
      report('imported',message + (model.warnings?.length ? ' · '+model.warnings.join(' ') : ''),chapters.reduce((n,c)=>n+c.blocks.length,0));
    } catch (e) {
      if (signal?.aborted) { report('error','Đã hủy'); continue; }
      if (e instanceof DOMException && e.name==='QuotaExceededError') {
        report('error','Không đủ dung lượng lưu trữ. Hãy giải phóng dung lượng rồi thử lại.');
        continue;
      }
      report(e instanceof UnsupportedBookError?'unsupported':'error',e instanceof Error?e.message:'Không thể nhập tệp.');
    }
  }
  return {createdBooks,summaries};
}

export async function readCoverFileAndExtractTheme(
  file: File,
  target: BookRecord
): Promise<BookRecord | null> {
  const rawUrl = await new Promise<string | null>((res) => {
    const rd = new FileReader();
    rd.onload = () => res(typeof rd.result === 'string' ? rd.result : null);
    rd.onerror = () => res(null);
    rd.readAsDataURL(file);
  });
  if (!rawUrl) return null;
  const compactUrl = await downscaleCoverToCompactDataUrl(rawUrl);
  const spineTheme = await extractSpineThemeFromCoverImage(compactUrl);
  const patch = {
    customCoverUrl: compactUrl,
    coverAspect: await coverAspect(compactUrl),
    autoSpineTheme: spineTheme,
    pinned: true,
    updatedAt: Date.now()
  };
  return (await storageAdapter.patchBook(target.id, patch)) || null;
}

export async function triggerBackupJsonDownload(prefs: UserPreferencesRecord,includeSources=false): Promise<void> {
  const blob=await packBackup(prefs,includeSources);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `keyv-library-${new Date().toISOString().slice(0, 10)}.kvbackup.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

