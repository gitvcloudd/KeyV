import { openEpubArchive } from './epubArchive';

export type Archive = ReturnType<typeof openEpubArchive>;
export interface EpubTarget { path: string; fragment: string }
export interface EpubToc { label: string; target?: EpubTarget; children: EpubToc[] }
export interface EpubResource { path: string; mediaType: string; properties: string[] }
export interface EpubPublication {
  version: string; packagePath: string; spine: string[]; toc: EpubToc[];
  resources: EpubResource[];
}
const NS = 'http://www.idpf.org/2007/ops';
export const MAX_EPUB_SPINE = 4096;
export const descendants = (el: Element | Document, name: string) =>
  Array.from(el.getElementsByTagNameNS('*', name));
export const children = (el: Element, name: string) =>
  Array.from(el.children).filter(x => x.localName === name);
export const tokens = (value: string | null) => (value || '').trim().split(/\s+/).filter(Boolean);
export const semantic = (el: Element) => tokens(el.getAttributeNS(NS, 'type') || el.getAttribute('epub:type'));
const error = (s: string) => new Error('EPUB: ' + s);

export function resolveEpubTarget(base: string, href: string): EpubTarget {
  if (/^[a-z][a-z0-9+.-]*:|^\/|[\\?\x00-\x1f]/i.test(href)) throw error('liên kết không phải tài nguyên nội bộ.');
  const hash = href.indexOf('#');
  const path = hash < 0 ? href : href.slice(0, hash);
  const fragment = hash < 0 ? '' : decodeURIComponent(href.slice(hash + 1));
  if (!path) return { path: base, fragment };
  const resolved = base.split('/').slice(0, -1);
  for (const raw of path.split('/')) {
    const part = decodeURIComponent(raw);
    if (/[/:\\\x00-\x1f]/.test(part)) throw error('đường dẫn không hợp lệ.');
    if (!part || part === '.') continue;
    if (part === '..') {
      if (!resolved.length) throw error('đường dẫn vượt gói sách.');
      resolved.pop();
    } else resolved.push(part);
  }
  if (!resolved.length) throw error('đường dẫn trống.');
  return { path: resolved.join('/'), fragment };
}

// EPUB2 exporters may retain the XHTML named non-breaking space even
// when their external DTD is unavailable offline. Resolve this one known
// character locally, without evaluating declarations or touching literal
// text inside comments, CDATA, or processing instructions.
export function normalizeLegacyXhtml(xml: string) {
  return xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|&nbsp;/g,
    token => token === '&nbsp;' ? '&#160;' : token);
}

export async function readEpubXml(archive: Archive, path: string, onBytes?: (size:number)=>void) {
  const bytes = await archive.read(path);
  if (bytes.length > 8 * 1024 * 1024) throw error('XML vượt 8 MiB.');
  return parsePackageXml(bytes,path,onBytes);
}

export function parsePackageXml(bytes:Uint8Array,path:string,onBytes?:(size:number)=>void) {
  onBytes?.(bytes.length);
  const encoding = bytes[0] === 255 && bytes[1] === 254 ? 'utf-16le'
    : bytes[0] === 254 && bytes[1] === 255 ? 'utf-16be' : 'utf-8';
  let xml = new TextDecoder(encoding, {fatal:true}).decode(bytes);
  // Do not resolve DTDs or custom entities. A plain legacy XHTML DOCTYPE
  // is metadata only and can be removed without altering the text.
  if (/<!ENTITY|<!DOCTYPE[^>]*\[/i.test(xml)) throw error('DTD/entity tùy chỉnh chưa được hỗ trợ.');
  xml = xml.replace(/<!DOCTYPE\s+[^>]*>/i, '');
  if (/<!DOCTYPE/i.test(xml)) throw error('DOCTYPE không hợp lệ.');
  if (/\.x?html?$/i.test(path)) xml = normalizeLegacyXhtml(xml);
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.documentElement.localName === 'parsererror' || descendants(doc, 'parsererror').length)
    throw error('XML không hợp lệ: ' + path);
  if (Array.from(doc.getElementsByTagName('*')).some(e => e.hasAttributeNS('http://www.w3.org/XML/1998/namespace','base')))
    throw error('xml:base chưa được hỗ trợ.');
  return doc;
}

