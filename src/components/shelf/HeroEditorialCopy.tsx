import { BookRecord, ReadingProgressRecord } from '../../types/keyv';

interface Props {
  book?: BookRecord;
  entry?: { action:string; note:string; progress?:ReadingProgressRecord };
  onRead: () => void;
  onReturn:()=>void;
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
    <div className="home-note">{entry?.note || 'Đang kiểm tra nội dung…'}
      {p && <> · Chương {p.curCh}
        {p.pctKnown !== false && <> · {p.pct}%<progress max="100" value={p.pct}/></>}
      </>}
    </div>
    <div className="home-actions">
      <button disabled={!entry} onClick={onRead}>{entry?.action || 'Mở sách'} →</button>
      <button onClick={onInfo}>Hồ sơ</button>
      <button onClick={onReturn}>Cất về kệ</button>
    </div>
  </>;
}
