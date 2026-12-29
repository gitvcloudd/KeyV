import { htmlAdapter } from './htmlAdapter';
import { docxAdapter } from './docxAdapter';
import { mobiAdapter } from './mobiAdapter';
import { markdownAdapter } from './markdownAdapter';
import { epubAdapter } from './epubAdapter';
import { kvbAdapter, textAdapter } from './textAdapters';
import type { FormatAdapter, ImportTask, OriginalBookSource, ReflowBook } from './bookModel';
import type { KvbChapterRecord } from '../types/keyv';

const MAX_BYTES = 32 * 1024 * 1024;
export class UnsupportedBookError extends Error {}
export async function prepareBook(file: File, task?: ImportTask): Promise<{
  id: string; source: OriginalBookSource; model: ReflowBook; chapters: KvbChapterRecord[];
}> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  const adapter: FormatAdapter | undefined =
    ext==='epub' ? epubAdapter : ext==='kvb' || ext==='jsonl' ? kvbAdapter : ext==='txt' ? textAdapter : ext==='md' ? markdownAdapter : ext==='html'||ext==='htm' ? htmlAdapter : ext==='docx' ? docxAdapter : ['mobi','prc','azw','azw3'].includes(ext||'') ? mobiAdapter : undefined;
  if (!adapter) throw new UnsupportedBookError('Định dạng này chưa đọc được trong bản hiện tại.');
  if (!file.size || file.size > MAX_BYTES) throw new Error('Tệp trống hoặc vượt giới hạn 32 MiB của bản nhập thử.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const title = file.name.replace(/(\.kvb)?\.[^.]+$/i,'').trim() || file.name;
  task?.signal?.throwIfAborted();
  let model: ReflowBook;
  try {
    model = await adapter.parse(bytes,title,task);
  } catch (error) {
    // Word and EPUB share the bounded ZIP/XML reader.
    if (adapter === docxAdapter && error instanceof Error && error.message.startsWith('EPUB:')) {
      throw new Error(error.message.replace(/^EPUB:/,'DOCX:'));
    }
    throw error;
  }
  task?.signal?.throwIfAborted();
  const digest = await crypto.subtle.digest('SHA-256',bytes);
  const sha256 = Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('');
  const id = 'local-'+sha256;
  const now = Date.now();
  const chapters: KvbChapterRecord[] = model.chapters.map((c,i)=>({
    ...c, sourceSection:!!model.publication || ((adapter===mobiAdapter || adapter===docxAdapter) && c.sourceSection===true), key:id+':'+(i+1), bookId:id, preview:false, revision:sha256, updatedAt:now,
  }));
  const source: OriginalBookSource = {...(task?.wordReflow && adapter===docxAdapter ? {wordReflow:true as const}:{}),name:file.name, format:adapter===kvbAdapter?'KVB':ext!.toUpperCase(),sha256,blob:file,publication:model.publication,readingToc:model.readingToc,supplementalToc:model.supplementalToc,warnings:model.warnings};
  return {id,source,model,chapters};
}
