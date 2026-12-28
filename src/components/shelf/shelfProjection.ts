// Bounds of the same eight corners transformed by the CSS carrier.
// Normalise to the untransformed height, so resize only updates one scale.
export const wrap = (n:number, count:number) => (n % count + count) % count;
export const clamp = (x:number, lo:number, hi:number) => Math.max(lo, Math.min(hi, x));
export const radius = 7;
const radians = Math.PI / 180;

export interface Volume {
  ratio?: number;
  thickness: number;
  height: number;
  hover: number;
}

function bounds(angle:number, tilt:number, thickness:number, ratio:number) {
  const c = Math.cos(angle * radians), s = Math.sin(angle * radians);
  const ct = Math.cos(tilt * radians), st = Math.sin(tilt * radians);
  let left = Infinity, right = -Infinity, bottom = 0;
  for (const x of [-ratio / 2, ratio / 2]) {
    for (const z of [-thickness / 2, thickness / 2]) {
      const ax = x*c + z*s;
      const projection = radius / (radius + x*s - z*c);
      left = Math.min(left, (ax*ct - Math.abs(st)/2) * projection);
      right = Math.max(right, (ax*ct + Math.abs(st)/2) * projection);
      bottom = Math.max(bottom, (ax*st + ct/2) * projection);
    }
  }
  return {left, right, bottom};
}

// One continuous position drives both poses. Neighbours move by their
// projected width, including while reversing a drag or skipping a book.
export function placeVolumes(items: Volume[], pos:number, height:number, width:number,
  depth:number, lean:number, skim:number, reduced:boolean) {
  const n = items.length;
  // Rotate an even ring only when the furthest volume crosses the back.
  const center = n % 2 === 0 ? Math.ceil(pos) : Math.round(pos);
  const reach = Math.max(2, (width / height - .64) / .34);
  const gap = Math.max(1.5, height * .006);
  const count = Math.floor(n / 2);
  const poses = items.map((_, slot) => {
    const order = n >= 9 ? center + slot - count : slot;
    const index = wrap(order, n);
    const book = items[index];
    const offset = order-pos;
    const distance = Math.abs(offset);
    const focus = Math.max(0, 1-distance) ** 1.9 * (1-skim);
    const side = Math.min(1,distance/reach);
    const raised = reduced ? 0 : book.hover;
    const spineAngle = 90 - depth * (offset < 0 ? 3.5 + 4*side : 2 + 2*side);
    const angle = spineAngle*(1-focus) + depth*focus*8 - raised*(1-focus)*6;
    const tilt = depth*(offset/reach * 1.15 - focus*1.1) + lean*.26;
    const base = (.917 + book.height*.042) * (1-depth*(.051 + side*side*.16));
    const ratio = book.ratio ?? 5 / 7;
    const rect = bounds(angle, tilt, book.thickness, ratio);
    const available = Math.min(height * .85, width * .78);
    const size = Math.min(height * (base + (1-base)*focus + raised*.016),
      available / Math.max(ratio, rect.right - rect.left));
    const span = size*(rect.right-rect.left);
    const floor = depth * side*side * height * .079;
    const lift = floor + height * (raised*.059 + focus*depth*.026);
    return {index, order, angle, tilt, size, lift, floor, span,
      x:0, origin:-rect.left*size, y:rect.bottom*size+lift, focus, raised};
  });
  let cursor = 0, anchor = 0;
  for (const p of poses) {
    p.x = cursor;
    anchor += (cursor + p.span/2)*Math.max(0,1-Math.abs(p.order-pos));
    cursor += p.span + gap;
  }
  if (n < 9) {
    const total = cursor-gap;
    anchor = total <= width ? total/2 : clamp(anchor,width/2,total-width/2);
  }
  for (const p of poses) p.x += width/2 - anchor;
  return poses;
}
