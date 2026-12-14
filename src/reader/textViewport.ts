import { sourceGlyph, TextBlock, TextPoint } from './textAddress';

type Fragment = { node: Text; start: number };
type CaretDocument = Document & {
  caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
};
export type VisiblePoint = TextPoint & { top: number };

/** Map only the mounted block being measured. The source may be split across
 * styled runs, table cells or verse lines. Ignore non-source decorations. */
export function fragments(block: HTMLElement): Fragment[] {
  const result: Fragment[] = [];
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let next = 0;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const node = n as Text;
    const element = node.parentElement;
    // An inert staging ancestor hides the whole neighbouring page from
    // assistive technology, not its source from the column measurer.
    const decoration = element?.closest('rt,rp,[data-reader-decoration],[aria-hidden=true]');
    if (!node.length || (decoration && block.contains(decoration))) continue;
    const start = Number(element?.dataset.sourceStart ?? next);
    result.push({ node, start });
    next = start + node.length;
  }
  return result;
}

// A grapheme may continue in the next styled run (e.g. a combining mark).
// Use its full extent for both durable capture and subsequent restoration.
function glyphAt(parts: Fragment[], text: string, candidate: number) {
  const glyph = sourceGlyph(text, candidate);
  if (!glyph) return;
  const first = parts.find(p => p.start <= glyph.start && p.start + p.node.length > glyph.start);
  const last = parts.find(p => p.start < glyph.end && p.start + p.node.length >= glyph.end);
  if (!first || !last) return;
  const range = document.createRange();
  range.setStart(first.node, glyph.start - first.start);
  range.setEnd(last.node, glyph.end - last.start);
  return { offset: glyph.start, rect: range.getBoundingClientRect() };
}

/** The text address can point inside a table's own overflow viewport.
 * Reveal the cell there before aligning the chapter. Never scroll ancestors
 * via scrollIntoView(), which could additionally move the page or toolbar. */
export function revealCell(block: HTMLElement, offset: number) {
  const table = block.querySelector<HTMLElement>('.reader-table-scroll');
  if (!table) return;
  for (const cell of table.querySelectorAll('td')) {
    const index = offset - Number(cell.dataset.sourceStart);
    if (index < 0) return;
    const text = cell.firstChild;
    if (!(text instanceof Text) || index >= text.length) continue;
    const box = table.getBoundingClientRect(), rect = cell.getBoundingClientRect();
    const glyph = glyphAt([{ node: text, start: 0 }], text.data, index)?.rect;
    const x = glyph && rect.width > table.clientWidth ? glyph : rect;
    const y = glyph && rect.height > table.clientHeight ? glyph : rect;
    const dx = x.left < box.left ? x.left - box.left - 1 : Math.max(0, x.right - box.left - table.clientWidth + 1);
    const dy = y.top < box.top ? y.top - box.top - 1 : Math.max(0, y.bottom - box.top - table.clientHeight + 1);
    if (dx) table.scrollLeft += dx;
    if (dy) table.scrollTop += dy;
    return;
  }
}

function pointAt(parts: Fragment[], x: number, y: number) {
  const doc = document as CaretDocument;
  const caret = doc.caretPositionFromPoint?.(x, y);
  const legacy = !caret && doc.caretRangeFromPoint?.(x, y);
  const node = caret?.offsetNode || (legacy && legacy.startContainer);
  const part = parts.find(p => p.node === node);
  if (!part) return;
  const i = caret?.offset ?? (legacy ? legacy.startOffset : 0);
  return part.start + Math.min(i, part.node.length - 1);
}

