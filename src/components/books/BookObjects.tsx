import React from 'react';
import { BOOK_PALETTES } from '../../data/catalog';
import { BookRecord, CloudCatalogItem } from '../../types/keyv';
import { computeForeEdgeThickness, getShortSpineTitle, inferDefaultBinding } from '../../utils/bookFormatting';
import { SmartBookCover } from './SmartBookCover';

/**
 * BookObject25D — LaziBook 1.12-grade physical book object for the Gallery Shelf
 */
export const BookObject25D: React.FC<{
  book: BookRecord | CloudCatalogItem;
}> = ({ book }) => {
  const thickness = computeForeEdgeThickness(book);
  return (
    <div
      className={`book-3d-object binding-${inferDefaultBinding(book)}`}
      style={{ '--page-rim': `${thickness}px` } as React.CSSProperties}
    >
      <div className="book-face-front">
        <SmartBookCover book={book} />
        <span className="book-french-groove" aria-hidden="true" />
      </div>
      <span
        className="book-tucked-pageblock"
        aria-hidden="true"
        title={`Độ dày ấn bản: ${book.chapters || 1} ${book.kind === 'prose' ? 'chương' : 'trang'}`}
      />
    </div>
  );
};

/**
 * BookCuboid3D — Hardware-Anti-Aliased Symmetric Centered 6-Face 3D Solid (`z in [-Ts/2, +Ts/2]`).
 * - Separates 3D plane transform (`.cub-front` with `outline: 1px solid transparent` hardware AA fringe)
 *   from 2D rounded-corner clipping (`.cub-front-clip`) so Skia/Blink bilinearly smooths all 4 tilted edges!
 * - `.cub-spine` preserves identical `.tray-spine-body` structure for `0.0px` spine-title landing precision.
 */
export const BookCuboid3D: React.FC<{
  book: BookRecord;
  spinePx: number;
}> = ({ book, spinePx }) => {
  const p = BOOK_PALETTES[book.pal] || BOOK_PALETTES.fjord;
  const isPorcelain = !book.autoSpineTheme && book.coverStyle === 'scholar-folio';
  const spBg = book.autoSpineTheme ? book.autoSpineTheme.bgCss : p.bg;
  const spFg = book.autoSpineTheme ? book.autoSpineTheme.fg : p.fg;

  const vars = {
    '--sp-w': `${spinePx}px`,
    '--back-bg': isPorcelain ? '#E3E0D6' : p.bg,
    '--sp-bg': spBg,
    '--sp-fg': spFg
  } as React.CSSProperties;

  return (
    <div className={`cuboid-solid-inner binding-${inferDefaultBinding(book)}`} style={vars}>
      <div className="cub-front">
        <div className="cub-front-clip">
          <SmartBookCover book={book} />
          <span className="book-french-groove" aria-hidden="true" />
          <span className="cub-hover-sheen" aria-hidden="true" />
        </div>
      </div>

      <div className="cub-back" aria-hidden="true" />

      <div className="cub-spine">
        <span className={`tray-spine-body binding-${inferDefaultBinding(book)} ${isPorcelain ? 'style-porcelain' : ''}`}>
          <span className="ts-title">{getShortSpineTitle(book)}</span>
          <span className="ts-ornament-dot" />
        </span>
      </div>

      <div className="cub-pages-right" aria-hidden="true" />
      <div className="cub-pages-top" aria-hidden="true" />
      <div className="cub-pages-bottom" aria-hidden="true" />
    </div>
  );
};
