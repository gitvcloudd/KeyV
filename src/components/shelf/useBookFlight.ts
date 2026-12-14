import { useRef, useLayoutEffect, type RefObject } from 'react';

let flightId = 0;

function isolateCoverIds(copy: HTMLElement) {
  const prefix = 'shelf-flight-' + ++flightId + '-';
  const ids = new Map<string, string>();
  for (const node of copy.querySelectorAll('[id]')) {
    ids.set(node.id, prefix + node.id);
    node.id = prefix + node.id;
  }
  for (const node of copy.querySelectorAll('*')) {
    for (const { name, value } of [...node.attributes]) {
      const revised = value.replace(/url\(#([^)]*)\)/g, (original, id) =>
        ids.has(id) ? 'url(#' + ids.get(id) + ')' : original);
      if (revised !== value) node.setAttribute(name, revised);
    }
  }
}

// The interactive endpoints stay mounted. One copy of their shared book
// model carries the motion between the two measured poses.
export function useBookFlight(rail: RefObject<HTMLDivElement>, id: string | undefined,
  choose: (next: string | null) => void, paused: boolean) {
  const pending = useRef<{ id: string; transform: string }>();
  const cleanup = useRef(new Set<() => void>());

  function stop() {
    pending.current = undefined;
    for (const clear of cleanup.current) clear();
  }

  function move(returning: boolean, previousPose?: string) {
    const viewport = rail.current;
    const host = viewport?.closest('.home-trial');
    const slot = viewport?.querySelector<HTMLElement>('.tray-spine-btn.is-selected');
    const shelf = slot?.querySelector<HTMLElement>('.shelf-book-anchor');
    const cover = host?.querySelector<HTMLElement>('.lectern-resting-cuboid');
    const spine = cover?.querySelector<HTMLElement>('.cub-spine');
    if (!viewport || !host || !slot || !shelf || !cover || !spine ||
      !cover.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const slotRect = slot.getBoundingClientRect();
    const railRect = viewport.getBoundingClientRect();
    const a = shelf.getBoundingClientRect();
    const b = cover.parentElement!.getBoundingClientRect();
    if (!a.height || !b.height || slotRect.left < railRect.left - 1 ||
      slotRect.right > railRect.right + 1 || a.bottom < 0 || a.top > innerHeight || b.bottom < 0) return;

    const copy = cover.cloneNode(true) as HTMLElement;
    copy.removeAttribute('data-book-id');
    copy.removeAttribute('tabindex');
    copy.className = 'flight-copy';
    copy.inert = true;
    copy.setAttribute('aria-hidden', 'true');
    isolateCoverIds(copy);
    Object.assign(copy.style, {
      position: 'fixed', left: b.x + 'px', top: b.y + 'px', width: b.width + 'px',
      height: b.height + 'px', transformStyle: 'preserve-3d', pointerEvents: 'none',
      zIndex: returning ? '45' : '46',
    });
    copy.style.setProperty('--flight-depth', getComputedStyle(spine).width);
    copy.style.setProperty('--spine-grad-dir', getComputedStyle(host).getPropertyValue('--spine-grad-dir'));

    const dx = a.x + a.width / 2 - b.x - b.width / 2;
    const dy = a.y + a.height / 2 - b.y - b.height / 2;
    const start = a.height / b.height;
    const compact = matchMedia('(max-width: 640px)').matches;
    const pivot = compact ? 0 : Math.sign(dx) * 22;
    const pose = (x: number, y: number, depth: number, pitch: number, yaw: number, roll: number, scale: number) =>
      `translate3d(${x}px,${y}px,0) perspective(1400px) translateZ(${depth}px) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`;
    const frames = [
      { offset: 0, transform: previousPose && previousPose !== 'none'
        ? `translate3d(${dx}px,${dy}px,0) scale(${start}) ${previousPose}`
        : pose(dx, dy, 0, -4, 85, 0, start) },
      // Lift and pull the spine out before the cover swings across the row.
      { offset: .26, transform: pose(dx, dy - (compact ? 20 : 28), compact ? 70 : 100, -4, 85, 0, start) },
      { offset: .66, transform: pose(dx * .40 + pivot, dy * .35 - 26, 76, 3, 38, -4, .94) },
      { offset: 1, transform: pose(0, 0, 16, 12, 14, -2, 1) },
    ];
    document.body.append(copy);
    if (!returning) cover.style.visibility = 'hidden';
    const duration = compact ? (returning ? 380 : 470) : (returning ? 480 : 620);
    const animation = copy.animate(frames, {
      duration, direction: returning ? 'reverse' : 'normal',
      easing: 'cubic-bezier(.28,.08,.22,1)', fill: 'both',
    });
    const hide = returning ? slot.animate([{ opacity: 0 }, { opacity: 0, offset: .96 }, { opacity: 1 }], duration) : null;
    const clear = () => {
      cleanup.current.delete(clear);
      animation.cancel();
      hide?.cancel();
      copy.remove();
      cover.style.removeProperty('visibility');
    };
    cleanup.current.add(clear);
    animation.onfinish = clear;
  }

  useLayoutEffect(() => {
    if (paused) stop();
    else if (pending.current?.id === id) {
      const previousPose = pending.current?.transform;
      pending.current = undefined;
      move(false, previousPose);
    }
  }, [id, paused]);

  useLayoutEffect(() => {
    const viewport = rail.current;
    viewport?.addEventListener('scroll', stop, { passive: true });
    window.addEventListener('resize', stop);
    window.addEventListener('scroll', stop, { passive: true });
    return () => {
      stop();
      viewport?.removeEventListener('scroll', stop);
      window.removeEventListener('resize', stop);
      window.removeEventListener('scroll', stop);
    };
  }, []);

  return (next: string | null) => {
    stop();
    if (id) move(true);
    if (next) {
      const source = [...(rail.current?.querySelectorAll<HTMLElement>('.tray-spine-btn') ?? [])]
        .find(item => item.dataset.bookId === next)?.querySelector('.shelf-book-pose');
      if (source) pending.current = { id: next, transform: getComputedStyle(source).transform };
    }
    choose(next);
  };
}
