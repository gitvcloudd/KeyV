import { readerUpdateSafe, watchReaderUpdate } from './readerUpdateGate';

export type ShellNotice = { kind: 'new' | 'unavailable' | 'interrupted'; id: string };

// Never reload or activate on the user's behalf. Wait for the browser to
// switch builds after all old clients have closed, including installed PWAs.
export function watchShell(canClose: () => boolean, show: (notice: ShellNotice | null) => void) {
  let registration: ServiceWorkerRegistration | undefined;
  let installing: ServiceWorker | null = null;
  let stopped = false;
  let checking = false;
  const workerURL = new URL('/sw.js', location.origin).href;
  const safe = () => canClose() && readerUpdateSafe();

  function check() {
    if (stopped) return;
    const waiting = registration?.waiting;
    if (waiting?.state !== 'installed' || !registration?.active) return;
    if (!safe()) show(null);
    waiting.postMessage(safe() ? 'keyv:check-update' : 'keyv:busy');
  }

  function receive(event: MessageEvent) {
    const source = event.source as ServiceWorker | null;
    if (!source || source.scriptURL !== workerURL) return;
    if (event.data === 'keyv:can-close') event.ports[0]?.postMessage(safe());
    if (event.data?.type === 'keyv:update' && source === registration?.waiting) {
      show(safe() && event.data.ready ? { kind: 'new', id: event.data.build } : null);
    }
  }

  function stateChanged() {
    if (stopped) return;
    if (installing?.state === 'redundant' && !registration?.waiting) {
      const kind = registration?.active ? 'interrupted' : 'unavailable';
      show({ kind, id: kind });
    }
    if (installing?.state === 'activated') show(null);
    check();
  }

  function observe() {
    installing?.removeEventListener('statechange', stateChanged);
    installing = registration?.installing ?? null;
    installing?.addEventListener('statechange', stateChanged);
    stateChanged();
  }

  async function connect() {
    if (checking || stopped) return;
    checking = true;
    try {
      // Retry install after connectivity returns; never poll for updates.
      if (registration?.active) {
        await registration.update();
      } else {
        const next = await navigator.serviceWorker.register(workerURL, { scope: '/', updateViaCache: 'none' });
        if (stopped) return;
        registration?.removeEventListener('updatefound', observe);
        registration = next;
        registration.addEventListener('updatefound', observe);
        observe();
      }
      check();
    } catch {
      if (!stopped && !navigator.serviceWorker.controller && !registration?.active) {
        show({ kind: 'unavailable', id: 'unavailable' });
      }
    } finally {
      checking = false;
    }
  }

  navigator.serviceWorker.addEventListener('message', receive);
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('online', connect);
  const unwatch = watchReaderUpdate(check);
  void connect();
  return {
    check,
    dispose() {
      stopped = true;
      unwatch();
      window.removeEventListener('online', connect);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
      navigator.serviceWorker.removeEventListener('message', receive);
      registration?.removeEventListener('updatefound', observe);
      installing?.removeEventListener('statechange', stateChanged);
    }
  };
}
