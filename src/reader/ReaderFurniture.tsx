import React from 'react';
import type { PageState } from './paginationTypes';

// Separate from article and from the progress navigator. An empty verso has
// no running furniture; never invent the last page of an odd-length chapter.
export function ReaderFurniture({ position, title, book, numbered, page, columns }: {
  position: 'head' | 'foot'; title?: string; book?: string; numbered: boolean; page?: PageState; columns: number;
}) {
  if (!title && !numbered) return null;
  return <div aria-hidden="true" className="reader-furniture" data-position={position}
    data-heading={title ? 1 : undefined} data-numbered={numbered ? 1 : undefined} data-book={title && columns === 2 ? book : undefined}>
    {(columns === 2 ? [0, 1] : [0]).map(i => {
      const n = page?.ready && page.first > 0 && page.first + i <= Math.min(page.last, page.total)
        ? page.first + i : undefined;
      return <div key={i} data-side={columns === 2 && !i ? "left" : "right"}>
        {(!columns || n) && title && <span>{columns === 2 && !i && book ? book : title}</span>}
        {numbered && n && <b>{n}</b>}
      </div>;
    })}
  </div>;
}
