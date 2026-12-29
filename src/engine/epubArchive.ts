// Bounded ZIP reader for the EPUB adapter. No extraction to disk, no network,
// no execution of archive contents. The source Blob remains authoritative.
const MAX_ENTRY = 32 * 1024 * 1024;
const MAX_TOTAL = 128 * 1024 * 1024;
const MAX_ENTRIES = 4096;
const invalid = () => new Error('EPUB: gói ZIP không hợp lệ hoặc chưa được hỗ trợ.');
const decoder = new TextDecoder('utf-8', { fatal: true });
interface Entry { method: number; flags: number; crc: number; packed: number; size: number; offset: number; name: string }
const crcTable = Uint32Array.from({ length: 256 }, (_, x) => {
  for (let i = 0; i < 8; i++) x = (x >>> 1) ^ (x & 1 ? 0xedb88320 : 0);
  return x >>> 0;
});
export function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const b of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ b) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}
function validName(name: string) {
  return !!name && !/[\\:\x00-\x1f]/.test(name) && !name.startsWith('/') &&
    name.split('/').every((part, i, all) => part !== '..' && part !== '.' && (part !== '' || i === all.length - 1));
}

export function openEpubArchive(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (p: number) => view.getUint16(p, true);
  const u32 = (p: number) => view.getUint32(p, true);
  let end = bytes.length - 22;
  for (; end >= Math.max(0, bytes.length - 65557); end--)
    if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length) break;
  if (end < Math.max(0, bytes.length - 65557)) throw invalid();
  const count = u16(end + 10), dirSize = u32(end + 12), dirStart = u32(end + 16);
  if (!count || count > MAX_ENTRIES || u16(end + 4) || u16(end + 6) ||
      u16(end + 8) !== count || dirStart + dirSize !== end) throw invalid();
  const entries = new Map<string, Entry>();
  let p = dirStart, total = 0;
  for (let i = 0; i < count; i++) {
    if (p + 46 > end || u32(p) !== 0x02014b50) throw invalid();
    const flags = u16(p + 8), method = u16(p + 10), crc = u32(p + 16);
    const packed = u32(p + 20), size = u32(p + 24), offset = u32(p + 42);
    const n = u16(p + 28), extra = u16(p + 30), comment = u16(p + 32);
    const next = p + 46 + n + extra + comment;
    // Some valid archives set bit 4 alongside ordinary stored/deflated
    // entries (observed on a real EPUB). Treat it as a producer hint only:
    // the method, local flags, decoded byte count and CRC still must match.
    // Encryption, split volumes, ZIP64 and other flags/methods stay rejected.
    if (next > end || !n || flags & ~0x081e || (method !== 0 && method !== 8) ||
        u16(p + 34) || size > MAX_ENTRY || packed > bytes.length || offset + 30 > dirStart ||
        (method === 0 && packed !== size)) throw invalid();
    const name = decoder.decode(bytes.subarray(p + 46, p + 46 + n));
    if (!validName(name) || entries.has(name)) throw invalid();
    total += size;
    if (total > MAX_TOTAL) throw new Error('EPUB: nội dung giải nén vượt 128 MiB.');
    entries.set(name, { name, method, flags, crc, packed, size, offset });
    p = next;
  }
  if (p !== end) throw invalid();
  const spans: Array<[number, number]> = [];
  const dataOffsets = new Map<string, number>();
  for (const e of entries.values()) {
    const h = e.offset;
    if (u32(h) !== 0x04034b50 || u16(h + 6) !== e.flags || u16(h + 8) !== e.method) throw invalid();
    const n = u16(h + 26), extra = u16(h + 28), start = h + 30 + n + extra;
    if (start + e.packed > dirStart ||
        decoder.decode(bytes.subarray(h + 30, h + 30 + n)) !== e.name) throw invalid();
    if (!(e.flags & 8) && (u32(h + 14) !== e.crc || u32(h + 18) !== e.packed || u32(h + 22) !== e.size)) throw invalid();
    spans.push([h, start + e.packed]);
    dataOffsets.set(e.name, start);
  }
  spans.sort((a, b) => a[0] - b[0]);
  if (spans.some((span, i) => i > 0 && span[0] < spans[i - 1][1])) throw invalid();
  async function read(name: string, limit = MAX_ENTRY): Promise<Uint8Array<ArrayBuffer>> {
    const e = entries.get(name);
    if (!e) throw new Error('EPUB: thiếu tài nguyên ' + name);
    if (e.size > limit) throw new Error('EPUB: tài nguyên vượt giới hạn đọc.');
    const start = dataOffsets.get(name)!;
    const packed = Uint8Array.from(bytes.subarray(start, start + e.packed));
    let result: Uint8Array<ArrayBuffer>;
    if (e.method === 0) result = packed;
    else {
      // The file is already in memory. Avoid an asynchronous Blob read
      // for every chapter and bound input chunks even for large entries.
      let offset = 0;
      const stream = new ReadableStream<Uint8Array<ArrayBuffer>>({
        pull(controller) {
          const end = Math.min(packed.length,offset+16384);
          if (offset<end) controller.enqueue(packed.subarray(offset,end));
          offset = end;
          if (offset===packed.length) controller.close();
        }
      }).pipeThrough(new DecompressionStream('deflate-raw'));
      const reader = stream.getReader();
      result = new Uint8Array(e.size);
      let written = 0;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (written + value.length > e.size) throw invalid();
          result.set(value, written);
          written += value.length;
        }
      } catch (error) {
        await reader.cancel().catch(() => {});
        throw error;
      } finally { reader.releaseLock(); }
      if (written !== e.size) throw invalid();
    }
    if (result.length !== e.size || crc32(result) !== e.crc) throw invalid();
    return result;
  }
  return { names: [...entries.keys()], has: (name: string) => entries.has(name), read };
}
