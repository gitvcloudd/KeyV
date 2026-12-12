export const COVER_DURATION_MS = 650;
export const COVER_STRIPS = 32;

export function coverStripPose(index: number, width: number, progress: number) {
  const u = index / COVER_STRIPS;
  if (progress <= 0 || progress >= 1) {
    const open = progress >= 1;
    return { x: (open ? -width : width) * u, z: 0, degrees: open ? -180 : 0, scaleX: 1, shade: 0 };
  }
  // Integrate a circular arc along the original sheet length. The free edge
  // trails the hinge, so the printed face bends gradually over the whole turn.
  const angle = Math.PI * progress;
  const bend = 1.94 * Math.sin(angle);
  const sinc = (a:number) => Math.abs(a)<1e-6 ? 1 : Math.sin(a)/a;
  const chord = width*u*sinc(bend*u/2);
  const center = angle + bend*(1-u)/2;
  const strip = angle + bend*(.5-u-.5/COVER_STRIPS);
  return {
    x: chord*Math.cos(center),
    z: chord*Math.sin(center),
    degrees: -strip*180/Math.PI,
    scaleX: sinc(bend/(2*COVER_STRIPS)),
    shade: .35*Math.sin(strip)**2
  };
}
