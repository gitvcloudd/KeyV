import { inferDefaultBinding } from '../utils/bookFormatting';
import React, { useId } from 'react';
import { SmartBookCover } from '../components/books/SmartBookCover';
import { BookRecord } from '../types/keyv';

export function useCoverArtwork(book: BookRecord) {
  const id = `reader-art-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const soft = inferDefaultBinding(book)==='paperback';
  const definitions = <svg className="reader-cover-definitions" aria-hidden="true" width="0" height="0">
    <defs>
      {soft && <linearGradient id={id+'-paper'}>
        <stop stopColor="#000" stopOpacity=".28"/>
        <stop offset=".006" stopColor="#000" stopOpacity=".12"/>
        <stop offset=".008" stopColor="#fff" stopOpacity=".08"/>
        <stop offset=".016" stopColor="#000" stopOpacity="0"/>
        <stop offset=".019" stopColor="#000" stopOpacity=".13"/>
        <stop offset=".021" stopColor="#fff" stopOpacity=".09"/>
        <stop offset=".024" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>}
      <g id={id}>{book.customCoverUrl
      ? <image href={book.customCoverUrl} width="300" height="420" preserveAspectRatio="xMidYMid slice" />
      : <SmartBookCover book={book} />}
      {soft && <rect width="300" height="420" fill={'url(#'+id+'-paper)'}/>}
      </g></defs>
  </svg>;
  return { definitions, surface: (index = 0, count = 1) => <svg className="reader-cover-art" aria-hidden="true"
    viewBox={`${300 * index / count} 0 ${300 / count} 420`} preserveAspectRatio="none">
    <use href={`#${id}`} />
  </svg> };
}
