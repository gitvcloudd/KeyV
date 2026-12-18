import type { LeafSlice } from './pageFaces';
import { lowerBound, pageMap, pointAtOffset } from './pageMap';
import { fragments, revealCell, VisiblePoint } from './textViewport';
import { graphemeStart, TextBlock } from './textAddress';

/** The title and subtitle belong to the edition, never shorten them.
 * When a long opening leaves less than two lines, first reclaim ornamental
 * space. If that is still insufficient, move the whole initial to the next
 * leaf instead of cutting a two-line letter at the page edge. */
function fitOpening(flow: HTMLElement, article: HTMLElement) {
  const heading = flow.querySelector<HTMLElement>('.reader-opening');
  const paragraph = flow.querySelector<HTMLElement>(':scope > [data-reader-block] > .reader-paragraph.has-initial')
    ?? heading?.nextElementSibling?.querySelector<HTMLElement>(':scope > .reader-paragraph');
  if (!paragraph) return;
  heading?.classList.remove('is-compact');
  paragraph.classList.remove('starts-next-leaf', 'inset-initial', 'inline-initial');
  const first = () => paragraph.getClientRects()[0];
  const style = getComputedStyle(article);
  const threshold = parseFloat(style.lineHeight) * 2 - .5;
  const short = () => paragraph.getClientRects().length > 1 && first().height < threshold;
  if (heading) {
    if (short() || first()?.left > heading.getBoundingClientRect().left + .5) heading.classList.add('is-compact');
    if (short()) paragraph.classList.add('starts-next-leaf');
  }
  // A cap aligns to the cap-height, not the top of Vietnamese diacritics.
  // At a column edge reserve room above it on the measured and printed
  // faces alike. Very short leaves keep an inline initial at the chosen size.
  if (!paragraph.classList.contains('has-initial') || !style.getPropertyValue('--reading-initial')) return;
  const leaf = article.getBoundingClientRect();
  const headroom = parseFloat(style.fontSize) * .85;
  if (first()?.top < leaf.top + headroom) {
    paragraph.classList.add(leaf.height >= threshold + headroom + 1 ? 'inset-initial' : 'inline-initial');
  }
}

/** CSS lays out exactly one live chapter. One fragment of the flow wrapper
 * corresponds to one physical leaf. Retain fractional origins, NOT integer
 * scrollWidth or a rounded page width multiplied by the number of turns. */
