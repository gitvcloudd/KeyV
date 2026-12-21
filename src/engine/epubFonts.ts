import type { EpubResource } from './epubPackage';
import type { OriginalBookSource } from './bookModel';
import { openEpubArchive } from './epubArchive';

const MAX_FONT = 2 * 1024 * 1024;
const MAX_SFNT = 8 * 1024 * 1024;
const types: Record<string, string[]> = {
  woff2: ['font/woff2', 'application/font-woff2'],
  woff: ['font/woff', 'application/font-woff'],
  ttf: ['font/ttf', 'application/x-font-ttf', 'application/font-sfnt'],
  otf: ['font/otf', 'application/x-font-opentype', 'application/vnd.ms-opentype', 'application/font-sfnt'],
};
function kind(resource: EpubResource) {
  const ext = resource.path.split('.').pop()?.toLowerCase();
  return ext && Array.isArray(types[ext]) && types[ext].includes(resource.mediaType.toLowerCase()) ? ext : undefined;
}
/** Only manifest resources of the supported font formats; never CSS URLs. */
export function epubFontChoices(resources: EpubResource[]) {
  return resources.filter(r => kind(r)).slice(0, 12).map(r => ({
    path: r.path,
    label: (r.path.split('/').pop() || r.path).slice(0,128),
  }));
}

/** Cheap format and allocation checks before the browser's native sanitizer. */
export function validFontHeader(bytes: Uint8Array, format: string) {
  if (bytes.length < 12 || bytes.length > MAX_FONT) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0);
  if (format === 'woff' || format === 'woff2') {
    const min = format === 'woff' ? 44 : 48;
    if (bytes.length < min || magic !== (format === 'woff' ? 0x774f4646 : 0x774f4632)) return false;
    const tables=view.getUint16(12), size=view.getUint32(16);
    return view.getUint32(8)===bytes.length && tables>0 && tables<=256 && size>=12 && size<=MAX_SFNT;
  }
  const tables = view.getUint16(4);
  return (format === 'ttf' ? magic===0x00010000 : format==='otf' && magic===0x4f54544f) &&
    tables>0 && tables<=256 && 12+16*tables<=bytes.length;
}

/** Reopen the original bytes, verify identity and decode only one chosen entry. */
export async function readEpubFont(source: OriginalBookSource, path: string) {
  const resource = source.publication?.resources.find(r=>r.path===path);
  const format = resource && kind(resource);
  if (source.format!=='EPUB' || !format || !epubFontChoices(source.publication!.resources).some(r=>r.path===path) ||
      !source.blob.size || source.blob.size>32*1024*1024) throw new Error('Phông không thuộc EPUB được hỗ trợ.');
  const bytes=new Uint8Array(await source.blob.arrayBuffer());
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==source.sha256)
    throw new Error('Nguồn EPUB đã thay đổi.');
  const archive=openEpubArchive(bytes);
  if(archive.has('META-INF/encryption.xml')) throw new Error('Phông mã hóa chưa được hỗ trợ.');
  const font=await archive.read(path,MAX_FONT);
  if(!validFontHeader(font,format)) throw new Error('Tệp phông không hợp lệ hoặc quá lớn.');
  return font.buffer;
}
