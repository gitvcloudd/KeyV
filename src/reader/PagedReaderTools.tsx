import { useState, type MouseEventHandler, type ReactNode } from 'react';
import { ToolsIcon } from './ReaderTools';
import '../styles/reader-paged-tools.css';

type Action = MouseEventHandler<HTMLButtonElement>;

export function PagedReaderTools({ visible, disabled, onExit, onGestures, onContents, onSettings, onSearch,
  onMarks, onFull, full, fullLabel, canFull, panel, warning, cancelTurn, children }: {
  visible: boolean; disabled: boolean; onExit: Action; onGestures: Action; onContents: Action;
  onSettings: Action; onSearch: Action; onMarks?: Action; onFull: Action;
  full: boolean; fullLabel: string; canFull: boolean; panel?: string; warning: string;
  cancelTurn: () => void; children?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(panel === 'settings' || panel === 'gestures');
  return <div className="reader-page-tools" hidden={!visible} onClickCapture={cancelTurn}>
    <button type="button" className="reader-tool page-tools-exit" aria-label="Thoát phòng đọc" onClick={onExit}>
      <ToolsIcon kind="close" />
    </button>
    <div className="page-tools-upper" role="group" aria-label="Điều hướng sách">
      <button type="button" className="reader-tool reader-nav-open" aria-label="Mục lục" aria-haspopup="dialog"
        aria-expanded={panel === 'navigator'} disabled={disabled} onClick={onContents}><ToolsIcon kind="contents" /></button>
      {onMarks && <button type="button" className="reader-tool" aria-label="Mở dấu trang" aria-haspopup="dialog"
        disabled={disabled} onClick={onMarks}><ToolsIcon kind="mark" /></button>}
    </div>
    <div className="page-tools-lower" role="group" aria-label="Công cụ đọc">
      {expanded && <>
        <button type="button" className="reader-tool reader-fullscreen" aria-label={fullLabel}
          disabled={disabled || !canFull} onClick={onFull}><ToolsIcon kind={full ? 'restore' : 'full'} /></button>
        <button type="button" className="reader-tool reading-open" aria-label="Tùy chỉnh đọc" aria-haspopup="dialog"
          aria-expanded={panel === 'settings'} disabled={disabled} onClick={onSettings}><span aria-hidden="true" className="page-tools-type">Aa</span></button>
        <button type="button" className="reader-tool" aria-label="Mở tìm kiếm" aria-haspopup="dialog"
          disabled={disabled} onClick={onSearch}><ToolsIcon kind="find" /></button>
        <button type="button" className="reader-tool" aria-label="Cử chỉ" aria-haspopup="dialog"
          disabled={disabled} onClick={onGestures}><ToolsIcon kind="gesture" /></button>
      </>}
      <button type="button" className="reader-tool page-tools-expand" aria-label={expanded ? 'Đóng công cụ mở rộng' : 'Mở công cụ'}
        aria-expanded={expanded} onClick={() => setExpanded(open => !open)}>
        {expanded ? <ToolsIcon kind="close" /> : <ToolsIcon kind="plus" />}
      </button>
    </div>
    <div className="page-tools-position">{expanded && children}{warning && <p role="status">{warning}</p>}</div>
  </div>;
}
