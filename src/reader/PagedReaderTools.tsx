import { useLayoutEffect, useState, type MouseEventHandler, type ReactNode } from 'react';
import { ToolsIcon } from './ReaderTools';
import '../styles/reader-paged-tools.css';

type Action = MouseEventHandler<HTMLButtonElement>;

export function PagedReaderTools({ visible, disabled, onExit, frontAction, onGestures, onContents, onSettings, onSearch,
  onMarks, settingsMessage, onFull, full, fullLabel, canFull, panel, warning, cancelTurn, children }: {
  visible: boolean; disabled: boolean; onExit: Action;
  frontAction?: { label: string; action: Action }; onGestures: Action; onContents: Action;
  onSettings: Action; onSearch: Action; onMarks?: Action; settingsMessage?: string; onFull: Action;
  full: boolean; fullLabel: string; canFull: boolean; panel?: string; warning: string;
  cancelTurn: () => void; children?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(panel === 'settings' || panel === 'gestures');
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
        <button type="button" className="reader-tool reading-open" aria-label="Tùy chỉnh đọc" aria-haspopup="dialog"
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
