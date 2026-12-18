const key = 'keyv.shelf.wheel';
export const shelfWheelEvent = 'keyv:shelf-wheel';
let enabled = false;
try { enabled = localStorage.getItem(key) === 'books'; } catch { /* session only */ }

export function shelfWheelEnabled() { return enabled; }
export function setShelfWheel(enabledNext: boolean) {
  enabled = enabledNext;
  try { localStorage.setItem(key, enabled ? 'books' : 'page'); } catch { /* session only */ }
  window.dispatchEvent(new Event(shelfWheelEvent));
}
