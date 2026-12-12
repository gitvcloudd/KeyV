import {
  BookPaletteKey,
  BookRecord,
  CloudCatalogItem,
  GalleryPaletteId,
  KvbChapterRecord
} from '../types/keyv';

export interface GallerySurfaceSpec {
  id: GalleryPaletteId;
  shortName: string;
  name: string;
  desc: string;
  wallSwatch: string;
  preview: string;
}

/**
 * 6 Curated Architectural Wall Colors (Tuyết Pha Lê #F6F8FC locked as #1 default)
 */
export const GALLERY_SURFACES: GallerySurfaceSpec[] = [
  {
    id: 'snow',
    shortName: 'Tuyết Pha Lê',
    name: 'Tuyết Pha Lê (Mặc định)',
    desc: 'Tường xanh băng Bắc Âu #D5E1F0 & Nắng kem',
    wallSwatch: '#D5E1F0',
    preview: 'linear-gradient(135deg, #D5E1F0 52%, #16243B 52%)'
  },
  {
    id: 'alabaster',
    shortName: 'Vôi Trắng Ngà',
    name: 'Vôi Trắng Ngà (Warm Plaster)',
    desc: 'Tường vôi kem ấm Địa Trung Hải & Mực than',
    wallSwatch: '#E1D9C8',
    preview: 'linear-gradient(135deg, #E1D9C8 52%, #181715 52%)'
  },
  {
    id: 'pine',
    shortName: 'Xanh Trà',
    name: 'Xanh Trà Xô Thơm (Cozy Sage)',
    desc: 'Tường xanh trà dịu mắt & Chàm rừng thông',
    wallSwatch: '#C9D8CD',
    preview: 'linear-gradient(135deg, #C9D8CD 52%, #174638 52%)'
  },
  {
    id: 'sandstone',
    shortName: 'Cát Đá Ấm',
    name: 'Cát Đá Travertine (Linen Sand)',
    desc: 'Tường cát yến mạch ấm & Nâu hạt dẻ cổ điển',
    wallSwatch: '#D7CBB8',
    preview: 'linear-gradient(135deg, #D7CBB8 52%, #4A3323 52%)'
  },
  {
    id: 'lavender',
    shortName: 'Sương Lam',
    name: 'Sương Lam Khói (Studio Mist)',
    desc: 'Tường tím khói hoàng hôn dịu & Chàm tím',
    wallSwatch: '#D2D6EB',
    preview: 'linear-gradient(135deg, #D2D6EB 52%, #2D2A54 52%)'
  },
  {
    id: 'braun',
    shortName: 'Bê Tông Xám',
    name: 'Đá Xám Kiến Trúc (Ando Concrete)',
    desc: 'Tường bê tông mài & Điểm nhấn cam Braun',
    wallSwatch: '#D2D0CA',
    preview: 'linear-gradient(135deg, #D2D0CA 52%, #DF4A1E 52%)'
  }
];

export interface BookColorPalette {
  bg: string;
  bg2: string;
  acc: string;
  foil: string;
  paper: string;
  ink: string;
  fg: string;
  sub: string;
}

export const BOOK_PALETTES: Record<BookPaletteKey, BookColorPalette> = {
  fjord:      { bg: '#14283E', bg2: '#203F62', acc: '#8ECAE6', foil: '#F2D694', paper: '#F6F4EC', ink: '#12151C', fg: '#F8FAFC', sub: '#C4E0F2' },
  terracotta: { bg: '#7A1F28', bg2: '#A22B37', acc: '#F5A3AB', foil: '#F6DEC3', paper: '#F7F4EC', ink: '#1A1412', fg: '#FFF7F8', sub: '#FAD1D6' },
  pine:       { bg: '#153D31', bg2: '#1F5746', acc: '#7AD9B6', foil: '#DFECCF', paper: '#F5F6F0', ink: '#111A16', fg: '#F4FBF8', sub: '#B9EBD7' },
  indigo:     { bg: '#1C224C', bg2: '#2C3473', acc: '#A5B4FC', foil: '#E6DEC8', paper: '#F6F5F0', ink: '#131624', fg: '#F8FAFF', sub: '#C7D2FE' },
  amber:      { bg: '#2B241E', bg2: '#463A2E', acc: '#E07A38', foil: '#F3D5A5', paper: '#F7F3EA', ink: '#1B1612', fg: '#FAF7F2', sub: '#F4C99B' },
  plum:       { bg: '#2E1A42', bg2: '#462863', acc: '#D8B4FE', foil: '#F1DFC4', paper: '#F7F5F2', ink: '#181220', fg: '#FAF7FF', sub: '#E9D5FF' },
  charcoal:   { bg: '#171B22', bg2: '#262C37', acc: '#94A3B8', foil: '#E5D8B9', paper: '#F6F5F0', ink: '#12151C', fg: '#F8FAFC', sub: '#CBD5E1' },
  walnut:     { bg: '#19344B', bg2: '#274E6E', acc: '#7DD3FC', foil: '#EBD9B4', paper: '#F6F4EC', ink: '#121820', fg: '#F6FCFF', sub: '#BAE6FD' }
};

