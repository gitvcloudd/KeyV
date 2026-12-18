import type { LeafSlice, Spread } from './pageFaces';

// Measure the two live rows once, before creating the moving layer. Keep
// full spread width so percentage insets and the centre seam match exactly.
export function printedRows(paper: HTMLElement, rect: DOMRect, columns: 1 | 2) {
  const rows = Array.from(paper.querySelectorAll<HTMLElement>(':scope > .reader-furniture'), row => {
    const bounds = row.getBoundingClientRect();
    return { row, top: bounds.top - rect.top, height: bounds.height, left: bounds.left - rect.left, width: bounds.width };
  });
  return (face: HTMLElement, spread: Spread, page: number, slice: LeafSlice) => {
    const slot = page % columns;
    for (const {row, top, height, left, width} of rows) {
      const copy = row.cloneNode(false) as HTMLElement;
      copy.classList.add('printed-row');
      Object.assign(copy.style, {
        position: 'absolute', margin: '0', top: top + 'px', height: height + 'px', width: width + 'px',
        left: (left - slot * rect.width / columns) + 'px'
      });
      for (let i = 0; i < columns; i++) {
        const cell = row.children[i].cloneNode(false) as HTMLElement;
        copy.append(cell);
        if (i !== slot) continue;
        const book = !slot && row.dataset.book;
        const hide = (!slot && slice.introductory) ||
          (row.dataset.position === 'head' && slice.titleVisible && !book);
        if (row.dataset.heading && !hide) {
          const title = document.createElement('span');
          title.textContent = book || spread.title;
          cell.append(title);
        }
        if (row.dataset.numbered) {
          const number = document.createElement('b');
          number.textContent = String(page + 1);
          cell.append(number);
        }
      }
      face.append(copy);
    }
  };
}
