import { foldAt, turnSlots } from './pageFold';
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
  motion: 'flip' | 'slide', current: Spread, destination: Spread) {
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
      face: role, page: slice ? page + 1 : 'blank', chapter: spread.key,
    });
    Object.assign(face.style, {
      width: width + 'px', left: width * slot + 'px',
      backgroundSize: columns * 100 + '% 100%', backgroundPosition: page % columns ? 'right' : 'left'
    });
    layer.append(face);
    if (!slice) return face;
    face.dataset.range = JSON.stringify(slice.range);
    restoreTables.push(putInk(face, slice, body.top - rect.top, body.height));
    for (const template of furniture) {
      const bar = div('reader-furniture');
      bar.dataset.position = template.dataset.position;
      bar.style.top = template.getBoundingClientRect().top - rect.top + 'px';
      const row = div('');
      if (template.querySelector('span') && (page || !slice.opening?.querySelector('h1') || bar.dataset.position !== 'head')) {
        const title = document.createElement('span');
        title.textContent = spread.title;
        row.append(title);
      }
      if (template.querySelector('b')) {
        const number = document.createElement('b');
        number.textContent = String(page + 1);
        row.append(number);
      }
      bar.append(row);
      face.append(bar);
    }
    return face;
  };

  let paint: (progress: number, corner: number) => void;
  if (motion === 'slide') {
    for (let i = 0; i < columns; i++) {
      make('front', current, current.first + i, i);
      make('base', destination, destination.first + i, i + direction * columns);
    }
    paint = t => { layer.style.transform = 'translateX(' + (-direction * t * 100) + '%)'; };
  } else {
    const slot = turnSlots(current.first, destination.first, columns, direction);
    make('base', destination, slot.base, slot.side);
    const front = make('front', current, slot.front, slot.side);
    const back = make('back', destination, slot.back, slot.side);
    // Cast a shadow from the clipped silhouette, not a rectangular
    // element. It fades to zero in both settled positions.
    const cast = div('reader-turn-cast');
    cast.append(back);
    layer.append(cast);
    const shade = div('reader-turn-shade');
    layer.append(shade);
    shade.style.left = slot.side * width + 'px';
    const edge = direction === 1 ? '0%' : '100%';
    paint = (t, corner) => {
      const { top, bottom, x, matrix, angle, lift } = foldAt(width, height, direction, corner, t);
      // The actual visible polygon and the moving highlight share a crease.
      const clip = (a: number, b: number) =>
        'polygon(' + edge + ' 0,' + a + 'px 0,' + b + 'px 100%,' + edge + ' 100%)';
      front.style.clipPath = clip(top, bottom);
      back.style.clipPath = clip(width - top, width - bottom);
      back.style.transform = 'matrix(' + matrix.join(',') + ')';
      const blur = lift * (columns === 1 ? 1.5 : .65);
      back.style.setProperty('--turn-blur', blur + 'px');
      back.style.setProperty('--turn-fade', String(1 - lift * (columns === 1 ? .79 : .3)));
      cast.style.filter = 'drop-shadow(' + -direction * 3 + 'px 1px 5px rgb(10 13 22 / ' + (.27 * lift) + '))';
      shade.style.opacity = String(lift);
      shade.style.transform = 'translateX(' + x + 'px) rotate(' + angle + 'rad) scaleX(' + direction + ')';
    };
  }
  paper.append(layer);
  restoreTables.forEach(restore => restore());
  return {
    draw(t: number, corner: number) {
      layer.dataset.progress = t.toFixed(4);
      paint(t, corner);
    },
    clear() { layer.remove(); }
  };
}