const BASE_TS = 1765340000000;

export const INITIAL_BOOKS: BookRecord[] = [
  { id: 'tam-the-1', title: 'Tam Thể 1: Chuyện Xưa Trái Đất', series: 'Tam Thể Tam Bộ Khúc', seriesOrder: 1, author: 'Lưu Từ Hân', translator: 'Lục Hương', genre: 'Khoa học viễn tưởng', kind: 'prose', format: 'EPUB', chapters: 38, curCh: 14, pct: 37, status: 'reading', pinned: true, showcase: true, pal: 'fjord', coverStyle: 'scifi-astral', hours: 'còn ~4,2 giờ', quote: 'Trên tấm phim thực nghiệm trong buồng tối, dãy số đếm ngược mảnh mai vẫn lạnh lùng nhảy từng giây trước mắt Uông Miểu…', summary: 'Từ trạm radar Hồng Ngạn trên đỉnh núi tuyết cô độc đến nền văn minh ba mặt trời cách bốn năm ánh sáng, tín hiệu đầu tiên của nhân loại đã nhận được lời hồi đáp.', updatedAt: BASE_TS + 3000 },
  { id: 'tam-the-2', title: 'Tam Thể 2: Khu Rừng Đen Tối', series: 'Tam Thể Tam Bộ Khúc', seriesOrder: 2, author: 'Lưu Từ Hân', translator: 'Lục Hương', genre: 'Khoa học viễn tưởng', kind: 'prose', format: 'EPUB', chapters: 52, curCh: 0, pct: 0, status: 'unread', pal: 'charcoal', coverStyle: 'scifi-astral', hours: '11,4 giờ', quote: 'Vũ trụ là một khu rừng tối tăm, mỗi nền văn minh đều là một người thợ săn mang súng rón rén bước đi trong đêm lạnh.', summary: 'Dự án Người Diện Bích của Liên Hợp Quốc đối đầu trực diện với trí tử Tam Thể trong cuộc chiến chiến lược kéo dài bốn thế kỷ.', updatedAt: BASE_TS + 2900 },
  { id: 'tam-the-3', title: 'Tam Thể 3: Tử Thần Bất Tử', series: 'Tam Thể Tam Bộ Khúc', seriesOrder: 3, author: 'Lưu Từ Hân', translator: 'Lục Hương', genre: 'Khoa học viễn tưởng', kind: 'prose', format: 'EPUB', chapters: 64, curCh: 0, pct: 0, status: 'unread', pal: 'indigo', coverStyle: 'scifi-astral', hours: '14,2 giờ', quote: 'Cho năm tháng thêm văn minh, chứ không phải cho văn minh thêm năm tháng.', summary: 'Khúc vĩ thanh hùng tráng trải dài từ kỷ nguyên Uy Nhiếp đến tận cùng thời gian của đại vũ trụ.', updatedAt: BASE_TS + 2800 },

  { id: 'kiem-lai', title: 'Kiếm Lai', author: 'Phong Hỏa Hí Chư Hầu', edition: 'Bản biên tập kỹ', genre: 'Tiên hiệp cổ phong', kind: 'prose', format: 'KVB', chapters: 1240, curCh: 223, pct: 18, status: 'reading', pinned: true, showcase: true, pal: 'terracotta', coverStyle: 'wuxia-ink', hours: 'còn ~120 giờ', quote: 'Mồng hai tháng hai, rồng ngẩng đầu. Trong ngõ Nê Bình yên tĩnh, thiếu niên cầm cành đào gõ nhẹ vách tường đất…', summary: 'Từ ngõ Nê Bình nghèo khó của Động Thiên Ly Châu, thiếu niên Trần Bình An mở đầu hành trình vấn kiếm dài vạn dặm.', updatedAt: BASE_TS + 2750 },
  { id: 'det-may', title: 'Dệt Áng Mây Trời', author: 'Ibuki Yuki', translator: 'Bảo Lam Anh', genre: 'Văn học Nhật Bản', kind: 'prose', format: 'EPUB', chapters: 16, curCh: 10, pct: 64, status: 'reading', pinned: true, showcase: true, pal: 'indigo', coverStyle: 'literary-card', hours: 'còn ~1,6 giờ', quote: 'Xưởng Yamazaki dùng lông cừu xe thành sợi len rồi dệt nên thứ vải homespun ấm áp giữa mùa đông phương Bắc…', summary: 'Hành trình chữa lành trong trẻo của cô nữ sinh Yamazaki Mio tại xưởng dệt thủ công giữa thảo nguyên Morioka.', updatedAt: BASE_TS + 2700 },
  { id: 'xu-tuyet', title: 'Xứ Tuyết (Snow Country)', author: 'Kawabata Yasunari', translator: 'Lam Anh', genre: 'Văn học kinh điển', kind: 'prose', format: 'EPUB', chapters: 12, curCh: 9, pct: 75, status: 'reading', pinned: true, showcase: true, pal: 'pine', coverStyle: 'literary-card', hours: 'còn ~48 phút', quote: 'Đoàn tàu chui ra khỏi đường hầm dài nơi giáp giới hai vùng, xứ tuyết đã trải rộng trắng xóa ngay trước mắt.', summary: 'Vẻ đẹp tĩnh mịch và mong manh của miền tuyết trắng phương Bắc Nhật Bản qua ngòi bút đoạt giải Nobel Văn chương.', updatedAt: BASE_TS + 2650 },

  { id: 'vagabond-01', title: 'Lãng Khách (Vagabond) — Tập 01', series: 'Lãng Khách (Vagabond)', seriesOrder: 1, vol: '01', author: 'Takehiko Inoue', edition: 'Manga nét cao · RTL', genre: 'Manga Kiếm đạo', kind: 'comic', format: 'CBZ', chapters: 236, curCh: 236, pct: 100, status: 'completed', pal: 'charcoal', coverStyle: 'manga-tankobon', hours: '1,5 giờ', quote: 'Sau chiến trường Sekigahara, Shinmen Takezo bước vào con đường kiếm khách độc hành.', summary: 'Tập mở đầu bộ manga kiếm hiệp kinh điển khắc họa cuộc đời Miyamoto Musashi.', updatedAt: BASE_TS + 2500 },
  { id: 'vagabond-02', title: 'Lãng Khách (Vagabond) — Tập 02', series: 'Lãng Khách (Vagabond)', seriesOrder: 2, vol: '02', author: 'Takehiko Inoue', edition: 'Manga nét cao · RTL', genre: 'Manga Kiếm đạo', kind: 'comic', format: 'CBZ', chapters: 228, curCh: 228, pct: 100, status: 'completed', pal: 'terracotta', coverStyle: 'manga-tankobon', hours: '1,5 giờ', quote: 'Takezo đổi tên thành Miyamoto Musashi, bắt đầu chuyến du hành thử kiếm khắp thiên hạ.', summary: 'Tập 2 với những khung tranh mực tàu phóng khoáng, tối ưu hiển thị trang đôi không khe hở.', updatedAt: BASE_TS + 2490 },
  { id: 'vagabond-03', title: 'Lãng Khách (Vagabond) — Tập 03', series: 'Lãng Khách (Vagabond)', seriesOrder: 3, vol: '03', author: 'Takehiko Inoue', edition: 'Manga nét cao · RTL', genre: 'Manga Kiếm đạo', kind: 'comic', format: 'CBZ', chapters: 232, curCh: 232, pct: 100, status: 'completed', pal: 'indigo', coverStyle: 'manga-tankobon', hours: '1,5 giờ', quote: 'Cuộc đối đầu nảy lửa với các cao thủ thương thuật chùa Hōzōin dưới tuyết lạnh Nara.', summary: 'Tập 3 tái hiện trận tỷ thí với ngọn thương chữ thập nhà Hōzōin.', updatedAt: BASE_TS + 2480 },
  { id: 'vagabond-04', title: 'Lãng Khách (Vagabond) — Tập 04', series: 'Lãng Khách (Vagabond)', seriesOrder: 4, vol: '04', author: 'Takehiko Inoue', edition: 'Manga nét cao · RTL', genre: 'Manga Kiếm đạo', kind: 'comic', format: 'CBZ', chapters: 242, curCh: 126, pct: 52, status: 'reading', pinned: true, showcase: true, pal: 'charcoal', coverStyle: 'manga-tankobon', hours: 'còn ~42 phút', quote: 'Trang đôi kiếm đạo vẽ mực tàu truyền thống, tự động xén viền trắng và ghép cặp trang phải-sang-trái (RTL).', summary: 'Tập 4 đang đọc dở ở trang 126/242 trên KeyV MediaEngine với chế độ tự gọt viền trắng.', updatedAt: BASE_TS + 2600 },

  { id: 'quy-bi', title: 'Quỷ Bí Chi Chủ', author: 'Ái Tiềm Thủy Đích Ô Tặc', edition: 'Bản hiệu đính', genre: 'Huyền huyễn hơi nước', kind: 'prose', format: 'KVB', chapters: 1432, curCh: 172, pct: 12, status: 'reading', pinned: true, pal: 'plum', coverStyle: 'scifi-astral', hours: 'còn ~145 giờ', quote: 'Xuyên qua khung cửa sổ hẹp, vầng trăng đỏ thẫm lặng lẽ treo cao trên bầu trời sương lạnh thành phố Tingen.', summary: 'Giữa làn sóng hơi nước và máy móc của kỷ nguyên thứ Năm, Klein Moretti bước vào thế giới Danh sách Phi Phàm đầy bí ẩn.', updatedAt: BASE_TS + 2550 },
  { id: 'su-luoc', title: 'Việt Nam Sử Lược', author: 'Trần Trọng Kim', edition: 'Bản chú giải đầy đủ', genre: 'Lịch sử Việt Nam', kind: 'prose', format: 'KVB', chapters: 56, curCh: 45, pct: 80, status: 'reading', pal: 'amber', coverStyle: 'classic-thread', hours: 'còn ~1,8 giờ', quote: 'Người trong nước có biết sử nước mình thì mới có lòng yêu nước và giữ gìn nề nếp văn hiến của tiền nhân.', summary: 'Công trình thông sử tiếng Việt đầu tiên trình bày mạch lạc lịch sử dân tộc từ thời Hồng Bàng đến đầu thế kỷ XX.', updatedAt: BASE_TS + 2580 },

  { id: 'distributed-pdf', title: 'Thiết Kế Hệ Thống Dữ Liệu Lớn', author: 'Martin Kleppmann', edition: 'Chuyên khảo A4', genre: 'Kỹ thuật phần mềm', kind: 'pdf', format: 'PDF', chapters: 612, curCh: 178, pct: 29, status: 'reading', showcase: true, pal: 'walnut', coverStyle: 'scholar-folio', hours: 'còn ~13 giờ', quote: 'Hỗ trợ đọc PDF trang gốc tự xén 4 lề trắng thừa (+28% diện tích chữ trên điện thoại) hoặc dàn lại chữ.', summary: 'Sách chuyên khảo nền tảng về kiến trúc hệ thống phân tán, chỉ mục lưu trữ, đồng thuận và xử lý luồng dữ liệu.', updatedAt: BASE_TS + 2400 },
  { id: 'kien-truc-sach', title: 'Hình Thái Học Của Sách In', author: 'Jan Tschichold', translator: 'Nguyễn Đức Bình', genre: 'Nghệ thuật xuất bản', kind: 'pdf', format: 'PDF', chapters: 196, curCh: 196, pct: 100, status: 'completed', pal: 'charcoal', coverStyle: 'scholar-folio', hours: '6,4 giờ', quote: 'Tỷ lệ vàng của trang giấy đôi và khoảng thở của lề trong quyết định sự tĩnh tại của mắt người đọc.', summary: 'Tuyển tập tiểu luận kinh điển về tỷ lệ trang sách và mỹ học đóng sách châu Âu.', updatedAt: BASE_TS + 2350 },
  { id: 'tuyet-trung', title: 'Tuyết Trung Hãn Đao Hành', author: 'Phong Hỏa Hí Chư Hầu', edition: 'Ấn bản hiệu đính', genre: 'Võ hiệp giang hồ', kind: 'prose', format: 'EPUB', chapters: 998, curCh: 998, pct: 100, status: 'completed', pal: 'charcoal', coverStyle: 'wuxia-ink', hours: '118 giờ', quote: 'Sáu ngàn dặm đường tuyết trắng Bắc Lương của hai chủ tớ rốt cuộc cũng về tới thành Thanh Lương rồi.', summary: 'Ba mươi vạn thiết kỵ Bắc Lương trấn giữ biên thùy giữa bão tuyết phương Bắc.', updatedAt: BASE_TS + 2300 },

  { id: 'xa-dieu-1', title: 'Anh Hùng Xạ Điêu', series: 'Xạ Điêu Tam Bộ Khúc', seriesOrder: 1, author: 'Kim Dung', translator: 'Cao Tự Thanh', genre: 'Võ hiệp kinh điển', kind: 'prose', format: 'KVB', chapters: 40, curCh: 18, pct: 45, status: 'reading', pal: 'terracotta', coverStyle: 'classic-thread', hours: 'còn ~21 giờ', quote: 'Gió bắc gào thét trên thảo nguyên, cánh đại bàng sải rộng dưới bầu trời tuyết xám.', summary: 'Phần mở đầu Xạ Điêu Tam Bộ Khúc từ thôn Ngưu Gia bên bờ Tiền Đường đến đại mạc.', updatedAt: BASE_TS + 2250 },
  { id: 'xa-dieu-2', title: 'Thần Điêu Hiệp Lữ', series: 'Xạ Điêu Tam Bộ Khúc', seriesOrder: 2, author: 'Kim Dung', translator: 'Cao Tự Thanh', genre: 'Võ hiệp kinh điển', kind: 'prose', format: 'KVB', chapters: 40, curCh: 0, pct: 0, status: 'unread', pal: 'indigo', coverStyle: 'classic-thread', hours: '39 giờ', quote: 'Phong lăng độ khẩu sơ tương ngộ, tuyết phủ Chung Nam cổ mộ hàn.', summary: 'Phần hai của Xạ Điêu Tam Bộ Khúc xoay quanh Dương Quá và Tiểu Long Nữ.', updatedAt: BASE_TS + 2240 },
  { id: 'xa-dieu-3', title: 'Ỷ Thiên Đồ Long Ký', series: 'Xạ Điêu Tam Bộ Khúc', seriesOrder: 3, author: 'Kim Dung', translator: 'Cao Tự Thanh', genre: 'Võ hiệp kinh điển', kind: 'prose', format: 'KVB', chapters: 40, curCh: 0, pct: 0, status: 'unread', pal: 'pine', coverStyle: 'classic-thread', hours: '41 giờ', quote: 'Từ Băng Hỏa Đảo cực Bắc xa xôi đến đỉnh Quang Minh gió lộng.', summary: 'Phần kết Xạ Điêu Tam Bộ Khúc với cuộc tranh đoạt Đồ Long đao và Ỷ Thiên kiếm.', updatedAt: BASE_TS + 2230 },

  { id: 'slam-dunk-18', title: 'Slam Dunk — Tập 18', series: 'Slam Dunk Ấn Bản Kỷ Niệm', seriesOrder: 1, vol: '18', author: 'Takehiko Inoue', edition: 'Ấn bản kỷ niệm', genre: 'Manga Thể thao', kind: 'comic', format: 'CBZ', chapters: 236, curCh: 236, pct: 100, status: 'completed', pal: 'terracotta', coverStyle: 'manga-tankobon', hours: '1,4 giờ', quote: 'Shohoku bước vào vòng đấu toàn quốc tại Hiroshima.', summary: 'Tập 18 ấn bản kỷ niệm bìa cứng của bộ manga bóng rổ huyền thoại.', updatedAt: BASE_TS + 2150 },
  { id: 'slam-dunk-19', title: 'Slam Dunk — Tập 19', series: 'Slam Dunk Ấn Bản Kỷ Niệm', seriesOrder: 2, vol: '19', author: 'Takehiko Inoue', edition: 'Ấn bản kỷ niệm', genre: 'Manga Thể thao', kind: 'comic', format: 'CBZ', chapters: 238, curCh: 238, pct: 100, status: 'completed', pal: 'terracotta', coverStyle: 'manga-tankobon', hours: '1,4 giờ', quote: 'Đối đầu nhà đương kim vô địch Sannoh Kogyo.', summary: 'Tập 19 mở màn trận đấu đỉnh cao giữa Shohoku và Sannoh.', updatedAt: BASE_TS + 2140 },
  { id: 'slam-dunk-20', title: 'Slam Dunk — Tập 20 (Kết)', series: 'Slam Dunk Ấn Bản Kỷ Niệm', seriesOrder: 3, vol: '20', author: 'Takehiko Inoue', edition: 'Ấn bản kỷ niệm', genre: 'Manga Thể thao', kind: 'comic', format: 'CBZ', chapters: 240, curCh: 240, pct: 100, status: 'completed', pal: 'terracotta', coverStyle: 'manga-tankobon', hours: '1,5 giờ', quote: 'Những giây cuối cùng không một lời thoại vang dội lịch sử truyện tranh Nhật Bản.', summary: 'Tập cuối ấn bản kỷ niệm, tự nhận diện khung tranh ngang để mở trải rộng 2 trang.', updatedAt: BASE_TS + 2130 },

  { id: 'frieren-01', title: 'Frieren — Pháp Sư Tiễn Táng (Tập 01)', vol: '01', author: 'Kanehito Yamada', edition: 'Bản tranh nét cao', genre: 'Manga Kỳ ảo', kind: 'comic', format: 'CBZ', chapters: 198, curCh: 148, pct: 75, status: 'reading', pal: 'pine', coverStyle: 'manga-tankobon', hours: 'còn ~20 phút', quote: 'Mười năm phiêu lưu cùng tổ đội Dũng sĩ chỉ như một chớp mắt trong sinh mệnh ngàn năm.', summary: 'Hành trình đi về phương Bắc để thấu hiểu con người của pháp sư Frieren.', updatedAt: BASE_TS + 2100 },
  { id: 'sherlock', title: 'Những Cuộc Phiêu Lưu Của Sherlock Holmes', author: 'Arthur Conan Doyle', translator: 'Đăng Thư', genre: 'Trinh thám cổ điển', kind: 'prose', format: 'EPUB', chapters: 14, curCh: 14, pct: 100, status: 'completed', pal: 'amber', coverStyle: 'literary-card', hours: '7,5 giờ', quote: 'Bóng dáng cao gầy quen thuộc của Holmes vẫn trầm tư bên lò sưởi ấm giữa đêm đông London.', summary: 'Mười hai vụ án suy luận sắc bén giữa sương lạnh London thế kỷ XIX.', updatedAt: BASE_TS + 2050 },
  { id: 'dai-dao', title: 'Đại Đạo Triều Thiên', author: 'Miêu Nị', edition: 'Bản tinh hiệu', genre: 'Tiên hiệp thanh đạm', kind: 'prose', format: 'EPUB', chapters: 875, curCh: 0, pct: 0, status: 'unread', pal: 'fjord', coverStyle: 'wuxia-ink', hours: '96 giờ', quote: 'Ngàn dặm núi xanh Cửu Phong tuyết phủ, kiếm quang rạch ngang tầng mây sớm.', summary: 'Thiếu niên ngồi ghế trúc nơi sơn thôn ngước nhìn kiếm quang bay về Thanh Sơn Tông.', updatedAt: BASE_TS + 2000 },
  { id: 'dune-shelf', title: 'Xứ Cát (Dune)', author: 'Frank Herbert', translator: 'Trần Tiễn Cao Đăng', genre: 'Khoa học viễn tưởng', kind: 'prose', format: 'EPUB', chapters: 48, curCh: 0, pct: 0, status: 'unread', pal: 'amber', coverStyle: 'scifi-astral', hours: '16 giờ', quote: 'Ta không được phép sợ hãi. Nỗi sợ là kẻ giết chết tâm trí.', summary: 'Sử thi sinh thái, tôn giáo và quyền lực trên hành tinh cát Arrakis.', updatedAt: BASE_TS + 1950 },
  { id: 'pham-nhan', title: 'Phàm Nhân Tu Tiên', author: 'Vọng Ngữ', edition: 'Tệp TXT cá nhân', genre: 'Tiên hiệp cổ điển', kind: 'prose', format: 'TXT', chapters: 2446, curCh: 220, pct: 9, status: 'reading', pal: 'walnut', coverStyle: 'wuxia-ink', hours: 'còn ~230 giờ', dirty: true, quote: 'Tệp TXT có 14 dòng chữ ký nguồn web lặp lại ở cuối chương — sẵn sàng ẩn sạch bằng 1 chạm.', summary: 'Hành trình tu tiên cẩn trọng từng bước của Hàn Lập từ sơn thôn lên cửu thiên giới.', updatedAt: BASE_TS + 1900 },
  { id: 'monster', title: 'Monster — Tuyển Tập Đặc Biệt', vol: '01', author: 'Naoki Urasawa', edition: 'Manga RTL', genre: 'Manga Trinh thám', kind: 'comic', format: 'CBZ', chapters: 204, curCh: 0, pct: 0, status: 'unread', pal: 'charcoal', coverStyle: 'manga-tankobon', hours: '1,4 giờ', quote: 'Bác sĩ phẫu thuật thần kinh Kenzo Tenma đối diện lựa chọn sinh tử giữa mùa đông nước Đức.', summary: 'Tuyệt phẩm trinh thám tâm lý của Naoki Urasawa, không đảo màu ảnh trên nền tối.', updatedAt: BASE_TS + 1850 },
  { id: 'typo-pdf', title: 'Nghệ Thuật Dàn Trang & Chữ Quốc Ngữ', author: 'Nguyễn Hữu Đồng', edition: 'Ấn bản nghiên cứu', genre: 'Mỹ thuật ấn loát', kind: 'pdf', format: 'PDF', chapters: 248, curCh: 112, pct: 45, status: 'reading', pal: 'amber', coverStyle: 'scholar-folio', hours: 'còn ~4,4 giờ', quote: 'Tỷ lệ lề sách cổ điển kết hợp nhịp điệu dấu thanh tiếng Việt trên các mặt chữ Serif hiện đại.', summary: 'Chuyên khảo nghiên cứu lịch sử trình bày sách in và cấu trúc dấu tiếng Việt.', updatedAt: BASE_TS + 1800 },
  { id: 'elements-typo', title: 'Nguyên Lý Chữ In & Nhịp Đọc', author: 'Robert Bringhurst', translator: 'Lê Minh Khôi', genre: 'Nghệ thuật chữ in', kind: 'pdf', format: 'PDF', chapters: 398, curCh: 60, pct: 15, status: 'reading', pal: 'plum', coverStyle: 'scholar-folio', hours: 'còn ~11 giờ', quote: 'Chữ in tồn tại để tôn vinh nội dung văn bản chứ không phải để phô trương chính nó.', summary: 'Kinh thánh của ngành thiết kế chữ in và dàn trang sách hiện đại.', updatedAt: BASE_TS + 1750 },
  { id: 'kafka-bo-bien', title: 'Kafka Bên Bờ Biển', author: 'Haruki Murakami', translator: 'Dương Tường', genre: 'Hiện thực huyền ảo', kind: 'prose', format: 'EPUB', chapters: 49, curCh: 0, pct: 0, status: 'unread', pal: 'plum', coverStyle: 'literary-card', hours: '14 giờ', quote: 'Khi cơn bão đi qua, bạn sẽ không còn là con người từng bước vào cơn bão ấy nữa.', summary: 'Hành trình của cậu thiếu niên mười lăm tuổi tìm đến thư viện tư nhân Komura tại Takamatsu.', updatedAt: BASE_TS + 1700 }
];

