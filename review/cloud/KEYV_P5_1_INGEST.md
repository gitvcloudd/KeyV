# KeyV P5.1 | Nền nhập sách thật, mốc đầu (20/12/2026)

> Lịch sử. Dùng [điểm bắt đầu hiện hành](../../START_HERE.md) cho trạng thái và quyết định mới nhất.

Nền mã 4H v8, tài liệu lộ trình `0c69430` trên `codex/keyv-p5`. Snapshot local final8: đối chiếu SHA blob GitHub của 12 tệp nguồn/kiểm thử liên quan trước khi sửa, trùng khớp. Môi trường local không có checkout GitHub đầy đủ, dùng bản sao cô lập và bàn giao các tệp thay đổi qua GitHub connector. Không đổi main.

## Kiểm kê và sửa

- Trước đây `parseTextBlocks` cắt 24 dòng TXT, 40 dòng KVB, bỏ lỗi JSON, tự chèn nội dung khi tệp trống. `fileIngestActions` tạo hồ sơ nhị phân với số chương/trang giả, tiến độ 6%, chương nhập không có `preview:false`. Nay không còn đường nhập báo thành công giả.
- `src/engine/bookModel.ts`, `textAdapters.ts`, `importBook.ts`: mô hình reflow độc lập UI, adapter TXT/MD dạng văn bản thuần và KVB JSONL (khối phẳng hoặc bản ghi chương tuyến tính đầy đủ, không DRM). Giữ tất cả dòng, mã hóa UTF-8 strict hoặc UTF-16 có BOM, giữ ký tự tổ hợp; giữ chú thích, runs, ID khối, thứ tự chương. KVB chưa hỗ trợ cấu trúc volume/part hoặc manifest ngoài hai dạng trên, báo lỗi thay vì bỏ dữ liệu. Chưa nhận diện chương TXT, chưa render Markdown, chưa có EPUB parser.
- Nguồn nguyên byte dạng Blob, SHA-256, tên và format; ID ấn bản lấy hash. Giới hạn thử 32 MiB mỗi tệp, tối đa 16/lần; tệp vượt giới hạn nhận thông báo riêng. Adapter đăng ký theo đuôi cho hai nhóm ban đầu, kiểm tra dữ liệu text/JSON; nhận diện chữ ký định dạng nhị phân thuộc bước tiếp.
- `src/db/importedBook.ts`: một transaction IDB v2 cho books, chapters và assets_settings (gốc + chỉ mục chương), không nâng schema. RAM fallback vẫn hoạt động và báo không bền vững. Nhập trùng không đổi sách/tiến độ; nếu hồ sơ backup tồn tại nhưng chưa có nguồn, hiện báo trùng, nối lại file là việc P5.5, không ghi đè tùy tiện.
- `LibraryContext`, `BatchImportHub`, `SourcesHubPage` hiển thị kết quả từng file ngay cả khi toàn bộ lỗi, không tạo bìa giả cho EPUB/PDF/CBZ chưa hỗ trợ. Giữ UI Sequoia hiện có; chưa nghiệm thu phần thông báo bằng ảnh thật. Không sửa animation/phòng đọc 4H.

## Kết quả kiểm chứng

- Trước thay đổi: npm test 54/54. Test mới đỏ 4/4 đúng lỗi (24/40 dòng, chapter preview và số chương giả, tạo bốn hồ sơ lỗi). Test legacy helper đỏ 24 thay vì 75. Sau sửa: npm test 60/60, gồm 6 ca mới (`tests/ingestP5.test.cjs`), chạy Node RAM fallback; có source bytes, UTF-16, KVB JSONL cuối dòng, hai chương, chú thích, mốc 0% và trùng, tệp hỏng/rỗng. Không thay thế kiểm chứng IndexedDB thật.
- npm run build thành công, tạo HTML standalone/PWA shell 282 assets. SHA-256 HTML: `2f316d7f3c9bcba267cfc45a2d0086adda0da498500dcfe8a7a59d7218109a7e`. Vite cảnh báo bundle JS >500 kB như vấn đề hiệu năng cần theo dõi.
- `tests/browser/ingestP5.spec.cjs` thêm ca chọn KVB + EPUB chưa hỗ trợ, đọc record/blob từ IDB và reload offline. Chưa chạy được: Chromium wrapper /usr/bin/chromium thiếu /usr/lib/chromium/chromium, cài Playwright Chromium bị CDN 403. Không tuyên bố browser/HTTP/PWA hoặc thiết bị thật đã pass. Chưa test rollback IDB khi quota/collision, khôi phục mốc qua UI sau reload, mở đọc từ bìa, popup chú thích. Chưa duyệt UI.

## Tiếp theo

P5.1 còn gate trên browser thật (file/HTTP, mở bài đọc thật, lưu và đọc tiếp 0%, dấu trang, nhập trùng, quota/abort, migration không đổi schema). P5.2 bắt đầu adapter EPUB 2/3 theo tài liệu lộ trình: spike thư viện ZIP/XML an toàn offline, đọc spine/nav/NCX, tài nguyên, CSS/font, liên kết và chú thích, giữ source, không xóa TOC nhúng. Chọn fixture tự tạo/có quyền. Chưa đưa Editor làm việc thủ công vào P5. P5.3–P5.5 và P6–P9 chưa thực hiện.
