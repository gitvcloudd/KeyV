import { editionLabel } from './editionLabels';
import type { BlockPresentation } from "./epubPresentation";
import { chapterHeading, redundantOpening } from './chapterHeading';
import { runTexts } from './textAddress';
import React, { useState } from 'react';
import type { KvbChapterRecord, KvbSemanticBlock, KvbTextRun, KvbInternalLink } from '../types/keyv';
import type { Note } from './ReaderNote';
import { readerRaster } from './readerRaster';

export function Preface({summary}:{summary?:string}) {
  if (!summary?.trim()) return null;
  return <section className="book-preface">
    <h2>Giới thiệu tác phẩm</h2>
    <span className="reader-title-rule" aria-hidden="true">◆</span>
    <p>{summary.trim()}</p>
  </section>;
}

export function Opening({ chapter, preview, epub }: { chapter: KvbChapterRecord; preview: boolean; epub?:boolean }) {
  if(redundantOpening(chapter))return null;
  const role = chapter.role ?? 'chapter';
  const { title, kicker } = chapterHeading(chapter);
  const subtitle = chapter.subtitle?.trim();
  if (!title && !subtitle && !preview) return null;
  return <header className="reader-opening" data-role={role}>
    {!epub && kicker && <p className="reader-page-kicker">{kicker}</p>}
    {title && <h1>{epub ? editionLabel(chapter.title) : title}</h1>}
    {!epub && title && <span className="reader-title-rule" aria-hidden="true" />}
    {subtitle && <p className="reader-subtitle">{chapter.subtitle}</p>}
  </header>;
}

