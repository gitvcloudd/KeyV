// KVB is untrusted. Unsupported payloads keep their real caption, but never
// become an <img> request. Cap at 8 MiB decoded and check the file signature
// as well as the MIME declaration (including SVG mislabeled as a raster).
export function readerRaster(src?: string) {
  if (!src || src.length > 11_184_848) return;
  const header = /^data:image\/(png|jpeg|gif|webp|avif);base64,/i.exec(src);
  if (!header) return;
  const body = src.slice(header[0].length);
  if (!body || body.length % 4 || !/^[a-z0-9+/]+={0,2}$/i.test(body)) return;
  if (body.length * 3 / 4 - (body.endsWith('==') ? 2 : body.endsWith('=') ? 1 : 0) > 8 * 1024 * 1024) return;
  const prefix = atob(body.slice(0, 32));
  switch (header[1].toLowerCase()) {
    // A truncated PNG can still trigger load and report a natural width.
    // Check the structural sentinels without decoding a multi-MiB buffer.
    case 'png': return prefix.startsWith('\x89PNG\r\n\x1a\n\0\0\0\rIHDR') &&
      atob(body.slice(-20)).endsWith('\0\0\0\0IEND\xaeB\x60\x82') ? src : undefined;
    case 'jpeg': return prefix.startsWith('\xff\xd8\xff') ? src : undefined;
    case 'gif': return /^GIF8[79]a/.test(prefix) ? src : undefined;
    case 'webp': return /^RIFF[\s\S]{4}WEBP/.test(prefix) ? src : undefined;
    case 'avif': return /^.{4}ftypavi[fs]/s.test(prefix) ? src : undefined;
  }
}
