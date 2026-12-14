import { putInk, type LeafSlice } from './pageFaces';

// Snapshot only the visible left leaf using the paginator's existing slices.
// No second chapter layout, ids, controls or reading-marker writes.
export function captureCoverInside(root: HTMLElement, leaf: LeafSlice | undefined) {
  if (!leaf) return;
  const paper = root.parentElement!;
  const rect = paper.getBoundingClientRect();
  const face = document.createElement('div');
  face.className = 'reader-cover-inside';
  face.inert = true;
  Object.assign(face.style, { width: rect.width / 2 + 'px', height: rect.height + 'px' });
  const restore = putInk(face, leaf, root.getBoundingClientRect().top - rect.top, root.clientHeight);
  for (const bar of paper.querySelectorAll<HTMLElement>(':scope > .reader-furniture')) {
    const copy = bar.cloneNode(false) as HTMLElement;
    const row = bar.firstElementChild?.cloneNode(true);
    if (!row) continue;
    copy.append(row);
    Object.assign(copy.style, { position: 'absolute', width: '100%',
      top: bar.getBoundingClientRect().top - rect.top + 'px' });
    face.append(copy);
  }
  restore();
  const tables = leaf.blocks.flatMap(block =>
    [...block.querySelectorAll<HTMLElement>('.reader-table-scroll')]).filter(table =>
      [...table.getClientRects()].some(rect => rect.right > leaf.x && rect.left < leaf.x + leaf.width));
  face.querySelectorAll<HTMLElement>('.reader-table-scroll').forEach((copy, index) => {
    copy.dataset.coverScrollLeft = String(tables[index]?.scrollLeft ?? 0);
    copy.dataset.coverScrollTop = String(tables[index]?.scrollTop ?? 0);
  });
  return face;
}

