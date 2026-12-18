import React from 'react';
import { BookRecord, CloudCatalogItem } from '../../types/keyv';

export type IconName =
  | 'key'
  | 'search'
  | 'moon'
  | 'sun'
  | 'user'
  | 'home'
  | 'shelf'
  | 'compass'
  | 'folder'
  | 'plus'
  | 'arrow'
  | 'shuffle'
  | 'close'
  | 'spark'
  | 'image'
  | 'upload'
  | 'sliders'
  | 'pin'
  | 'returnBack'
  | 'database';

export const Icon: React.FC<{ name: IconName; size?: number }> = ({ name, size = 16 }) => {
  const s = { width: size, height: size };
  switch (name) {
    case 'key':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="M21 2l-9.6 9.6" />
          <path d="M15.5 7.5l3 3" />
        </svg>
      );
    case 'search':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.6-3.6" />
        </svg>
      );
    case 'moon':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        </svg>
      );
    case 'sun':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </svg>
      );
    case 'user':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      );
    case 'home':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 11 12 2.8 22 11M5 9v11h5v-7h4v7h5V9" />
        </svg>
      );
    case 'shelf':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5V5a1.5 1.5 0 0 1 1.5-1.5H9A1.5 1.5 0 0 1 10.5 5v14.5" />
          <path d="M10.5 19.5V6.5A1.5 1.5 0 0 1 12 5h3a1.5 1.5 0 0 1 1.5 1.5v13" />
          <path d="M16.5 19.5l3-12.5 2 .5-3 12" />
          <path d="M2.5 19.5h19" />
        </svg>
      );
    case 'compass':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.8,8.2 13.7,13.7 8.2,15.8 10.3,10.3" />
        </svg>
      );
    case 'folder':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6.5A2 2 0 0 1 5 4.5h4.2l2 2.2H19a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5Z" />
        </svg>
      );
    case 'plus':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'arrow':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case 'shuffle':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
        </svg>
      );
    case 'close':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case 'spark':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
        </svg>
      );
    case 'upload':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V3M7 8l5-5 5 5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
        </svg>
      );
    case 'image':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="M21 15l-4.5-4.5L7 20" />
        </svg>
      );
    case 'sliders':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="17" x2="20" y2="17" />
          <circle cx="9" cy="7" r="2.5" fill="var(--canvas)" />
          <circle cx="15" cy="17" r="2.5" fill="var(--canvas)" />
        </svg>
      );
    case 'pin':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 17v5" />
          <path d="M8 3h8l-1.5 6 3.5 3v2H6v-2l3.5-3L8 3Z" />
        </svg>
      );
    case 'returnBack':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 14l-5-5 5-5" />
          <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
        </svg>
      );
    case 'database':
      return (
        <svg className="icon" style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
          <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
        </svg>
      );
  }
};

export const SeparatedCredits: React.FC<{
  book: Pick<BookRecord | CloudCatalogItem, 'author' | 'translator' | 'edition'>;
}> = ({ book }) => {
  return (
    <div className="credits-split-row">
      <span className="credit-author-primary">{book.author}</span>
      {book.translator ? (
        <span className="credit-secondary-badge">
          <span className="credit-role-lbl">Dịch giả</span>
          <span className="credit-role-val">{book.translator}</span>
        </span>
      ) : book.edition ? (
        <span className="credit-secondary-badge">
          <span className="credit-role-lbl">Ấn bản</span>
          <span className="credit-role-val">{book.edition}</span>
        </span>
      ) : null}
    </div>
  );
};
