export interface FlightGeometry {
  fromRect: DOMRect;
  anchorRect: DOMRect;
  isMobile: boolean;
  spinePx: number;
  width: number;
  height: number;
  scrollX0: number;
  scrollY0: number;
}

const PERSPECTIVE_D = 1400;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function cubicBezierPoint(p0: number, p1: number, p2: number, p3: number, u: number): number {
  const m = 1 - u;
  return m * m * m * p0 + 3 * m * m * u * p1 + 3 * m * u * u * p2 + u * u * u * p3;
}

function springGlideEase(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.22;
  const y1 = 1.0;
  const x2 = 0.36;
  const y2 = 1.0;
  let s = t;
  for (let i = 0; i < 6; i++) {
    const m = 1 - s;
    const x = 3 * m * m * s * x1 + 3 * m * s * s * x2 + s * s * s;
    const dx = 3 * m * m * x1 + 6 * m * s * (x2 - x1) + 3 * s * s * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    s -= (x - t) / dx;
    if (s < 0) s = 0;
    if (s > 1) s = 1;
  }
  const m = 1 - s;
  return 3 * m * m * s * y1 + 3 * m * s * s * y2 + s * s * s;
}

function smoothStepRange(t: number, t0: number, t1: number): number {
  if (t <= t0) return 0;
  if (t >= t1) return 1;
  const u = (t - t0) / (t1 - t0);
  return u * u * (3 - 2 * u);
}

/**
 * Exact 1:1 un-scaled 3D rigid-body transform (`scale = 1, 1, 1` ALWAYS!)
 * Includes live `window.scrollY - scrollY0` compensation so scrolling mid-flight never causes landing drift!
 */
export function composeBook3DTransform(
  x: number,
  y: number,
  worldZ: number,
  rx: number,
  ry: number,
  rz: number
): string {
  return (
    `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0px) ` +
    `perspective(${PERSPECTIVE_D}px) ` +
    `translateZ(${worldZ.toFixed(2)}px) ` +
    `rotateX(${rx.toFixed(2)}deg) ` +
    `rotateY(${ry.toFixed(2)}deg) ` +
    `rotateZ(${rz.toFixed(2)}deg)`
  );
}

export function animatePullToLectern(
  node: HTMLElement,
  geom: FlightGeometry,
  onMidpoint: () => void,
  onComplete: () => void
): () => void {
  if (prefersReducedMotion()) {
    onMidpoint();
    onComplete();
    return () => {};
  }

  const { fromRect, anchorRect, isMobile, width: Wc, height: Hc, scrollX0, scrollY0 } = geom;
  const h0 = fromRect.height;

  const cx0 = fromRect.left + fromRect.width * 0.5;
  const cy0 = fromRect.top + h0 * 0.5;
  const cxEnd = anchorRect.left + Wc * 0.5;
  const cyEnd = anchorRect.top + Hc * 0.5;

  const liftSlot = isMobile ? 54 : 84;
  const p1x = cx0;
  const p1y = cy0 - liftSlot;
  const p2x = isMobile ? cxEnd + (cx0 - cxEnd) * 0.25 : cxEnd - 44;
  const p2y = Math.min(cy0 - liftSlot * 0.45, cyEnd - (isMobile ? 24 : 38));

  const wz0 = -Wc * 0.5;
  const wzEnd = 16;

  node.style.height = `${h0.toFixed(2)}px`;
  node.style.transform = composeBook3DTransform(cx0 - Wc * 0.5, cy0 - h0 * 0.5, wz0, 0, 90, 0);

  let rafId = 0;
  let midpointFired = false;
  const dur = 720;
  const tStart = performance.now();

  const tick = (now: number) => {
    const raw = Math.min(1, (now - tStart) / dur);
    const u = springGlideEase(raw);

    const dScrollX = (typeof window !== 'undefined' ? window.scrollX : 0) - scrollX0;
    const dScrollY = (typeof window !== 'undefined' ? window.scrollY : 0) - scrollY0;

    const centerX = cubicBezierPoint(cx0, p1x, p2x, cxEnd, u) - dScrollX;
    const centerY = cubicBezierPoint(cy0, p1y, p2y, cyEnd, u) - dScrollY;

    const unfoldU = smoothStepRange(u, 0.14, 0.96);
    const arcBell = Math.sin(u * Math.PI);

    const curH = h0 + (Hc - h0) * unfoldU;
    const rx = 12 * unfoldU + 3 * arcBell;
    const ry = 90 + (-18 - 90) * unfoldU;
    const rz = 2.5 * unfoldU - 1.2 * arcBell;
    const wz = wz0 + (wzEnd - wz0) * unfoldU + 20 * arcBell;

    node.style.height = `${curH.toFixed(2)}px`;
    node.style.transform = composeBook3DTransform(
      centerX - Wc * 0.5,
      centerY - curH * 0.5,
      wz,
      rx,
      ry,
      rz
    );

    if (!midpointFired && raw >= 0.48) {
      midpointFired = true;
      onMidpoint();
    }

    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      onComplete();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}

export function animateReturnToShelf(
  node: HTMLElement,
  geom: FlightGeometry,
  onComplete: () => void
): () => void {
  if (prefersReducedMotion()) {
    onComplete();
    return () => {};
  }

  const { fromRect: targetSpineRect, anchorRect, isMobile, width: Wc, height: Hc, scrollX0, scrollY0 } = geom;
  const hEnd = targetSpineRect.height;

  const cxStart = anchorRect.left + Wc * 0.5;
  const cyStart = anchorRect.top + Hc * 0.5;
  const cxEnd = targetSpineRect.left + targetSpineRect.width * 0.5;
  const cyEnd = targetSpineRect.top + hEnd * 0.5;

  const liftSlot = isMobile ? 52 : 80;
  const p1x = isMobile ? cxStart + (cxEnd - cxStart) * 0.24 : cxStart - 38;
  const p1y = Math.min(cyStart - (isMobile ? 22 : 36), cyEnd - liftSlot * 0.45);
  const p2x = cxEnd;
  const p2y = cyEnd - liftSlot;

  const wzStart = 16;
  const wzEnd = -Wc * 0.5;

  node.style.height = `${Hc.toFixed(2)}px`;
  node.style.transform = composeBook3DTransform(
    cxStart - Wc * 0.5,
    cyStart - Hc * 0.5,
    wzStart,
    12,
    -18,
    2.5
  );

  let rafId = 0;
  const dur = 680;
  const tStart = performance.now();

  const tick = (now: number) => {
    const raw = Math.min(1, (now - tStart) / dur);
    const u = springGlideEase(raw);

    const dScrollX = (typeof window !== 'undefined' ? window.scrollX : 0) - scrollX0;
    const dScrollY = (typeof window !== 'undefined' ? window.scrollY : 0) - scrollY0;

    const centerX = cubicBezierPoint(cxStart, p1x, p2x, cxEnd, u) - dScrollX;
    const centerY = cubicBezierPoint(cyStart, p1y, p2y, cyEnd, u) - dScrollY;

    const foldU = smoothStepRange(u, 0.03, 0.76);
    const curH = Hc + (hEnd - Hc) * foldU;
    const rx = 12 * (1 - foldU);
    const ry = -18 + (90 - -18) * foldU;
    const rz = 2.5 * (1 - foldU);
    const wz = wzStart + (wzEnd - wzStart) * foldU;

    node.style.height = `${curH.toFixed(2)}px`;
    node.style.transform = composeBook3DTransform(
      centerX - Wc * 0.5,
      centerY - curH * 0.5,
      wz,
      rx,
      ry,
      rz
    );

    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      onComplete();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}
