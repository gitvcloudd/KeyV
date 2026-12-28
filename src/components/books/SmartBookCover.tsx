import React, { useId } from 'react';
import { BookRecord, CloudCatalogItem } from '../../types/keyv';
import { BOOK_PALETTES } from '../../data/catalog';
import { wrapCoverLines } from '../../utils/bookFormatting';

type CoverSubject = Pick<
  BookRecord,
  | 'id'
  | 'title'
  | 'author'
  | 'translator'
  | 'edition'
  | 'genre'
  | 'kind'
  | 'format'
  | 'chapters'
  | 'vol'
  | 'pal'
  | 'coverStyle'
> & {
  customCoverUrl?: string;
};

/**
 * SmartBookCover — Uses React.useId() so every mounted cover instance gets a
 * mathematically unique SVG gradient/pattern ID, permanently eliminating
 * duplicate-<defs> hover blanking (Bug 1c) across Hero, Shelf, Series & Dossier!
 */
const useCoverDrawing = (book: CoverSubject | CloudCatalogItem) => {
  const reactUid = useId().replace(/[^a-zA-Z0-9]/g, '_');

  const [failed, setFailed] = React.useState<string>();
  if ('customCoverUrl' in book && book.customCoverUrl && failed !== book.customCoverUrl) {
    return <img src={book.customCoverUrl} alt={book.title} decoding="async" onError={() => setFailed(book.customCoverUrl)} />;
  }

  const p = BOOK_PALETTES[book.pal] || BOOK_PALETTES.fjord;
  const gid = `kv_grad_${reactUid}`;
  const patId = `kv_pat_${reactUid}`;
  const subGradId = `kv_sub_${reactUid}`;

  const fmt = (book.format || 'EPUB').toUpperCase();
  const chLabel =
    book.kind === 'comic'
      ? `${book.chapters} TR`
      : book.kind === 'pdf'
      ? `${book.chapters} TRANG`
      : `${book.chapters} CH`;
  const subCredit = book.translator
    ? `Dịch: ${book.translator}`
    : book.edition || 'Ấn bản lưu trữ';

  // 1. MANGA TANKOBON (Lãng Khách, Slam Dunk, Frieren, Monster)
  if (book.coverStyle === 'manga-tankobon' || book.kind === 'comic') {
    const lines = wrapCoverLines(book.title.replace(/\s*(?:—\s*Tập\s*\d+|\(Tập\s*\d+\))\s*$/i, ''), 15);
    const vol = book.vol || '01';
    return (
      <svg width="300" height="420" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.bg2} />
            <stop offset="100%" stopColor={p.bg} />
          </linearGradient>
        </defs>
        <rect width="300" height="420" fill={`url(#${gid})`} />
        <rect x="20" y="20" width="260" height="202" rx="6" fill="rgba(255,255,255,0.08)" stroke={p.foil} strokeOpacity="0.42" />
        <circle cx="212" cy="80" r="34" fill={p.foil} fillOpacity="0.92" />
        <path d="M20 190 L94 116 L150 156 L222 92 L280 144 L280 222 L20 222 Z" fill={p.bg} fillOpacity="0.82" />
        <path d="M20 202 L124 142 L196 180 L280 124 L280 222 L20 222 Z" fill={p.acc} fillOpacity="0.30" />
        <rect x="206" y="28" width="64" height="24" rx="12" fill="rgba(12,15,22,0.88)" />
        <text x="238" y="44" textAnchor="middle" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10" fontWeight="700">
          TẬP {vol}
        </text>
        {lines.map((ln, i) => (
          <text key={i} x="22" y={264 + i * 26} fill="#FFFFFF" fontFamily="Literata, Georgia, serif" fontSize="21" fontWeight="700">
            {ln}
          </text>
        ))}
        <line x1="22" y1="340" x2="276" y2="340" stroke="rgba(255,255,255,0.16)" />
        <text x="22" y="365" fill={p.sub} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="12.5" fontWeight="600">
          {book.author}
        </text>
        <text x="22" y="390" fill="rgba(255,255,255,0.62)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="600" letterSpacing="1.3">
          {fmt} · {chLabel}
        </text>
      </svg>
    );
  }

  // 2. CLASSIC THREAD-BOUND / SÁCH KHÂU CHỈ TUYẾN TRANG (Inspired by LaziBook 1.12!)
  if (book.coverStyle === 'classic-thread') {
    const lines = wrapCoverLines(book.title, 13);
    return (
      <svg width="300" height="420" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor={p.bg2} />
            <stop offset="100%" stopColor={p.bg} />
          </linearGradient>
          <pattern id={patId} width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M9 0 L18 9 L9 18 L0 9 Z" fill="none" stroke={p.foil} strokeOpacity="0.13" strokeWidth="0.9" />
            <circle cx="9" cy="9" r="1.2" fill={p.foil} fillOpacity="0.16" />
          </pattern>
        </defs>
        <rect width="300" height="420" fill={`url(#${gid})`} />
        <rect width="300" height="420" fill={`url(#${patId})`} />

        {/* Traditional 4-knot silk thread binding along spine side */}
        <line x1="28" y1="0" x2="28" y2="420" stroke={p.foil} strokeOpacity="0.55" strokeWidth="1.3" />
        {[58, 152, 268, 362].map((y) => (
          <g key={y}>
            <line x1="0" y1={y} x2="28" y2={y} stroke="#F6F1E3" strokeOpacity="0.82" strokeWidth="1.6" />
            <circle cx="28" cy={y} r="2.4" fill="#F6F1E3" />
          </g>
        ))}

        {/* Ivory Double-Framed Title Slip (Nhãn sách giấy tuyên) */}
        <rect x="56" y="42" width="212" height="236" rx="3" fill="#F7F3E8" />
        <rect x="62" y="48" width="200" height="224" rx="1.5" fill="none" stroke="#8C2D19" strokeOpacity="0.55" strokeWidth="1.1" />
        <rect x="65" y="51" width="194" height="218" fill="none" stroke="#8C2D19" strokeOpacity="0.24" strokeWidth="0.7" />

        <text x="162" y="80" textAnchor="middle" fill="#8C2D19" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fontWeight="700" letterSpacing="1.8">
          {(book.genre || 'CỔ TỊCH').toUpperCase()}
        </text>
        {lines.map((ln, i) => (
          <text key={i} x="162" y={120 + i * 28} textAnchor="middle" fill="#181512" fontFamily="Literata, Georgia, serif" fontSize="20.5" fontWeight="700">
            {ln}
          </text>
        ))}

        {/* Vermilion Seal Stamp (Ấn triện son) */}
        <rect x="147" y="218" width="30" height="30" rx="3" fill="#9E2A22" />
        <text x="162" y="238" textAnchor="middle" fill="#FAF5EA" fontFamily="Literata, Georgia, serif" fontSize="12" fontWeight="700">
          ẤN
        </text>

        {/* Bottom Author & Translator plaque */}
        <rect x="56" y="316" width="212" height="66" rx="4" fill="rgba(16,18,24,0.46)" stroke={p.foil} strokeOpacity="0.32" />
        <text x="162" y="343" textAnchor="middle" fill="#FAF6EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">
          {book.author}
        </text>
        <text x="162" y="365" textAnchor="middle" fill={p.foil} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10.5" fontWeight="500">
          {subCredit}
        </text>
      </svg>
    );
  }

  // 3. WUXIA INK-WASH / THỦY MẶC CỔ PHONG (Kiếm Lai, Tuyết Trung, Phàm Nhân, Trạch Thiên Ký)
  if (book.coverStyle === 'wuxia-ink') {
    const lines = wrapCoverLines(book.title, 14);
    return (
      <svg width="300" height="420" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F0E4" />
            <stop offset="56%" stopColor="#E7DFCE" />
            <stop offset="100%" stopColor={p.bg} />
          </linearGradient>
          <linearGradient id={subGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.bg2} stopOpacity="0.38" />
            <stop offset="100%" stopColor={p.bg} stopOpacity="0.96" />
          </linearGradient>
        </defs>
        <rect width="300" height="420" fill={`url(#${gid})`} />
        <circle cx="247" cy="182" r="28" fill="#C44536" fillOpacity="0.82" />
        {/* Layered Ink Mountains */}
        <path d="M0 248 Q68 192 132 228 T262 198 L300 218 L300 420 L0 420 Z" fill={p.bg2} fillOpacity="0.36" />
        <path d="M0 284 Q92 226 176 266 T300 236 L300 420 L0 420 Z" fill={`url(#${subGradId})`} />

        <text x="28" y="54" fill="#6E5D4F" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="1.8">
          {(book.genre || 'CỔ PHONG').toUpperCase()}
        </text>
        {lines.map((ln, i) => (
          <text key={i} x="28" y={94 + i * 30} fill="#191614" fontFamily="Literata, Georgia, serif" fontSize="23.5" fontWeight="700">
            {ln}
          </text>
        ))}
        <rect x="28" y={108 + lines.length * 28} width="38" height="24" rx="2.5" fill="#A42820" />
        <text x="47" y={124 + lines.length * 28} textAnchor="middle" fill="#FAF4E8" fontFamily="Literata, Georgia, serif" fontSize="10.5" fontWeight="700">
          TÀNG
        </text>

        <line x1="28" y1="334" x2="272" y2="334" stroke="rgba(255,255,255,0.22)" />
        <text x="28" y="360" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">
          {book.author}
        </text>
        <text x="28" y="382" fill={p.foil} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10.5" fontWeight="500">
          {subCredit} · {fmt}
        </text>
      </svg>
    );
  }

  // 4. SCHOLAR FOLIO / CHUYÊN KHẢO THỤY SĨ (PDF Monographs, Typography, Distributed Systems)
  if (book.coverStyle === 'scholar-folio') {
    const lines = wrapCoverLines(book.title, 15);
    return (
      <svg width="300" height="420" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="300" height="420" fill="#F2EFE8" />
        <rect x="0" y="0" width="12" height="420" fill={p.bg2} />
        <line x1="32" y1="68" x2="274" y2="68" stroke="#14161B" strokeOpacity="0.16" />
        <line x1="32" y1="274" x2="274" y2="274" stroke="#14161B" strokeOpacity="0.16" />

        {/* Architectural Golden-Ratio Folio Emblem */}
        <rect x="196" y="290" width="76" height="76" fill="none" stroke={p.bg2} strokeOpacity="0.32" strokeWidth="1.2" />
        <circle cx="234" cy="328" r="26" fill={p.bg2} fillOpacity="0.10" stroke={p.bg2} strokeOpacity="0.55" strokeWidth="1.2" />

        <text x="32" y="50" fill={p.bg2} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="1.6">
          {(book.genre || 'CHUYÊN KHẢO').toUpperCase()}
        </text>
        {lines.map((ln, i) => (
          <text key={i} x="32" y={110 + i * 29} fill="#14161B" fontFamily="Literata, Georgia, serif" fontSize="21.5" fontWeight="700">
            {ln}
          </text>
        ))}
        <rect x="32" y="242" width="44" height="5" rx="2.5" fill={p.bg2} />
        <text x="32" y="318" fill="#14161B" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">
          {book.author}
        </text>
        <text x="32" y="340" fill="#5A5D66" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10.5" fontWeight="500">
          {subCredit}
        </text>
        <text x="32" y="378" fill={p.bg2} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="1.3">
          {fmt} · {chLabel}
        </text>
      </svg>
    );
  }

  // 5. SCIFI ASTRAL / QUỸ ĐẠO THIÊN VĂN (Tam Thể 1–3, Quỷ Bí Chi Chủ, Dune, Solaris)
  if (book.coverStyle === 'scifi-astral') {
    const lines = wrapCoverLines(book.title, 15);
    return (
      <svg width="300" height="420" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stopColor={p.bg2} />
            <stop offset="100%" stopColor={p.bg} />
          </linearGradient>
        </defs>
        <rect width="300" height="420" fill={`url(#${gid})`} />
        <rect x="16" y="16" width="268" height="388" rx="6" fill="none" stroke={p.foil} strokeOpacity="0.34" strokeWidth="1.1" />
        {/* Three-Body / Astrolabe Intersecting Rings */}
        <circle cx="150" cy="108" r="44" fill="none" stroke={p.acc} strokeWidth="1.2" strokeOpacity="0.72" />
        <circle cx="136" cy="102" r="26" fill={p.acc} fillOpacity="0.14" stroke={p.foil} strokeOpacity="0.65" strokeWidth="1" />
        <circle cx="166" cy="116" r="22" fill="none" stroke={p.foil} strokeOpacity="0.52" strokeWidth="1" />
        <circle cx="150" cy="108" r="4.5" fill={p.foil} />

        <text x="150" y="182" textAnchor="middle" fill={p.sub} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fontWeight="600" letterSpacing="2">
          {(book.genre || 'VIỄN TƯỞNG').toUpperCase()}
        </text>
        {lines.map((ln, i) => (
          <text key={i} x="150" y={222 + i * 27} textAnchor="middle" fill="#FFFFFF" fontFamily="Literata, Georgia, serif" fontSize="20.5" fontWeight="700">
            {ln}
          </text>
        ))}
        <line x1="88" y1="316" x2="212" y2="316" stroke={p.foil} strokeOpacity="0.35" />
        <text x="150" y="344" textAnchor="middle" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="12.5" fontWeight="650">
          {book.author}
        </text>
        <text x="150" y="366" textAnchor="middle" fill={p.sub} fillOpacity="0.84" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10.5">
          {subCredit}
        </text>
      </svg>
    );
  }

  // 6. LITERARY OBI CARD / VĂN HỌC ĐAI SÁCH OBI NHẬT BẢN (Dệt Áng Mây Trời, Xứ Tuyết, Sherlock, Kafka)
  const lines = wrapCoverLines(book.title, 15);
  return (
    <svg width="300" height="420" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.bg2} />
          <stop offset="100%" stopColor={p.bg} />
        </linearGradient>
      </defs>
      <rect width="300" height="420" fill={`url(#${gid})`} />
      <circle cx="236" cy="214" r="64" fill={p.acc} fillOpacity="0.18" />
      <circle cx="236" cy="214" r="32" fill={p.foil} fillOpacity="0.22" />

      <text x="26" y="54" fill={p.sub} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="600" letterSpacing="1.8">
        {(book.genre || 'VĂN HỌC').toUpperCase()}
      </text>
      {lines.map((ln, i) => (
        <text key={i} x="26" y={102 + i * 28} fill="#FFFFFF" fontFamily="Literata, Georgia, serif" fontSize="21.5" fontWeight="700">
          {ln}
        </text>
      ))}

      {/* Full-width Japanese Paper Obi Belly-Band */}
      <rect x="0" y="268" width="300" height="114" fill="#F8F6F0" />
      <line x1="0" y1="268" x2="300" y2="268" stroke={p.foil} strokeWidth="2" />
      <text x="28" y="304" fill="#14161B" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13.5" fontWeight="700">
        {book.author}
      </text>
      <text x="28" y="328" fill="#4B5260" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fontWeight="500">
        {subCredit}
      </text>
      <text x="28" y="356" fill={p.bg} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="1.3">
        {fmt} · {chLabel}
      </text>
    </svg>
  );
};