function firstBlock(blocks: HTMLElement[], y: number) {
  let lo = 0, hi = blocks.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (blocks[mid].getBoundingClientRect().bottom <= y) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function firstGlyph(block: HTMLElement, text: string, box: DOMRect, lineHeight: number) {
  const parts = fragments(block);
  const measure = (candidate: number) => {
    const result = glyphAt(parts, text, candidate);
    if (!result) return;
    const { rect, offset } = result;
    if (rect.width && rect.top >= box.top && rect.bottom <= box.bottom &&
        rect.right > box.left && rect.left < box.right) return { offset, top: rect.top - box.top };
  };

  const bounds = block.getBoundingClientRect();
  const near = pointAt(parts, bounds.left + 2, box.top + lineHeight / 2);
  if (near !== undefined) {
    const hit = measure(near);
    if (hit && hit.top < lineHeight) return hit;
  }
  // The caret may be in a margin, a clipped line or a decoration. Binary
  // search in the rendered text node instead of scanning a long paragraph.
  for (const part of parts) {
    let lo = part.start, hi = part.start + part.node.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      // Collapsed probes are transient geometry, not saved addresses.
      const probe = document.createRange();
      probe.setStart(part.node, mid - part.start);
      probe.collapse(true);
      if (probe.getBoundingClientRect().top < box.top) lo = mid + 1;
      else hi = mid;
    }
    const end = part.start + part.node.length;
    while (lo < end && /\s/u.test(text[lo])) lo++;
    if (lo < end) {
      const hit = measure(lo);
      if (hit) return hit;
    }
  }
}

export function textViewport(root: HTMLElement, source: TextBlock[]) {
  const blocks = [...root.querySelectorAll<HTMLElement>('[data-reader-block]')];
  const byId = new Map(source.map((item, i) => [item.id, { item, block: blocks[i] }]));

  function capture(lineHeight: number) {
    const box = root.getBoundingClientRect();
    for (let i = firstBlock(blocks, box.top); i < blocks.length; i++) {
      if (blocks[i].getBoundingClientRect().top >= box.bottom) break;
      const item = source[i];
      if (!item.text) continue;
      const glyph = firstGlyph(blocks[i], item.text, box, lineHeight);
      if (glyph) return { point: { blockId: item.id, ...glyph }, absolute: item.start + glyph.offset };
    }
  }

  function restore(anchor: VisiblePoint) {
    const target = byId.get(anchor.blockId);
    if (!target?.block) return;
    revealCell(target.block, anchor.offset);
    const glyph = glyphAt(fragments(target.block), target.item.text, anchor.offset);
    const rect = glyph?.rect || target.block.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const top = Math.max(1, Math.min(anchor.top, box.height - rect.height - 1));
    // scrollTop is clamped by the browser at either end. Do not recapture a
    // different glyph on that account; a later resize may free up more space.
    root.scrollTop += rect.top - box.top - top;
  }

  // At a clamped chapter edge, the user's saved point can be many lines
  // below the first visible glyph. Reuse it only if it is still fully visible.
  function visible(anchor: VisiblePoint) {
    const target = byId.get(anchor.blockId);
    if (!target?.block) return;
    const glyph = glyphAt(fragments(target.block), target.item.text, anchor.offset);
    if (!glyph || glyph.offset !== anchor.offset) return;
    const r = glyph.rect, box = root.getBoundingClientRect();
    if (!r.width || r.top < box.top || r.bottom > box.bottom || r.left < box.left || r.right > box.right) return;
    return { point: { ...anchor, top: r.top - box.top }, absolute: target.item.start + anchor.offset };
  }

  function fitEdges() {
    const box = root.getBoundingClientRect();
    if (!box.height) return;
    let top = 0, bottom = 0;
    let first = box.height, last = box.height;
    for (const edge of [box.top, box.bottom]) {
      const block = blocks[firstBlock(blocks, edge)];
      if (!block || block.getBoundingClientRect().top >= edge || block.querySelector('table,figure')) continue;
      const range = document.createRange();
      for (const { node } of fragments(block)) {
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) {
          if (!line.width || line.height > box.height / 3) continue;
          // Font boxes can overlap at tight leading. The rectangle of the
          // cropped row must never mask the next complete row's diacritics.
          if (line.top >= box.top && line.bottom <= box.bottom) {
            first = Math.min(first, line.top - box.top);
            last = Math.min(last, box.bottom - line.bottom);
            continue;
          }
          if (line.top >= edge || line.bottom <= edge) continue;
          if (edge === box.top) top = Math.max(top, line.bottom - edge);
          else bottom = Math.max(bottom, edge - line.top);
        }
      }
    }
    // At tight leading the overlap is shared whitespace. Split that band
    // rather than putting a whole extra row of pixels on either line.
    const inset = (partial: number, full: number) => partial > full
      ? Math.floor((partial + full) / 2) : Math.ceil(partial);
    top = inset(top, first);
    bottom = inset(bottom, last);
    root.style.clipPath = top || bottom ? `inset(${top}px 0 ${bottom}px)` : '';
  }

  return { capture, restore, visible, fitEdges };
}
