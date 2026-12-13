// Reader sessions and their queued writes can outlive one another. A failed
// save blocks close-to-update advice for this visit; never infer saved data
// from an empty (possibly rejected) promise queue.
let holds = 0;
let failed = false;
const listeners = new Set<() => void>();

export function readerUpdateSafe() {
  return !failed && holds === 0;
}

export function watchReaderUpdate(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function holdReaderUpdate() {
  let released = false;
  holds++;
  if (holds === 1) listeners.forEach(notify => notify());
  return (saved = true) => {
    if (released) return;
    released = true;
    if (!saved) failed = true;
    holds--;
    if (holds === 0) listeners.forEach(notify => notify());
  };
}
