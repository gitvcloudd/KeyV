# P5 · Nghiệm thu hồi quy ngày 22/12/2026

**Chưa đạt toàn bộ.** Chromium Linux chạy đủ 192 kịch bản trên HTML ngoại tuyến và 192 trên HTTP. Có 152 kịch bản đạt cả hai, 32 lỗi cả hai và 8 chỉ lỗi một môi trường. Không có ca bỏ qua hoặc chạy lại trong Full. 72 lượt lỗi tương ứng 40 kịch bản. Cần xác minh từng nguyên nhân trước khi quy lỗi cho sản phẩm.

Mã sản phẩm [4eccbee](https://github.com/gitvcloudd/KeyV/commit/4eccbeea707c86add99bcd4b3cad3d1097dd94e2), bộ kiểm tra [a1fda34](https://github.com/gitvcloudd/KeyV/commit/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7). [Full 50875499581](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581) so với [lần trước](P5_INTEGRATION_REGRESSION.md) trên 2b2a5aa. Lần này điều chỉnh dữ liệu mẫu, cách mở trang trắng, chuyển chế độ và thao tác với công cụ trong 18 tệp kiểm thử. Chênh lệch bao gồm cả thay đổi kiểm thử và biến động thời gian chạy.

| Môi trường | Đạt cả hai lần | Từ lỗi sang đạt | Từ đạt sang lỗi | Vẫn lỗi | Đạt hiện tại | Lỗi có trong lịch sử | Lỗi ngoài lịch sử |
|---|---:|---:|---:|---:|---:|---:|---:|
| file | 133 | 23 | 6 | 30 | 156 | 32 | 4 |
| http | 130 | 26 | 6 | 30 | 156 | 31 | 5 |
| Tổng | 263 | 49 | 12 | 60 | 312 | 63 | 9 |

Từ 275 lên 312 lượt đạt. So sánh gần nhất dùng tên tệp, tên đầy đủ và môi trường. Phân loại lịch sử dùng danh sách gốc [50650824244](regression-baseline.json), không thay đổi tiêu chí đạt.

[Quick 50875499634](https://github.com/gitvcloudd/KeyV/actions/runs/50875499634) đạt 97/97 kiểm thử đơn vị, build, 14/14 HTML, 14/14 HTTP và 2/2 PWA. Bộ sáu tệp sách độc lập đạt ở [lần kiểm tra mã sản phẩm](https://github.com/gitvcloudd/KeyV/actions/runs/50870578926), không chạy lại trong Quick này.

Trong Full, sáu kịch bản thuộc epubP5, formatsP53, ingestP5 và personalP5 đạt cả hai môi trường. Kiểm tra sao lưu dấu trang, tìm kiếm từ bìa, chuyển chương bằng cuộn, vuốt hoặc nút, mở Đọc thử và giữ số trang ở 430 và 1440 px đều đạt. Vẫn cần xử lý các phép đo kệ điện thoại, công cụ đọc và thao tác kéo giấy bên dưới. Chưa có bằng chứng nghiệm thu trên điện thoại thật hoặc macOS.

## Kiểm tra tách riêng

[Chạy tuần tự 50878864977](https://github.com/gitvcloudd/KeyV/actions/runs/50878864977) trên 35a4fe1 giữ nguyên mã sản phẩm, ca kiểm thử và thời hạn. Chọn hợp của 12 lượt mới lỗi so với lần trước và 9 lượt ngoài lịch sử, loại trùng theo tên còn 12 kịch bản. Chạy từng kịch bản một lần ở mỗi môi trường với một worker, không ghi đè kết quả Full. Đạt 24/24 lượt. Kết quả khác giữa hai lần cho thấy ca chưa ổn định, chưa đủ để kết luận nguyên nhân.

Cả 12 lượt từ đạt sang lỗi và 9 lượt ngoài danh sách lịch sử đều đạt khi chạy riêng. Hai tập này trùng 6 lượt. Kiểm tra cả hai môi trường còn bao phủ thêm một lượt HTML của stale-chapter4a. Tổng cộng 16 trong 72 lượt lỗi Full đạt khi chạy riêng. 56 lượt còn lại thuộc 28 kịch bản đã lỗi cả hai môi trường từ lần trước và có trong danh sách lịch sử. Chưa chạy riêng 28 kịch bản này.

[Quick 50878864957](https://github.com/gitvcloudd/KeyV/actions/runs/50878864957) trên 35a4fe1 cũng đạt 97 đơn vị, 14 HTML, 14 HTTP và 2 PWA. [Manifest Drive](https://drive.google.com/open?id=1OETsKxM0_Oa6qMX7ni2oq7lY_3V7AQcW) khớp một phần 1.410.098 byte. Job Full bốn nhóm không chạy lại trên commit chỉ thêm công cụ chẩn đoán.

## Thứ tự xử lý sau nghiệm thu

1. Kiểm tra lại kệ ở 390 px và vùng an toàn, thông báo đọc thử ở 320 px, khổ giấy sau khi quay về chế độ một trang và vị trí số trang trong lúc kéo. Đối chiếu ảnh và số đo thực tế trước khi sửa giao diện.
2. Tách trường hợp bài kiểm tra còn dùng thanh công cụ cũ, mong đợi hiệu ứng mờ hoặc bỏ qua trang đầu khỏi sai lệch thực tế. Với bảng, ảnh và dấu trang phải chạy tới bước xác minh dữ liệu, không suy diễn từ lỗi trước đó.
3. Đo thời gian khởi tạo IndexedDB và độ ổn định khi hai worker chạy đồng thời. Lần chạy riêng chỉ thay đổi phạm vi và mức song song, chưa chứng minh được yếu tố nào gây lỗi. Giữ nguyên điều kiện đạt và kiểm tra lại cả hai môi trường sau sửa.

## Những ca chưa đạt

Mỗi ô ghi kết quả HTML rồi HTTP. Dấu ✓ là đạt, L là lỗi trong danh sách lịch sử, M là lỗi ngoài danh sách, dấu chấm là không thuộc lần kiểm tra riêng. Mô tả ghi điểm dừng của Full.

| Ca | Trước | Full | Tách riêng | Quan sát |
|---|---|---|---|---|
| [bookEntry4g](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/bookEntry4g.spec.cjs#L7) · 4G: touch, reverse, cancel and keyboard traverse both book leaves without writing the preview | L L | L L | . . | Sau khi chuyển sang cuộn dọc và kéo xuống, trạng thái là title thay vì content. Kiểm tra thao tác về đầu sách. |
| [content4c](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/content4c.spec.cjs#L162) · 4C: a saved cell inside nested overflow remains visible after rotation and mode changes | L L | L L | . . | Nút Tùy chỉnh đọc chưa nhận được lần bấm khi đổi chế độ. Chưa kiểm tra xong ô đã lưu. |
| [content4c](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/content4c.spec.cjs#L228) · 4E: the copy of a scrolled table preserves its position without cancelling the turn | ✓ ✓ | M ✓ | ✓ ✓ | Trên HTML, hàm showTools tìm reader-toolbar trong lúc công cụ nhỏ chưa hiện. Chưa kéo bảng. |
| [gestureModes](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/gestureModes.spec.cjs#L52) · same controls and physical bounds across scroll and page modes | L L | L L | . . | Không chạm được nút Trang trong bảng tùy chỉnh. |
| [indexFigures4g](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/indexFigures4g.spec.cjs#L198) · 4G.0: opening from the shelf does not skip the 4F uncaptioned first plate for the next text | L L | L L | . . | Dừng ở trang tên sách trước khi tới ảnh không chú thích. |
| [lazibookHandoff](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/lazibookHandoff.spec.cjs#L155) · local structured edition keeps heading text, order and reading position | ✓ ✓ | L ✓ | ✓ ✓ | HTML hết 30 giây trong kiểm tra ấn bản có cấu trúc. |
| [mobile-home](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/mobile-home.spec.cjs#L25) · mobile home: the selected cover stays proportional across browser-height changes | L L | L L | . . | Kệ ở 390 px dịch khoảng 79 px khi đổi chiều cao. Kiểm lại khi thanh trình duyệt thu vào. |
| [mobile-home](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/mobile-home.spec.cjs#L99) · mobile home: dynamic bottom safe area moves only the dock, not the book, shelf or canvas | L L | L L | . . | Sai lệch 10 px ở phép đo vùng an toàn. |
| [navigation4d](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/navigation4d.spec.cjs#L83) · 4D: inspect an NFD match across runs, reflow, restore results and sentence without writing | ✓ ✓ | M ✓ | ✓ ✓ | HTML hết thời gian khi kiểm tra tìm kiếm văn bản NFD. |
| [navigation4d](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/navigation4d.spec.cjs#L186) · 4D: 2,400 chapters, virtual TOC, title filter, jump, focus restore, bounded cancel | ✓ ✓ | L L | ✓ ✓ | Hết thời gian khi lọc mục lục 2.400 chương. |
| [navigator4g](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/navigator4g.spec.cjs#L101) · 4G.6: 1,000 indexed rows, keyboard travel and accent-insensitive title filtering | ✓ ✓ | L L | ✓ ✓ | HTML hết 30 giây, HTTP chưa khởi tạo xong IndexedDB trong 6 giây. |
| [navigator4g](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/navigator4g.spec.cjs#L126) · 4G.6: keep a highlighted phrase and jump to its exact bookmark after font reflow, cancel then confirm delete | L L | L L | . . | Hết thời gian bấm reader-nav-open trước bước xác minh dấu trang. |
| [pageControls4e](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pageControls4e.spec.cjs#L90) · 4E: one slow corner drag, reversal, cancellation, pinch and back during a drag | L L | L L | . . | Thao tác kéo, đảo chiều và hủy vượt 30 giây. |
| [pageControls4e](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pageControls4e.spec.cjs#L149) · 4E: keyboard, Back, settings, fold and quick exit cancel only the unfinished leaf | L L | L L | . . | Lớp giấy chưa có trạng thái flip như dự kiến. |
| [pagedMaterial](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pagedMaterial.spec.cjs#L45) · edge is wider and upper and lower pulls lift differently | L L | L L | . . | Góc kéo trên và dưới khác dấu so với kỳ vọng của phép đo. |
| [pagedTouchPolish](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pagedTouchPolish.spec.cjs#L19) · the expand button keeps a readable fill and Aa tabs hold their frame | L L | L L | . . | Hình chữ nhật của bảng Aa thay đổi khi đổi thẻ. |
| [pagedTouchPolish](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pagedTouchPolish.spec.cjs#L40) · short center movements stay on the sheet and the first folio lands at the live position | L L | L L | . . | Số trang trên mặt giấy nền chưa khớp kỳ vọng trong lúc kéo. |
| [pageFaces4e](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pageFaces4e.spec.cjs#L84) · 4E: single folds the actual grapheme slices forwards/back; cancel keeps the same point | L L | L L | . . | JSON nhận undefined khi đọc dữ liệu lát chữ. Chưa kết luận mất chữ. |
| [pageFaces4e](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/pageFaces4e.spec.cjs#L84) · 4E: double folds the actual grapheme slices forwards/back; cancel keeps the same point | L L | L L | . . | JSON nhận undefined khi đọc dữ liệu lát chữ. Chưa kết luận mất chữ. |
| [paperStability4b](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/paperStability4b.spec.cjs#L177) · 4B: legacy width stays with its previous mode after switching and reloading | L L | L L | . . | Đổi một trang sang hai trang rồi quay lại cho chiều rộng 596 thay vì 587 px. |
| [reader-viewport](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/reader-viewport.spec.cjs#L6) · portrait: give the chapter room without hiding the notice or shrinking touch targets | L L | L L | . . | Thông báo đọc thử có trong DOM nhưng tỷ lệ nhìn thấy bằng 0. CSS reader-paged-tools.css thu phần này còn 1 px trên máy nhỏ. |
| [readerFocus4d](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerFocus4d.spec.cjs#L38) · 4D: center, F2, keyboard, sheets, simulated visual keyboard and Back leave the same glyph and no writes | L L | L L | . . | Trạng thái tập trung sau chạm là false thay vì true. |
| [readerPocket](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerPocket.spec.cjs#L6) · phone tools keep paper and marker, expose search directly and return focus to Aa | L L | L L | . . | Ca cũ tìm reader-pocket-tools, giao diện nhỏ hiện dùng reader-page-tools. |
| [readerProportionsR3](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerProportionsR3.spec.cjs#L4) · R3 stable book 390x670 auto | L L | L L | . . | Không thấy reader-toolbar trên điện thoại. Kiểm tra bộ điều khiển thu gọn. |
| [readerProportionsR3](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerProportionsR3.spec.cjs#L4) · R3 stable book 390x844 scroll | L L | L L | . . | Không thấy reader-toolbar trên điện thoại khi cuộn. |
| [readerR4](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerR4.spec.cjs#L39) · R4 original HTML font list and paper-tinted glass | L L | L L | . . | Ca cũ yêu cầu blur, kiểu thực tế là none. Đối chiếu quyết định thiết kế trước khi sửa. |
| [readerR4](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerR4.spec.cjs#L78) · R4 usable print area and capacity 1707x944 | L L | L L | . . | Chênh lệch đo được xấp xỉ 6, yêu cầu lớn hơn 6. |
| [readerR4](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readerR4.spec.cjs#L78) · R4 usable print area and capacity 390x670 | L L | L L | . . | Chưa vào được nội dung đã phân trang trong 10 giây. |
| [readingStyle4c](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readingStyle4c.spec.cjs#L23) · 4C: switch colour, spacing, weight, running text and folio without changing the reading mark | L L | L L | . . | Số nhóm Số trang trên giấy khác kỳ vọng. |
| [readingStyle4c](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readingStyle4c.spec.cjs#L88) · 4C: user-selected fonts only, missing font fallback, delayed selection cannot win | L L | L L | . . | Không tìm được trạng thái cần kiểm tra trên reading-open. |
| [readingStyle4g](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/readingStyle4g.spec.cjs#L6) · 4G.1: Aa shows full named samples, preserves both tones and stays operable on short screens | L L | L L | . . | Chiều rộng đo được 792 px, kỳ vọng tối thiểu 880 px. |
| [sequoia](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/sequoia.spec.cjs#L70) · Lật giấy › Hai chiều trên 2 trang | ✓ ✓ | ✓ M | ✓ ✓ | HTTP hết thời gian chờ reader-pages. |
| [sequoiaV3](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/sequoiaV3.spec.cjs#L24) · Bảng đọc neo dưới, giữ khổ giấy 1440 | ✓ ✓ | ✓ M | ✓ ✓ | HTTP chờ khởi tạo IndexedDB quá 6 giây. |
| [sequoiaV3](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/sequoiaV3.spec.cjs#L24) · Bảng đọc neo dưới, giữ khổ giấy 2560 | ✓ M | M ✓ | ✓ ✓ | HTML hết 30 giây khi kiểm tra bảng đọc. |
| [sequoiaV6](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/sequoiaV6.spec.cjs#L52) · Điều hướng và tìm kiếm | M M | M M | ✓ ✓ | Hết 30 giây khi bấm tìm kiếm sau chuỗi đổi kích thước. |
| [sequoiaV8](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/sequoiaV8.spec.cjs#L30) · Moving ink is registered to each leaf 1440 head | ✓ ✓ | ✓ M | ✓ ✓ | HTTP chờ khởi tạo IndexedDB quá 6 giây trước thao tác lật. |
| [sequoiaV8](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/sequoiaV8.spec.cjs#L98) · Cancel a lifted corner without committing another spread | ✓ M | ✓ M | ✓ ✓ | HTTP chờ khởi tạo IndexedDB quá 6 giây trước thao tác hủy. |
| [stale-chapter4a](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/stale-chapter4a.spec.cjs#L110) · 4A: stale same-key source reopens from dossier, repairs only its row and crosses to the exact neighbor | L L | L L | . . | Hết thời gian khi thử mở lại chương có nội dung cũ. |
| [stale-chapter4a](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/stale-chapter4a.spec.cjs#L140) · 4A: live body replacement with an unchanged sidecar preserves the old marker and requires reopening | L ✓ | L L | ✓ ✓ | HTTP không bấm được gáy Kiếm Lai trong 10 giây. |
| [titlePull](https://github.com/gitvcloudd/KeyV/blob/a1fda34f11d9ca7a8bafdf66bbbd419eaed1aca7/tests/browser/titlePull.spec.cjs#L3) · physical title follows finger before release, cancel and repeat | L L | L L | . . | Không tìm được nội dung mặt sau khi kéo trang tiêu đề bằng ngón tay. |

## Ca chuyển từ lỗi sang đạt

- file, http · anchor4a.spec.cjs · 4A: changed revision cannot resume or replace old position without visible movement
- file, http · bookDefaults.spec.cjs · book preferences survive reload and do not leak to another title
- file, http · bookEntry4g.spec.cjs · 4G: one touchscreen tap turns only one leaf across the first-page boundary
- file, http · chapterSpreads4b.spec.cjs · 4B: odd spread and three chapters preserve every source interval on a full round trip
- file, http · content4c.spec.cjs · 4C: local note returns focus without a turn or write; title, subtitle, poem and source stay separate
- file, http · content4c.spec.cjs · 4C: compact scroll keeps both Vietnamese accent edges after one step
- file, http · data4a.spec.cjs · 4A: rereading keeps completion until movement, remembers it once, and cannot finish a partial book
- file, http · gestureModes.spec.cjs · center touch policy slide
- file, http · gestureModes.spec.cjs · center touch policy flip
- file, http · pagedFrontTools.spec.cjs · paged cover search can preview a result and return to the cover without saving
- file, http · paperStability4b.spec.cjs · 4B: single, double and auto keep distinct measures through reflow, reload and reset
- http · paperStability4b.spec.cjs · 4B: resizing the desktop window also retains hysteresis without overwriting the saved measure
- file, http · personalP5.spec.cjs · P5 personal shelf: detach, reconnect by hash and restore on clean device
- file · reader-controls.spec.cjs · 4B controls: symmetric paper, hysteresis, reset, keyboard and cancellation
- file, http · reader-controls.spec.cjs · 4B controls: an exact chapter crossing does not silently hop over a removed neighbor
- file, http · reader-portrait-margin.spec.cjs · 4B portrait paper leaves symmetric space and keeps settled text and controls
- file, http · reader239.spec.cjs · dossier: chapter entry returns to the same dossier and focused chapter
- file, http · reader239.spec.cjs · first-open: stop at cover and wait for the reader to open it
- http · readerBalance4g.spec.cjs · 4G: desk tools stay off the paper and phone overlays preserve the page and saved location
- file, http · readerProportionsR3.spec.cjs · R3 stable book 900x1440 auto
- file, http · readerProportionsR3.spec.cjs · R3 stable book 980x1680 auto
- file, http · readerProportionsR3.spec.cjs · R3 stable book 1200x1920 auto
- http · sequoiaV3.spec.cjs · Bảng đọc neo dưới, giữ khổ giấy 2560
- file, http · slideGlass.spec.cjs · slide reveals the actual first page under a held pull at 360
- file, http · slideGlass.spec.cjs · slide reveals the actual first page under a held pull at 980
- http · stale-chapter4a.spec.cjs · 4A: aborted neighbor repair rolls back, manual retry succeeds, removal never skips a gap
- file, http · titlePull.spec.cjs · physical title follows mouse before release, cancel and repeat

## Bằng chứng và cách kiểm tra lại

Các gói Full chỉ lưu phần bằng chứng được chọn do dung lượng. Đối chiếu SHA của commit, mã lần chạy, tên, kích thước và SHA-256 từng phần từ metadata Drive với manifest. Không xác nhận đã khôi phục toàn bộ trace. Bảng số liệu lấy từ nhật ký đầy đủ của bốn job.

| Nhật ký | Manifest Drive | Số phần | Byte nén | Phạm vi |
|---|---|---:|---:|---|
| [157033208846](https://github.com/gitvcloudd/KeyV/actions/runs/50875499634/job/157033208846) | [quick](https://drive.google.com/open?id=14c2IZ79F7IEvS8vOFj_GL9MVHu3oaKvG) | 1 | 1418867 | Đầy đủ |
| [157033209393](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581/job/157033209393) | [full-shard-3](https://drive.google.com/open?id=10nj9-bXYYgNDooRgntr3VgRSLDRSQnsx) | 6 | 18728117 | Rút gọn |
| [157033209683](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581/job/157033209683) | [full-shard-1](https://drive.google.com/open?id=1F8_W92RLFrYaqhEij_cNfO8iIuwEhv0u) | 3 | 7129201 | Rút gọn |
| [157033208911](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581/job/157033208911) | [full-shard-2](https://drive.google.com/open?id=1Bkzx9m8yALVNzdA_b7cfrPVPz4WZjkwF) | 6 | 17771320 | Rút gọn |
| [157033209404](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581/job/157033209404) | [full-shard-4](https://drive.google.com/open?id=1CKVz3E_fkp1wxFH835gpG370ctM_OR5H) | 6 | 16039341 | Rút gọn |

Tạo danh sách từ thư mục dự án bằng `npm run test:browser -- --list > chromium-list.txt`. Lưu bốn nhật ký hoàn chỉnh của mỗi lần Full dưới dạng .txt vào hai thư mục riêng, rồi chạy `node review/testing/compare-p5.cjs chromium-list.txt before after > comparison.json`. Công cụ từ chối kết quả thiếu, trùng, sai tổng, sai danh sách hoặc lỗi runner. Khi đủ dữ liệu nhưng vẫn có ca lỗi, công cụ xuất JSON và trả mã 1. Đã kiểm tra với hai lần Full và sáu trường hợp dữ liệu hỏng.

Sau khi build, chạy riêng bằng `node review/testing/isolate-p5.cjs file` và `node review/testing/isolate-p5.cjs http`. Có thể kích hoạt job chẩn đoán bằng nhãn `[p5-isolate]` khi đẩy thay đổi thuộc đường dẫn của workflow. Kết quả chẩn đoán lưu trong nhật ký Actions. Không dùng kết quả này thay cho Full.