export function ProsePaginator(root: HTMLElement, article: HTMLElement, source: TextBlock[], columns: 1 | 2) {
  const flow = article.querySelector<HTMLElement>('.reader-page-flow')!;
  fitOpening(flow, article);
  const origin = article.getBoundingClientRect().left;
  const leaves = Array.from(flow.getClientRects()).filter(r => r.width > 0 && r.height > 0);
  if (!leaves.length) return;
  const offsets = leaves.map(r => r.left - origin);
  const opening = flow.querySelector<HTMLElement>('.reader-opening');
  const preface = flow.querySelector<HTMLElement>('.book-preface');
  const title = opening?.querySelector('h1');
  const titleFragments = Array.from(title?.getClientRects() ?? []);
  const hasTitle = (i: number) => !!leaves[i] && titleFragments.some(r =>
    r.left < leaves[i].right && r.right > leaves[i].left);
  const frontFragments = Array.from(preface?.getClientRects() ?? []);
  const isIntro = (i: number) => !!leaves[i] && frontFragments.some(r =>
    r.left < leaves[i].right && r.right > leaves[i].left);
  const gap = parseFloat(getComputedStyle(article).columnGap);
  const blocks = [...flow.querySelectorAll<HTMLElement>('[data-reader-block]')];
  const controls = [...flow.querySelectorAll<HTMLElement>('.reader-note-ref,.reader-table-scroll')];
  const images = [...flow.querySelectorAll<HTMLImageElement>('figure img')];
  const length = source[source.length - 1].start + source[source.length - 1].text.length;
  const ids = new Map(source.map(item => [item.id, item.start]));
  const absolute = (p: VisiblePoint) => (ids.get(p.blockId) ?? 0) + p.offset;
  const left = () => article.getBoundingClientRect().left;
  const cuts = (column: number) => left() + offsets[column] - gap / 2;

  // Ignore margins, decorations and the end caption when counting the last page.
  let final = source.length - 1;
  while (final > 0 && !source[final].text.trim() && !blocks[final].querySelector('figure img')) final--;
  const lastRects = blocks[final].getClientRects();
  const lastX = lastRects[lastRects.length - 1]?.left ?? origin;
  const total = Math.max(1, lowerBound(leaves.length, i => origin + offsets[i] - gap / 2 > lastX));

  function findStart(column: number) {
    const cut = cuts(column);
    // Block boxes are in KVB order even if IDs are not sorted.
    const first = lowerBound(blocks.length, i => {
      const rects = blocks[i].getClientRects();
      return rects[rects.length - 1]?.left >= cut;
    });
    const probe = document.createRange();
    for (let i = first; i < source.length; i++) {
      const item = source[i], block = blocks[i];
      if (!item.text.length) continue;
      if (block.getClientRects()[0]?.left >= cut) return item.start;

      // A split paragraph can contain many styled runs. Only its boundary
      // needs a Range search, never a scan of all glyphs in the book.
      for (const { node, start } of fragments(block)) {
        const isAfter = (j: number) => {
          probe.setStart(node, j);
          probe.setEnd(node, j + 1);
          const rect = probe.getClientRects()[0];
          if (rect) return rect.left >= cut;
          // Collapsed whitespace belongs to the preceding visible fragment.
          probe.setStart(node, 0);
          const rects = probe.getClientRects();
          return rects[rects.length - 1]?.left >= cut;
        };
        if (!isAfter(node.length - 1)) continue;
        const offset = start + lowerBound(node.length, isAfter);
        return item.start + graphemeStart(item.text, offset);
      }
    }
    return length;
  }

  const pages = pageMap(total, columns, length, findStart);
  const find = (p: VisiblePoint) => pages.containing(absolute(p));
  const imageId = (img: HTMLImageElement) => img.closest<HTMLElement>('[data-reader-block]')?.dataset.readerBlock;
  const findImage = (id?: string) => {
    const img = id && images.find(item => imageId(item) === id);
    if (!img) return;
    const x = img.getBoundingClientRect().left;
    const column = lowerBound(total, i => cuts(i) > x) - 1;
    return Math.max(0, Math.floor(column / columns) * columns);
  };
  const render = (first: number, preferred?: VisiblePoint) => {
    const { ranges, ...state } = pages.visible(first);
    const from = ranges[0].from, to = ranges[ranges.length - 1].to;
    const offset = preferred && absolute(preferred);
    const point = preferred && offset !== undefined && offset >= from && offset < to
      ? preferred : from < to ? pointAtOffset(source, from) : undefined;
    root.toggleAttribute('data-front-visible', isIntro(first));
    root.toggleAttribute('data-opening-visible', hasTitle(first));
    root.toggleAttribute('data-opening-right', columns === 2 && hasTitle(first + 1));
    article.style.setProperty('--page-shift', `${-offsets[first]}px`);
    const box = (controls.length || images.length) ? root.getBoundingClientRect() : undefined;
    if (point && controls.length) {
      const block = controls.find(el => el.classList.contains('reader-table-scroll') &&
        el.parentElement?.dataset.readerBlock === point.blockId)?.parentElement;
      if (block) revealCell(block, point.offset);
    }
    const inView = (element: HTMLElement) => {
      const r = element.getBoundingClientRect();
      return !!box && r.right > box.left && r.left < box.right && r.width > 0;
    };
    for (const control of controls) {
      control.tabIndex = inView(control) ? 0 : -1;
      if (control.tabIndex < 0 && control === document.activeElement) root.focus({ preventScroll: true });
    }
    // An illustration can own a leaf without owning a single UTF-16 unit.
    // Keep only a transient visual hint; never invent a text position for it.
    const visibleImage = !point && images.find(inView);
    const image = visibleImage ? imageId(visibleImage) : undefined;
    // Compact geometry and intervals for diagnostics, not a copy of book text.
    Object.assign(root.dataset, {
      pageFirst: state.first, pageLast: state.last, pageTotal: total, pageRanges: JSON.stringify(ranges),
      pageWidth: leaves[0].width, pageGap: gap, pageShift: offsets[first],
      pageStride: offsets[1] ?? leaves[0].width + gap
    });
    return { state, point, image, absolute: point ? (ids.get(point.blockId) ?? 0) + point.offset : from };
  };
  // An ordinary spread start is reproducible from the layout. Only a
  // preferred position *inside* a spread needs a chapter round-trip hint.
  const isInterior = (p: VisiblePoint) => absolute(p) > pages.visible(find(p)).ranges[0].from;
  const leaf = (i: number): LeafSlice | undefined => {
    if (i < 0 || i >= total) return;
    const index = Math.floor(i / columns) * columns;
    return {
      blocks, source, preface, opening, introductory: isIntro(i), titleVisible: hasTitle(i),
      x: left() + offsets[i], margin: gap / 2, width: leaves[i].width, top: root.getBoundingClientRect().top,
      range: pages.visible(index).ranges[i - index],
    };
  };
  return { render, find, findImage, isInterior, leaf, end: pages.end };
}

