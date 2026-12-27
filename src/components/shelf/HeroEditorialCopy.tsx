import { BookRecord } from '../../types/keyv';
import { Icon } from '../common/Icons';
import type { HomeEntry } from './useHomeBooks';

interface Props {
  book?: BookRecord;
  entry?: HomeEntry;
  onRead: () => void;
  onReturn?:()=>void;
  onInfo: () => void;
  empty: boolean;
}

export function HeroEditorialCopy({book,entry,onRead,onInfo,onReturn,empty}: Props) {
  if (!book) return <h1>{empty ? 'Tủ sách đang trống' : 'Chọn một cuốn trên khay'}</h1>;
  const p = entry?.progress;
  return <>
    <div className="home-genre">{book.genre}</div>
    <h1 title={book.title}>{book.title}</h1>
    <div className="home-author">{book.author}{book.translator && <span> · Dịch giả {book.translator}</span>}</div>
    {book.summary?.trim() && <p className="home-summary">{book.summary}</p>}
    <div className="home-note" data-compact={Boolean(p || entry?.phoneNote)}>
      <span className="home-full">{entry?.note || 'Đang kiểm tra nội dung…'}{p && ' · '}</span>
      {entry?.phoneNote && <span className="home-phone">{entry.phoneNote}</span>}
      {p && <>{entry?.progressLabel ?? ('Chương ' + p.curCh)}
        {p.pctKnown !== false && <> · {p.pct}%<progress aria-label="Tiến độ đọc" max="100" value={p.pct}/></>}
      </>}
    </div>
    <div className="home-actions">
      <button disabled={!entry} onClick={onRead} aria-label={p && !onReturn ? `Đọc tiếp · ${book.title}` : undefined}>
        <span className="home-read-face">
          <span className="home-full">{entry?.action || 'Mở sách'} →</span>
          <span className="home-phone">
            {entry ? entry.phoneAction || entry.action : 'Đang kiểm tra…'}
            {p && <span className="home-read-title"> · {book.title}</span>}
            <span aria-hidden="true"> →</span>
          </span>
        </span>
      </button>
      <button onClick={onInfo} aria-label={`Hồ sơ ấn bản · ${book.title}`}>Hồ sơ</button>
      {onReturn && <button onClick={onReturn} aria-label="Cất về kệ" title="Cất về kệ">
        <span className="home-full">Cất về kệ</span>
        <span className="home-phone" aria-hidden="true"><Icon name="returnBack" size={17}/></span>
      </button>}
    </div>
  </>;
}
