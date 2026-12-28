import React from 'react';
import { BOOK_PALETTES } from '../../data/catalog';
import { BookRecord, CloudCatalogItem } from '../../types/keyv';
import { computeForeEdgeThickness, getShortSpineTitle, inferDefaultBinding } from '../../utils/bookFormatting';
import { carrierRatio, standardCover } from '../../utils/coverSize';
import { SmartBookCover } from './SmartBookCover';

/**
 * BookObject25D — LaziBook 1.12-grade physical book object for the Gallery Shelf
 */
export const BookObject25D: React.FC<{
  book: BookRecord | CloudCatalogItem;
}> = ({ book }) => {
  const thickness = computeForeEdgeThickness(book);
  const ratio = 'customCoverUrl' in book ? carrierRatio(book) : standardCover;
  return (
    <div
      className={`book-3d-object binding-${inferDefaultBinding(book)}`}
      style={{ '--cover-aspect': ratio, '--page-rim': `${thickness}px` } as React.CSSProperties}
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

// Keep the measuring and rendering code on the same thickness scale.
export function bookDepthRatio(book: BookRecord) {
  if (book.kind === 'comic') return .135;
  return inferDefaultBinding(book) === 'hardcover' ? .194 : .166;
}

export function BookCuboid3D({ book, imprint }: { book: BookRecord; imprint?: string }) {
  const p = BOOK_PALETTES[book.pal] || BOOK_PALETTES.fjord;
  const binding = inferDefaultBinding(book);
  const porcelain = !book.autoSpineTheme && book.coverStyle === 'scholar-folio';
  // Scaled proportions stay the same on the shelf, in transit and on the stand.
  const depth = bookDepthRatio(book);
  const vars = {
    '--sp-w': `calc(var(--book-height) * ${depth})`,
    '--back-bg': porcelain ? '#e3e0d6' : p.bg,
    '--sp-bg': porcelain ? '#e3e0d6' : book.autoSpineTheme?.bgCss ?? p.bg,
    '--sp-fg': porcelain ? '#252422' : book.autoSpineTheme?.fg ?? p.fg
  } as React.CSSProperties;

  return (
    <span className={`cuboid-solid-inner binding-${binding}`} style={vars}>
      <span className="cub-front">
        <span className="cub-front-clip">
          <SmartBookCover book={book} />
          <span className="book-french-groove" aria-hidden="true" />
          <span className="cub-hover-sheen" aria-hidden="true" />
        </span>
      </span>
      <span className="cub-back" aria-hidden="true" />
      <span className="cub-spine" aria-hidden="true">
        <span className={`tray-spine-body binding-${binding} ${porcelain ? 'style-porcelain' : ''}`}>
          <span className="spine-art"><SmartBookCover book={book} /></span>
          <span className="ts-title">{getShortSpineTitle(book)}</span>
          <span className="spine-imprint">{imprint ?? (book.vol || book.author.trim().split(/\s+/).slice(-1)[0])}</span>
        </span>
      </span>
      <span className="cub-pages-right" aria-hidden="true" />
      <span className="cub-pages-top" aria-hidden="true" />
      <span className="cub-pages-bottom" aria-hidden="true" />
    </span>
  );
}