export const CLOUD_CATALOG: CloudCatalogItem[] = [
  { id: 'dai-viet-su-ky', title: 'Đại Việt Sử Ký Toàn Thư (Trọn Bộ)', author: 'Ngô Sĩ Liên & Quốc Sử Quán', edition: 'Kho KeyV chú giải', genre: 'Lịch sử Việt Nam', cat: 'history', kind: 'prose', format: 'KVB', size: '3,4 MB', chapters: 124, pal: 'amber', coverStyle: 'classic-thread', summary: 'Bản chế bản điện tử sạch chuẩn KeyV Book Standard v1 kèm hệ thống chú thích địa danh và niên biểu bật mở tại chỗ.' },
  { id: 'tu-kho-toan-thu', title: 'Tứ Khố Toàn Thư — Phổ Lục Tuyển', author: 'Nhiều tác giả', translator: 'Viện Cổ học', genre: 'Tư liệu cổ học', cat: 'history', kind: 'prose', format: 'KVB', size: '3,8 MB', chapters: 94, pal: 'fjord', coverStyle: 'classic-thread', summary: 'Tuyển tập khảo cứu thư tịch, đồ đồng, văn phòng tứ bảo và nghệ thuật đóng sách cổ phương Đông.' },
  { id: 'trach-thien-ky', title: 'Trạch Thiên Ký', author: 'Miêu Nị', edition: '7 quyển · 1.185 chương', genre: 'Tiên hiệp · Kỳ ảo', cat: 'fantasy', kind: 'prose', format: 'KVB', size: '4,6 MB', chapters: 1185, pal: 'pine', coverStyle: 'wuxia-ink', summary: 'Gói chia nhỏ .kvb.gz cho phép bấm Đọc ngay chương đầu trong 0,25 giây không cần chờ tải trọn bộ 1.185 chương.' },
  { id: 'kien-van-tieu-luc', title: 'Kiến Văn Tiểu Lục', author: 'Lê Quý Đôn', translator: 'Phạm Trọng Điềm', genre: 'Lịch sử · Văn hóa', cat: 'history', kind: 'prose', format: 'EPUB', size: '0,9 MB', chapters: 32, pal: 'terracotta', coverStyle: 'classic-thread', summary: 'Bút ký khảo cứu lịch sử, chế độ, văn chương và phong tục Đại Việt từ thời Lý – Trần đến hậu Lê.' },
  { id: 'solaris', title: 'Solaris — Hành Tinh Đại Dương', author: 'Stanisław Lem', translator: 'Nguyễn Bích Lan', genre: 'Khoa học viễn tưởng', cat: 'classic', kind: 'prose', format: 'EPUB', size: '1,5 MB', chapters: 18, pal: 'plum', coverStyle: 'scifi-astral', summary: 'Kiệt tác triết học viễn tưởng về cuộc chạm trán giữa ký ức con người và đại dương có tri giác Solaris.' },
  { id: 'lone-wolf-manga', title: 'Sói Mang Con (Lone Wolf & Cub) — Tập 1', vol: '01', author: 'Kazuo Koike & Goseki Kojima', edition: 'Manga kinh điển · CBZ', genre: 'Truyện tranh · Manga', cat: 'comic', kind: 'comic', format: 'CBZ', size: '18,4 MB', chapters: 310, pal: 'charcoal', coverStyle: 'manga-tankobon', summary: 'Tải luồng từng trang qua vòng đệm Blob 5 trang, tự xén lề giấy và ghép trang đôi RTL.' }
];

