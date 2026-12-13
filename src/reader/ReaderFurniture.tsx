import React from 'react';
import type { PageState } from './paginationTypes';

// Separate from article and from the progress navigator. An empty verso has
// no running furniture; never invent the last page of an odd-length chapter.
export function ReaderFurniture({ position, title, numbered, page, columns }: {
  position: 'head' | 'foot'; title?: string; numbered: boolean; page?: PageState; columns: number;
}) {
  if (!title && !numbered) return null;
  return <div aria-hidden="true" className="reader-furniture" data-position={position}>
    {(columns === 2 ? [0, 1] : [0]).map(i => {
      const n = page?.ready && page.first > 0 && page.first + i <= Math.min(page.last, page.total)
        ? page.first + i : undefined;
      return <div key={i}>
        {(!columns || n) && title && <span>{title}</span>}
        {numbered && n && <b>{n}</b>}
      </div>;
    })}
  </div>;
}