export function notesFor(chapter: KvbChapterRecord) {
  const entries = new Map<KvbTextRun, Pick<Note, 'number' | 'text'>>();
  const notes = chapter.footnotes;
  for (const block of chapter.blocks) {
    if ((block.type === 'verse' && block.lines?.length) || ['hr', 'figure', 'table'].includes(block.type)) continue;
    for (const run of block.runs ?? []) {
      const id = run.footnote;
      if (!id?.trim()) continue;
      const value = notes && Object.prototype.hasOwnProperty.call(notes, id) ? notes[id]
        : /^(?:fn[\w-]+|\d+)$/i.test(id) || (notes && /^[a-z0-9_.:#-]+$/i.test(id)) ? '' : id;
      entries.set(run, { number: entries.size + 1,
        text: value?.trim() ? value : 'Chưa có nội dung chú thích này trong ấn bản.' });
    }
  }
  return entries;
}

type Annotations = { notes: ReturnType<typeof notesFor>; open: (note: Note) => void; visit?: (target: KvbInternalLink) => void };

function rich(run: KvbTextRun, i: number, actions: Annotations, text = run.text, last = true) {
  const note = last && actions.notes.get(run);
  const ruby = last && run.ruby?.trim();
  const glyph = run.code ? <code>{text}</code> : text;
  const base = run.vertical === 'super' ? <sup>{glyph}</sup> : run.vertical === 'sub' ? <sub>{glyph}</sub> : glyph;
  // Ruby is atomic in CSS. Keep oversized bases breakable and give them
  // an inline gloss instead. Generated labels never add source characters.
  const link = run.link;
  const visit = link && actions.visit ? () => actions.visit!(link) : undefined;
  return <span key={i} className={link ? 'reader-inline-link' : undefined}
    role={visit ? 'link' : undefined} tabIndex={visit ? 0 : undefined}
    onClick={visit ? event => { event.stopPropagation(); if(document.getSelection()?.isCollapsed !== false) visit(); } : undefined}
    onKeyDown={visit ? event => { if(event.key==='Enter' && !event.repeat) {event.preventDefault();event.stopPropagation();visit();} } : undefined}
    style={{ fontWeight: run.bold === undefined ? undefined : run.bold ? 700 : 400,
    fontStyle: run.italic === undefined ? undefined : run.italic ? 'italic' : 'normal',
    textDecorationLine: [(run.underline || link) && 'underline', run.strike && 'line-through'].filter(Boolean).join(' ') || undefined }}>
    {ruby && text && text.length <= 6 && ruby.length <= 12
      ? <ruby>{base}<rt aria-label={ruby} data-ruby={ruby} /></ruby>
      : <>{base}{ruby && <small aria-label={ruby} data-reader-decoration data-ruby={ruby} />}</>}
    {note && <button type="button" className="reader-note-ref" data-reader-decoration
      data-note-number={note.number} aria-label={'Chú thích ' + note.number} aria-haspopup="dialog"
      onClick={event => {
        event.stopPropagation();
        actions.open({ ...note, trigger: event.currentTarget });
      }} />}
  </span>;
}

function verse(block: KvbSemanticBlock, text: string, actions: Annotations) {
  // Option 1 of the old reader: indent the six-syllable lines only when
  // at least three quarters of nonempty pairs follow the 6/8 pattern.
  const lines = text.split('\n');
  const counts = lines.map(line => line.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu)?.length ?? 0);
  const filled = lines.map((_, i) => i).filter(i => counts[i] > 0);
  const six = new Set<number>();
  for (let i = 0; i + 1 < filled.length; i += 2) {
    if (counts[filled[i]] === 6 && counts[filled[i+1]] === 8) six.add(filled[i]);
  }
  const pairs = Math.floor(filled.length / 2);
  const lucBat = pairs && six.size >= Math.ceil(pairs * .75);
  const couplet = filled.length === 2 && counts[filled[0]] >= 5 && counts[filled[0]] <= 14 &&
    counts[filled[0]] === counts[filled[1]];
  const fmt = lucBat ? ' is-luc-bat' : couplet ? ' is-couplet' : '';
  const rows: React.ReactNode[][] = [[]];
  const pieces = !block.lines?.length && block.runs && runTexts(block.runs, text);
  if (pieces) block.runs?.forEach((run, i) => {
    const parts = pieces[i].split('\n');
    parts.forEach((piece, j) => {
      if (j) rows.push([]);
      rows[rows.length - 1].push(rich(run, i, actions, piece, j === parts.length - 1));
    });
  });
  const styled = !block.lines?.length && !!block.runs?.length;
  return <blockquote className={'reader-verse' + fmt + (filled.length > 8 ? ' long-verse' : '')}>
    {lines.map((line, i) => <React.Fragment key={i}>
      {i > 0 && '\n'}
      <span className={line.trim() ? 'v-line' + (lucBat && six.has(i) ? ' v-luc' : '') : 'v-stanza-gap'}>
        {styled ? rows[i] : line}
      </span>
    </React.Fragment>)}
  </blockquote>;
}

function Illustration({ block }: { block: KvbSemanticBlock }) {
  const [failed, setFailed] = useState(false);
  const src = !failed && readerRaster(block.src);
  if (!src && !failed && !block.caption) return null;
  return <figure>
    {src && <img src={src} alt={block.alt || ''} onError={() => setFailed(true)} />}
    {failed && <span data-reader-decoration role="status" className="reader-image-failure">
      Không hiển thị được hình minh họa{block.alt?.trim() ? ': ' + block.alt : '.'}
    </span>}
    {block.caption && <figcaption>{block.caption}</figcaption>}
  </figure>;
}

export function Block({ block, source, actions, previous, presentation }: {
  presentation?: BlockPresentation;
  block: KvbSemanticBlock; source: string; actions: Annotations; previous?: KvbSemanticBlock;
}) {
  if (block.type === 'hr') return <hr />;
  if (block.type === 'table') {
    let offset = 0;
    return <div className="reader-table-scroll" role="region" aria-label="Bảng dữ liệu" tabIndex={0}><table><tbody>
      {block.rows?.map((row, i) => {
        const rowStart = offset;
        offset += row.join('\t').length + 1;
        let at = rowStart;
        return <tr key={i}>{row.map((cell, j) => {
          const start = at;
          at += cell.length + 1;
          return <td key={j} data-source-start={start}>{cell}</td>;
        })}</tr>;
      })}
    </tbody></table></div>;
  }
  if (block.type === 'figure') return <Illustration block={block} />;
  if (block.type === 'verse') return verse(block, source, actions);
  const pieces = block.runs?.length ? runTexts(block.runs, source) : undefined;
  const text = pieces ? block.runs!.map((run, i) => rich(run, i, actions, pieces[i])) : source;
  if (presentation && (block.type==='p' || block.type==='subhead')) {
    if (presentation==='heading' || presentation==='title') return <h2 className={'epub-'+presentation}>{text}</h2>;
    if (presentation==='scene') return <p className="epub-scene">{text}</p>;
    if (presentation==='prose') return <p className="reader-paragraph epub-document">{text}</p>;
    if (presentation==='credit') return <p className="epub-credit">{text}</p>;
    const initial = source.trim().length >= 36 && /^\p{L}/u.test(source) &&
      !block.runs?.[0]?.ruby && !block.runs?.[0]?.code && !block.runs?.[0]?.link;
    return <p className={'reader-paragraph epub-lead'+(initial?' epub-initial':'')}>{text}</p>;
  }
  if (block.type === 'subhead') return <h2>{text}</h2>;
  if (block.type === 'quote') return <blockquote>{text}</blockquote>;
  if (block.type === 'code') return <pre>{text}</pre>;
  if (block.type === 'author_note') return <p className="reader-author-note">{text}</p>;
  if (block.type === 'callout') return <p className="reader-callout">{text}</p>;
  // CSS shapes the initial directly from the original glyphs. No split text
  // node, inserted character or normalized copy enters source coordinates.
  const initial = !previous && /^[\p{Ps}\p{Pi}"'‘’“”]*\p{L}/u.test(source) &&
    !block.runs?.[0]?.ruby && !block.runs?.[0]?.code;
  const indent = previous && previous.type !== 'hr' && previous.type !== 'subhead';
  return <p className={'reader-paragraph' + (initial ? ' has-initial' : indent ? ' is-indented' : '')}>{text}</p>;
}
