import { useLayoutEffect, useRef, useState, type MouseEventHandler, type ReactNode } from 'react';
import { ToolsIcon } from './ReaderTools';
import '../styles/reader-paged-tools.css';

type Action = MouseEventHandler<HTMLButtonElement>;

export function PagedReaderTools({ visible, disabled, onExit, frontAction, onGestures, onContents, onSettings, onSearch,
  onMarks, settingsMessage, onFull, full, fullLabel, canFull, panel, warning, cancelTurn, children }: {
  visible: boolean; disabled: boolean; onExit: Action;
  frontAction?: { label: string; action: Action }; onGestures: Action; onContents: Action;
  onSettings: (event: { currentTarget: HTMLButtonElement }) => void; onSearch: Action; onMarks?: Action; settingsMessage?: string; onFull: Action;
  full: boolean; fullLabel: string; canFull: boolean; panel?: string; warning: string;
  cancelTurn: () => void; children?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(panel === 'settings' || panel === 'gestures');
  const settings = useRef<HTMLButtonElement>(null);
  const openSettings = useRef({ onSettings, cancelTurn });
  useLayoutEffect(() => { openSettings.current = { onSettings, cancelTurn }; });
  useLayoutEffect(() => {
    const button = settings.current;
    if (!button || disabled || !visible || !expanded || panel) return;
    // Chromium can discard the compatibility click immediately after a flick.
    // Consume only a completed, stationary, single-finger tap on this launcher.
    // The non-passive listener lets us suppress the subsequent native click.
    let tap: { id: number; x: number; y: number; time: number } | undefined;
    const clear = () => { tap = undefined; };
    const start = (e: TouchEvent) => {
      clear();
      if (e.touches.length !== 1 || !button.contains(e.target as Node)) return;
      const t = e.touches[0];
      tap = { id: t.identifier, x: t.clientX, y: t.clientY, time: e.timeStamp };
    };
    const move = (e: TouchEvent) => {
      if (!tap) return;
      const t = e.changedTouches[0];
      if (!t || t.identifier !== tap.id || Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 9) clear();
    };
    const end = (e: TouchEvent) => {
      move(e);
      const g = tap;
      clear();
      if (!g || e.touches.length || !e.cancelable || e.defaultPrevented ||
          e.timeStamp - g.time > 420 || button.disabled || document.hidden) return;
      const t = e.changedTouches[0];
      if (!button.contains(document.elementFromPoint(t.clientX, t.clientY))) return;
      e.preventDefault();
      openSettings.current.cancelTurn();
      openSettings.current.onSettings({ currentTarget: button });
    };
    const events = new AbortController();
    const opts = { signal: events.signal, passive: true, capture: true };
    document.addEventListener('touchstart', start, opts);
    button.addEventListener('touchmove', move, opts);
    button.addEventListener('touchcancel', clear, opts);
    button.addEventListener('touchend', end, { ...opts, passive: false });
    window.addEventListener('blur', clear, opts);
    document.addEventListener('visibilitychange', clear, opts);
    return () => events.abort();
  }, [disabled, expanded, visible, panel]);
  // Closing the whole overlay ends this expansion. Modal sheets temporarily
  // cover it, so they leave the launcher available for focus restoration.
  useLayoutEffect(() => {
    if (!visible) setExpanded(false);
  }, [visible]);
  return <div className="reader-page-tools" data-visible={visible} data-expanded={expanded}
    aria-hidden={!visible} ref={node => { if (node) node.inert = !visible; }} onClickCapture={cancelTurn}>
    <button type="button" className="reader-tool page-tools-exit" aria-label="Thoát phòng đọc" onClick={onExit}>
      <ToolsIcon kind="close" />
    </button>
    {frontAction && <button type="button" className="reader-tool page-tools-front-back"
      title={frontAction.label} aria-label={frontAction.label} disabled={disabled} onClick={frontAction.action}>
      <ToolsIcon kind="book" />
    </button>}
    <div className="page-tools-upper" role="group" aria-label="Điều hướng sách">
      <button type="button" className="reader-tool reader-nav-open" aria-label="Mục lục" aria-haspopup="dialog"
        aria-expanded={panel === 'navigator'} disabled={disabled} onClick={onContents}><ToolsIcon kind="contents" /></button>
      {onMarks && <button type="button" className="reader-tool" aria-label="Mở dấu trang" aria-haspopup="dialog"
        disabled={disabled} onClick={onMarks}><ToolsIcon kind="mark" /></button>}
    </div>
    <div className="page-tools-lower" role="group" aria-label="Công cụ đọc">
      <div className="page-tools-stack" aria-hidden={!expanded}
        ref={node => { if (node) node.inert = !expanded; }}>
        <button type="button" className="reader-tool reader-fullscreen" aria-label={fullLabel}
          disabled={disabled || !canFull} onClick={onFull}><ToolsIcon kind={full ? 'restore' : 'full'} /></button>
        <button ref={settings} type="button" className="reader-tool reading-open" aria-label="Tùy chỉnh đọc" aria-haspopup="dialog"
          aria-description={settingsMessage || undefined} aria-expanded={panel === 'settings'} disabled={disabled} onClick={onSettings}><span aria-hidden="true" className="page-tools-type">Aa</span></button>
        <button type="button" className="reader-tool" aria-label="Mở tìm kiếm" aria-haspopup="dialog"
          disabled={disabled} onClick={onSearch}><ToolsIcon kind="find" /></button>
        <button type="button" className="reader-tool" aria-label="Cử chỉ" aria-haspopup="dialog"
          disabled={disabled} onClick={onGestures}><ToolsIcon kind="gesture" /></button>
      </div>
      <button type="button" className="reader-tool page-tools-expand" aria-label={expanded ? 'Đóng công cụ mở rộng' : 'Mở công cụ'}
        aria-expanded={expanded} onClick={() => setExpanded(open => !open)}>
        <ToolsIcon kind="plus" />
      </button>
    </div>
    <div className="page-tools-position"><div className="page-tools-progress" aria-hidden={!expanded}
      ref={node => { if (node) node.inert = !expanded; }}>{children}</div>{warning && <p role="status">{warning}</p>}</div>
  </div>;
}
