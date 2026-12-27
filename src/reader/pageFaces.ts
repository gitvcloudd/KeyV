import { lowerBound, type PageSpan } from './pageMap';
import { fragments } from './textViewport';
import type { TextBlock } from './textAddress';

/** Only the boxes on one physical page, in the geometry already measured
 * by CSS columns. Do not lay out a second copy of the running chapter.
 * Never carry ids, controls or reader source markers into the visual plane. */
export type LeafSlice = {
  blocks: HTMLElement[]; source: TextBlock[]; range: PageSpan;
  introductory?: boolean; preface?: HTMLElement | null; opening?: HTMLElement | null; titleVisible?: boolean; x: number; width: number; top: number; margin: number;
};

function overlap(el: HTMLElement, { x, width }: LeafSlice) {
  return Array.from(el.getClientRects()).find(r => r.right > x && r.left < x + width);
}

/** Preserve nested run styles even when a whole column starts and ends
 * in the same text node. The enclosing intervals come from the paginator's
 * grapheme-aligned boundaries, not a proportional slice of a paragraph. */
function sliceRun(el: HTMLElement, leaf: LeafSlice, item: TextBlock) {
  const { from, to } = leaf.range;
  const starts = new Map(fragments(el).map(({ node, start }) => [node, start + item.start]));
  const copy = (parent: HTMLElement) => {
    const result = parent.cloneNode(false) as HTMLElement;
    for (const child of parent.childNodes) {
      if (child instanceof Text) {
        const start = starts.get(child);
        if (start === undefined) continue;
        const text = child.data.slice(Math.max(0, from - start), Math.max(0, to - start));
        if (text) result.append(text);
      } else if (child instanceof HTMLElement && overlap(child, leaf)) {
        result.append(copy(child));
      }
    }
    return result;
  };
  return copy(el);
}

export function putInk(face: HTMLElement, leaf: LeafSlice, top: number, height: number) {
  const ink = document.createElement('div');
  ink.className = 'reader-turn-ink';
  Object.assign(ink.style, { top: top + 'px', height: height + 'px' });
  const sheet = document.createElement('div');
  sheet.className = 'reader-prose';
  ink.append(sheet);
  face.append(ink);
  const scrolls: (() => void)[] = [];

  const put = (el: HTMLElement, item?: TextBlock) => {
    const r = overlap(el, leaf);
    if (!r) return;
    const split = el.getClientRects().length > 1;
    const node = split && item ? sliceRun(el, leaf, item) : el.cloneNode(true) as HTMLElement;
    const style = getComputedStyle(el);
    // Preserve the measured typography instead of inheriting a differently
    // sized heading or line spacing from the temporary face.
    Object.assign(node.style, {
      fontFamily: style.fontFamily, fontSize: style.fontSize,
      fontWeight: style.fontWeight, lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing, wordSpacing: style.wordSpacing,
      textAlign: style.textAlign, textWrap: style.textWrap,
      paddingBlockStart: split && item && leaf.range.from>item.start ? '0px' : style.paddingBlockStart,
      paddingBlockEnd: split && item && leaf.range.to<item.start+item.text.length ? '0px' : style.paddingBlockEnd,
      textIndent: split && item && leaf.range.from > item.start ? '0px' : style.textIndent,
      position: 'absolute', margin: '0', left: r.left - leaf.x + leaf.margin + 'px',
      top: r.top - leaf.top + 'px', width: r.width + 'px'
    });
    if (split && item && leaf.range.from > item.start) {
      node.classList.remove('has-initial', 'epub-initial', 'is-indented', 'inset-initial', 'inline-initial');
    }
    if (split && item && leaf.range.to < item.start + item.text.length && style.textAlign === 'justify') {
      node.style.textAlignLast = 'justify';
    }
    // Temporary faces clone the child without its semantic wrapper.
    // Carry only the paint, never source addresses or a second initial.
    const parent=el.parentElement;
    if(parent?.hasAttribute('data-source-band') ||
      (parent?.hasAttribute('data-source-initial') && item && leaf.range.from<=item.start)) {
      const scope=document.createElement('div');
      scope.style.display='contents';
      for(const attr of ['data-source-band','data-source-initial']) {
        if(parent.hasAttribute(attr)) scope.setAttribute(attr,'true');
      }
      for(const name of ['--edition-bg','--edition-ink','--edition-size','--edition-align']) {
        scope.style.setProperty(name,parent.style.getPropertyValue(name));
      }
      scope.append(node);
      sheet.append(scope);
    } else sheet.append(node);
    if (el.classList.contains('reader-table-scroll')) {
      scrolls.push(() => { node.scrollLeft = el.scrollLeft; node.scrollTop = el.scrollTop; });
    }
  };
  for (const opening of [leaf.preface, leaf.opening]) {
    if (!opening) continue;
    const boxes = Array.from(opening.getClientRects());
    const part = boxes.findIndex(r => r.right > leaf.x && r.left < leaf.x + leaf.width);
    if (boxes.length < 2) put(opening);
    else if (part >= 0) {
      // An exceptionally long title spans multiple columns. Recreate its
      // measured fragments, not the entire heading repeated on each face.
      const window = document.createElement('div');
      const columns = document.createElement('div');
      Object.assign(window.style, { position: 'absolute', left: leaf.margin + 'px',
        top: boxes[0].top - leaf.top + 'px', width: leaf.width + 'px', height: boxes[0].height + 'px', overflow: 'clip' });
      Object.assign(columns.style, { columnCount: '1', columnFill: 'auto', columnGap: '0',
        height: '100%', transform: 'translateX(' + -100 * part + '%)' });
      columns.append(opening.cloneNode(true));
      window.append(columns);
      sheet.append(window);
    }
  }
  const { blocks } = leaf;
  const start = lowerBound(blocks.length, i => {
    const boxes = blocks[i].getClientRects();
    return boxes[boxes.length - 1]?.right > leaf.x;
  });
  for (let i = start; i < blocks.length; i++) {
    const wrapper = blocks[i];
    if (wrapper.getClientRects()[0]?.left >= leaf.x + leaf.width) break;
    const child = wrapper.firstElementChild;
    if (child instanceof HTMLElement) put(child, leaf.source[i]);
  }
  for (const el of sheet.querySelectorAll('[id]')) el.removeAttribute('id');
  for (const el of sheet.querySelectorAll<HTMLElement>('button,[tabindex]')) el.tabIndex = -1;
  return () => scrolls.forEach(apply => apply());
}

export type Spread = {
  titleSheet?: boolean;
  key: string; title: string; first: number;
  leaf: (index: number) => LeafSlice | undefined;
};