type TocBudget = { count: number };
function countToc(budget: TocBudget) {
  if (++budget.count > 4096) throw error('mục lục vượt 4096 mục.');
}
function navTree(list: Element, path: string, budget: TocBudget, depth = 0): EpubToc[] {
  if (depth > 32) throw error('mục lục lồng quá sâu.');
  return children(list, 'li').map(li => {
    countToc(budget);
    const label = Array.from(li.children).find(e => e.localName === 'a' || e.localName === 'span');
    const href = label?.getAttribute('href');
    return { label: label?.textContent?.trim() || '',
      target: href ? resolveEpubTarget(path,href) : undefined,
      children: children(li,'ol').flatMap(x=>navTree(x,path,budget,depth+1)) };
  });
}
function ncxTree(parent: Element, path: string, budget: TocBudget, depth = 0): EpubToc[] {
  if (depth > 32) throw error('mục lục lồng quá sâu.');
  return children(parent,'navPoint').map(p=>{
    countToc(budget);
    const href = children(p,'content')[0]?.getAttribute('src');
    return {label:children(p,'navLabel')[0]?.textContent?.trim() || '',
      target:href ? resolveEpubTarget(path,href) : undefined,children:ncxTree(p,path,budget,depth+1)};
  });
}

export async function inspectEpub(bytes: Uint8Array) {
  const archive=openEpubArchive(bytes);
  if (new TextDecoder().decode(await archive.read('mimetype')) !== 'application/epub+zip') throw error('mimetype không hợp lệ.');
  if (archive.has('META-INF/encryption.xml')) throw error('gói có tài nguyên mã hóa/DRM; chưa hỗ trợ.');
  const container=await readEpubXml(archive,'META-INF/container.xml');
  const roots=descendants(container,'rootfile');
  if (roots.length !== 1) throw error('gói nhiều rendition chưa được hỗ trợ.');
  const root=roots[0].getAttribute('full-path');
  if (!root) throw error('thiếu OPF.');
  const packagePath=resolveEpubTarget('',root).path;
  const opf=await readEpubXml(archive,packagePath);
  const pkg=opf.documentElement;
  if (pkg.localName !== 'package') throw error('OPF không hợp lệ.');
  const version=pkg.getAttribute('version') || '';
  if (!/^[23](?:\.|$)/.test(version)) throw error('phiên bản EPUB chưa được hỗ trợ.');
  const metadata=children(pkg,'metadata')[0], manifest=children(pkg,'manifest')[0], spine=children(pkg,'spine')[0];
  if (!metadata || !manifest || !spine) throw error('thiếu metadata, manifest hoặc spine.');
  if (descendants(metadata,'meta').some(m=>
    (m.getAttribute('property')==='rendition:layout' && m.textContent?.trim()==='pre-paginated') ||
    (m.getAttribute('name')==='fixed-layout' && m.getAttribute('content')==='true')))
    throw error('ấn bản bố cục cố định; chờ renderer P7.');
  const entries=new Map<string,EpubResource>();
  for (const item of children(manifest,'item')) {
    const id=item.getAttribute('id'),href=item.getAttribute('href'),mediaType=item.getAttribute('media-type');
    if (!id || !href || !mediaType || entries.has(id)) throw error('manifest không hợp lệ.');
    const target=resolveEpubTarget(packagePath,href);
    if (target.fragment || !archive.has(target.path)) throw error('thiếu tài nguyên manifest.');
    entries.set(id,{path:target.path, mediaType,properties:tokens(item.getAttribute('properties'))});
  }
  const order=children(spine,'itemref').map(ref=>{
    if (tokens(ref.getAttribute('properties')).includes('rendition:layout-pre-paginated')) throw error('spine bố cục cố định; chờ P7.');
    const item=entries.get(ref.getAttribute('idref') || '');
    if (!item || item.mediaType!=='application/xhtml+xml') throw error('spine không phải XHTML hỗ trợ.');
    return item.path;
  });
  if (!order.length || order.length>MAX_EPUB_SPINE || new Set(order).size!==order.length) throw error('spine trống, trùng hoặc quá '+MAX_EPUB_SPINE+' mục.');
  const resources=[...entries.values()];
  let toc:EpubToc[]=[];
  const budget={count:0};
  const nav=resources.find(x=>x.properties.includes('nav'));
  const ncx=entries.get(spine.getAttribute('toc')||'');
  if (nav) {
    const doc=await readEpubXml(archive,nav.path);
    const section=descendants(doc,'nav').find(x=>semantic(x).includes('toc'));
    if (section) toc=children(section,'ol').flatMap(x=>navTree(x,nav.path,budget));
  } else if (ncx) {
    const doc=await readEpubXml(archive,ncx.path);
    const map=descendants(doc,'navMap')[0];
    if (map) toc=ncxTree(map,ncx.path,budget);
  }
  const coverId=descendants(metadata,'meta').find(m=>m.getAttribute('name')==='cover')?.getAttribute('content');
  const cover=resources.find(r=>r.properties.includes('cover-image')) || entries.get(coverId||'');
  const publication:EpubPublication={version,packagePath,spine:order,toc,resources};
  return {archive,publication,cover,title:descendants(metadata,'title')[0]?.textContent?.trim(),
    author:descendants(metadata,'creator').map(x=>x.textContent?.trim()).filter(Boolean).join(', ')};
}
