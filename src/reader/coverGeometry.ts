export const COVER_DURATION_MS = 650;
export const COVER_STRIPS = 32;

const ridgeHeight = (width: number) => Math.min(14, width * .044);

// The chapter can use almost the whole phone. Keep the turning leaf inside
// the available space without moving the page or changing the reader's anchor.
export function coverProjection(width: number, height: number, progress: number,
  hard: boolean, chapterGap?: number, fullHeight = false) {
  const normal = Math.max(2400, width * 12, height * 10);
  if (chapterGap === undefined || !height || !width) return { distance: normal, scaleY: 1 };
  const half = fullHeight ? height / 2 : Math.min(height / 2, width * .7);
  const limit = height / 2 + chapterGap - .5;
  const depth = width + 8;
  // Bound perspective magnification at full lift, including the hard rim.
  const clearance = Math.max(.5, limit - half - (hard ? 4.5 : 1));
  const distance = Math.max(normal, depth * limit / clearance);
  const wave = Math.sin(progress * Math.PI);
  const ridge = 1.06 * ridgeHeight(width) * wave ** 2;
  const scaleY = hard ? 1 : Math.min(1, limit * (1 - depth * wave / distance) / (half + ridge));
  return { distance, scaleY };
}

// Compact: the hinge clips the first part of the cylinder. Let the free edge
// follow a little later and raise a shallow ridge through the visible sheet.
// Adjacent strips share both the height and the light at every seam.
function paperJoint(u: number, width: number, flex: number, progress: number) {
  const lift = -ridgeHeight(width) * flex * u * (1-u) * (1.5 + 4.5*u);
  const peak = .58 + .44 * progress;
  const light = flex * (.245 * Math.exp(-(((u - peak) / .16) ** 2)) - .46*(1-u)**2 - .16*u**4);
  return { lift, light };
}

export function coverStripPose(index: number, width: number, progress: number, compact = false) {
  const u = index / COVER_STRIPS;
  if (progress <= 0 || progress >= 1) {
    const open = progress >= 1;
    return { x: (open ? -width : width) * u, z: 0, degrees: open ? -180 : 0, scaleX: 1, shade: 0,
      y: 0, shear: 0, lightStart: 0, lightEnd: 0 };
  }
  // Integrate a circular arc along the original sheet length. The free edge
  // trails the hinge, so the printed face bends gradually over the whole turn.
  const turn = Math.PI * progress;
  const flex = Math.sin(turn) ** 2 * (compact ? 1 : .93);
  const angle = turn - ((compact ? .21 : .16) * flex);
  const bend = 1.94 * Math.sin(turn);
  const sinc = (a:number) => Math.abs(a)<1e-6 ? 1 : Math.sin(a)/a;
  const chord = width*u*sinc(bend*u/2);
  const center = angle + bend*(1-u)/2;
  const strip = angle + bend*(.5-u-.5/COVER_STRIPS);
  const start = paperJoint(u, width, flex, progress);
  const end = paperJoint(u + 1 / COVER_STRIPS, width, flex, progress);
  return {
    x: chord*Math.cos(center),
    z: chord*Math.sin(center),
    y: start.lift,
    shear: width ? Math.atan((end.lift-start.lift)*COVER_STRIPS/width) : 0,
    lightStart: start.light,
    lightEnd: end.light,
    degrees: -strip*180/Math.PI,
    scaleX: sinc(bend/(2*COVER_STRIPS)),
    shade: .35*Math.sin(strip)**2
  };
}
