// A drag samples a single pose. An automatic turn gives those same transforms
// to the browser in advance, leaving the UI thread free during the sweep.
type Frame = { transform?: string; opacity?: number; clipPath?: string };
export type Pose = (t: number, corner: number) => [HTMLElement, Frame][];

export function animatePaper(pose: Pose, from: number, to: number, corner: number, duration: number, complete?: () => void) {
  const running: Animation[] = [];
  const stop = () => running.splice(0).forEach(effect => effect.cancel());
  if (typeof Element.prototype.animate !== 'function' || document.timeline?.currentTime == null) return;
  const frames = new Map<HTMLElement, Frame[]>();
  const steps = Math.max(3, Math.ceil(duration / 10));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = from + (to - from) * u * u * (3 - 2 * u);
    for (const [node, frame] of pose(t, corner)) {
      if (!frames.has(node)) frames.set(node, []);
      frames.get(node)!.push(frame);
    }
  }
  try {
    // Let the document start the batch on its next animation frame.
    // Backdating to JS time skips part of the fold after a slow layout.
    for (const [node, samples] of frames) {
      const animation = node.animate(samples, { duration, fill: 'both', easing: 'linear' });
      running.push(animation);
    }
    // Finish the transaction with the actual fold, even if initial paint
    // took more than one frame. Cancellation never fires this callback.
    if (complete) running[0].addEventListener('finish', complete, {once:true});
    return stop;
  } catch {
    stop(); // Older WebViews still get the frame-by-frame renderer.
  }
}
