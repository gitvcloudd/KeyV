import { animatePaper, type Pose } from './paperMotion';
import { foldAt, freeEdge, turnSlots } from './pageFold';
import { putInk, type Spread } from './pageFaces';
import type { TurnDirection } from './paginationTypes';
import '../styles/reader-turn.css';

function div(className: string) {
  const el = document.createElement('div');
  el.className = className;
  return el;
}

/** Temporary siblings of the live viewport. Never mutate its translation,
 * selection, focus, accessible tree, page numbers or reading position. */
export function turnRenderer(root: HTMLElement, columns: 1 | 2, direction: TurnDirection,
  motion: 'flip' | 'slide', current: Spread, destination: Spread, host?: HTMLElement) {
  const paper = root.parentElement!;
  const rect = paper.getBoundingClientRect();
  const body = root.getBoundingClientRect();
  const width = rect.width / columns;
  const height = rect.height;
  const layer = div('reader-paper-turn');
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.dataset, { motion, direction, progress: 0 });
  const furniture = [...paper.querySelectorAll<HTMLElement>(':scope > .reader-furniture')];
  const restoreTables: (() => void)[] = [];
  const make = (role: string, spread: Spread, page: number, slot: number) => {
    const face = div('reader-turn-face');
    const slice = spread.leaf(page);
    Object.assign(face.dataset, {
      side: columns === 2 && page % 2 === 0 ? 'left' : 'right',
      face: role, page: slice ? page + 1 : 'blank', chapter: spread.key,
    });
    Object.assign(face.style, {
      width: width + 'px', left: width * slot + 'px',
      backgroundSize: columns * 100 + '% 100%', backgroundPosition: page % columns ? 'right' : 'left'
    });
    layer.append(face);
    if (spread.titleSheet) {
      const left = columns === 2 && page === 0;
      const source = root.closest('.reader-book-shell')?.querySelector<HTMLElement>(
        left ? '.reader-colophon' : '.reader-title-page');
      if (source) {
        const copy = source.cloneNode(true) as HTMLElement;
        copy.hidden = false;
        copy.removeAttribute('tabindex');
        copy.removeAttribute('aria-label');
        copy.removeAttribute('aria-keyshortcuts');
        if (left) face.classList.add('inside-board');
        face.append(copy);
        // A hidden title reports zero even when the browser will restore
        // its previous offset when the live sheet becomes visible again.
        const offset = Number(source.dataset.scrollOffset ?? source.scrollTop);
        if (offset) restoreTables.push(() => { copy.scrollTop = offset; });
      }
      return face;
    }
    if (!slice) return face;
    face.dataset.range = JSON.stringify(slice.range);
    restoreTables.push(putInk(face, slice, body.top - rect.top, body.height));
    for (const template of furniture) {
      const bar = div('reader-furniture');
      bar.dataset.position = template.dataset.position;
      const barRect = template.getBoundingClientRect();
      bar.style.top = barRect.top - rect.top + 'px';
      bar.style.height = barRect.height + 'px';
      const row = div('');
      row.dataset.side = face.dataset.side;
      const liveRow = template.querySelector<HTMLElement>('[data-side="' + row.dataset.side + '"]');
      if (liveRow) {
        const measured = getComputedStyle(liveRow);
        row.style.paddingInlineStart = measured.paddingInlineStart;
        row.style.paddingInlineEnd = measured.paddingInlineEnd;
      }
      const runningBook = row.dataset.side === 'left' && template.dataset.book;
      if (template.dataset.heading && (runningBook || !slice.titleVisible || bar.dataset.position !== 'head')) {
        const title = document.createElement('span');
        title.textContent = runningBook || spread.title;
        row.append(title);
      }
      if (template.dataset.numbered) {
        const number = document.createElement('b');
        number.textContent = String(page + 1);
        row.append(number);
      }
      bar.append(row);
      face.append(bar);
    }
    return face;
  };

  let pose: Pose;
  let stop: (() => void) | undefined;
  if (motion === 'slide') {
    for (let i = 0; i < columns; i++) {
      make('front', current, current.first + i, i);
      make('base', destination, destination.first + i, i + direction * columns);
    }
    // The shell clips this layer during a title drag. Moving the clip
    // itself would expose the live title instead of the incoming chapter.
    const track = div('reader-slide-track');
    track.append(...Array.from(layer.children));
    layer.append(track);
    pose = t => [[track, { transform: 'translateX(' + (-direction * t * 100) + '%)' }]];
  } else {
    // Rewind the very same sheet. The revealed left page is not part of
    // the live spread when rewinding, so supply its stationary ink too.
    const rewind = direction < 0;
    if (rewind) [current, destination] = [destination, current];
    const directionOfFold = 1;
    const slot = turnSlots(current.first, destination.first, columns, directionOfFold);
    if ((rewind || current.titleSheet) && columns === 2) make('still', current, current.first, 0);
    make('base', destination, slot.base, slot.side);
    // Both printed faces occupy the same half-plane. A single moving
    // overflow edge cuts them exactly at the fold. Its children rotate
    // in opposite directions so the front stays fixed on the desk.
    const extent = Math.ceil(Math.hypot(width, height));
    const pivot = directionOfFold > 0 ? extent : 0;
    const mask = div('reader-turn-mask');
    Object.assign(mask.style, {
      width: extent + 'px', height: 2 * extent + 'px',
      top: height / 2 - extent + 'px', left: slot.side * width - pivot + 'px',
      transformOrigin: pivot + 'px 50%',
    });
    const front = make('front', current, slot.front, 0);
    // On one leaf the destination is already printed on the desk. Its
    // duplicate on the moving verso used to sweep over the same glyphs.
    const back = columns === 2 ? make('back', destination, slot.back, 0) : div('reader-turn-face');
    back.dataset.face = 'back';
    const cast = div('reader-turn-cast');
    for (const face of [front, cast, back]) {
      Object.assign(face.style, { left: pivot + 'px', top: extent - height / 2 + 'px',
        height: height + 'px', width: width + 'px', transformOrigin:'0 50%' });
      mask.append(face);
    }
    layer.append(mask);
    const curl = div('reader-turn-curl');
    const hinge = div('reader-turn-hinge');
    back.append(curl, hinge);
    const shade = div('reader-turn-shade');
    layer.append(shade);
    shade.style.left = slot.side * width + 'px';
    pose = (progress, corner) => {
      const t = rewind ? 1 - progress : progress;
      // Mirror around the fold, including the width lost to foreshortening.
      // Keep the crease on the lower side for both taps and keyboard turns.
      const grip = columns === 1 ? .74 + .13 * corner : .69 + .09 * corner;
      const { x, angle, lift } = foldAt(width, height, directionOfFold, grip, t);
      const breadth = 1 - .07 * lift;
      const bow = columns === 1 ? .17 * width * lift : 0;
      // Reflect the same projected leaf around its centre, including its shortened width.
      const offset = width * (1 - breadth) / 2 - bow;
      const left = x - width * breadth / 2 - width / 2 - directionOfFold * offset;
      const curled = 'rotate(' + angle + 'rad) translateX(' + left + 'px) scaleX(' + breadth + ')';
      return [
        [mask, { transform: 'translateX(' + x + 'px) rotate(' + angle + 'rad)' }],
        [front, { transform: 'rotate(' + -angle + 'rad) translateX(' + -x + 'px)' }],
        [back, { transform: curled, clipPath: freeEdge(directionOfFold, grip, lift) }],
        [cast, { transform: curled, opacity: lift * .51 }],
        [curl, { opacity: lift }],
        [hinge, { opacity: Math.max(0, (t - .76) / .24) ** 2 * .72 }],
        [shade, { opacity: .48 * lift, transform: 'translateX(' + x + 'px) rotate(' + angle +
          'rad) scaleX(' + (directionOfFold * (.34 + .5 * lift)) + ')' }]
      ];
    };
  }
  (host ?? paper).append(layer);
  restoreTables.forEach(restore => restore());
  return {
    draw(t: number, corner: number) {
      layer.dataset.progress = t.toFixed(4);
      for (const [node, frame] of pose(t, corner)) Object.assign(node.style, frame);
    },
    play(from: number, to: number, corner: number, duration: number) {
      stop = animatePaper(pose, from, to, corner, duration);
      return !!stop;
    },
    clear() { stop?.(); layer.remove(); }
  };
}