// Extend the printed background to the reader canvas, preserving the artwork.
export const SmartBookCover: React.FC<{ book: CoverSubject | CloudCatalogItem; canvasHeight?: number }> = ({ book, canvasHeight }) => {
  const art = useCoverDrawing(book);
  if (!canvasHeight || art.type !== "svg") return art;
  const children = React.Children.toArray(art.props.children);
  const elements = children.filter((child): child is React.ReactElement<{ fill?: string; height?: string | number; y?: string | number }> => React.isValidElement(child));
  const background = elements.find(child => child.type === "rect");
  const frame = elements.find(child => child.type === "rect" && child.props.fill === "none" && Number(child.props.height) >= 360);
  const scale = Math.min(1, canvasHeight / 420);
  return <svg width="300" height={canvasHeight} style={{ width: 300, height: canvasHeight }} viewBox={`0 0 300 ${canvasHeight}`}>
    {elements.filter(child => child.type === "defs")}
    {background && React.cloneElement(background as React.ReactElement<{height: number}>, { height: canvasHeight })}
    {frame && React.cloneElement(frame as React.ReactElement<{height: number}>, { height: Math.max(1, canvasHeight - 2 * Number(frame.props.y || 0)) })}
    <g transform={`translate(${(300 - 300 * scale) / 2} ${(canvasHeight - 420 * scale) / 2}) scale(${scale})`}>
      {children.filter(child => !React.isValidElement(child) || child.type !== "defs" && child !== background && child !== frame)}
    </g>
  </svg>;
};