export const SEED_CHAPTERS: KvbChapterRecord[] = [
  {
    key: 'tam-the-1:1',
    bookId: 'tam-the-1',
    chapterIndex: 1,
    title: 'Chương 14 — Bờ Vũ Trụ Hồng Ngạn',
    updatedAt: BASE_TS + 3000,
    blocks: [
      { type: 'subhead', text: 'Chương 14 · Trạm Radar Đỉnh Hồng Ngạn' },
      {
        type: 'p',
        runs: [
          { text: 'Gió tuyết Đại Hưng An Lĩnh quất rát qua vòm ăng-ten khổng lồ. Trong phòng điều khiển, ' },
          { text: 'Diệp Văn Khiết', bold: true },
          { text: ' lặng lẽ nhìn dải sóng tần số mặt trời đang khuếch đại tín hiệu lên hàng trăm triệu lần.' }
        ]
      },
      {
        type: 'quote',
        text: 'Đừng trả lời! Đừng trả lời!! Đừng trả lời!!! Chỉ cần các người trả lời, thế giới của các người sẽ bị định vị ngay lập tức.'
      },
      {
        type: 'author_note',
        text: 'Dữ liệu lưu theo chuẩn .kvb.jsonl v1 trong kho chapters của IndexedDB v2 (tương thích hai chiều với SPEDIT V2.2.0).'
      }
    ]
  },
  {
    key: 'kiem-lai:1',
    bookId: 'kiem-lai',
    chapterIndex: 1,
    title: 'Chương 223 — Ngõ Nê Bình Mùa Xuân',
    updatedAt: BASE_TS + 2750,
    blocks: [
      { type: 'subhead', text: 'Chương 223 · Vấn Kiếm Ngàn Dặm' },
      {
        type: 'verse',
        lines: [
          'Mồng hai tháng hai rồng ngẩng đầu,',
          'Thiếu niên gùi sách bước qua cầu.',
          'Một nhành hoa đào gõ tường đất,',
          'Mây trắng Ly Châu trôi về đâu.'
        ]
      },
      {
        type: 'p',
        text: 'Trần Bình An khẽ phủi bụi tuyết trên vạt áo vải thô, đặt hồ lô dưỡng kiếm xuống hiên gỗ cũ kỹ.'
      }
    ]
  }
];
