# KeyV · Bàn giao Phiên 5 · cập nhật 20/12/2026

## 20/12/2026 · P5.2 tiếp quản, mục lục EPUB có đích chữ

Đầu nhánh trước sửa `5c9c2a9`, main `c2150484` (4H v8); tiếp tục trên codex/keyv-p5. Chromium cục bộ chỉ có wrapper, thiếu /opt/codex/browsers/chromium; dùng Actions, không merge/deploy. Run [50627217531](https://github.com/gitvcloudd/KeyV/actions/runs/50627217531) đã hoàn tất: 188 ca mỗi transport, HTML 132 đạt/56 lỗi, HTTP 131 đạt/57 lỗi, build/unit/PWA đạt. Ca EPUB2/3 đạt HTTP, HTML timeout khi click Nguồn & Tệp trước khi nhập. Run [50627246500](https://github.com/gitvcloudd/KeyV/actions/runs/50627246500) đối chiếu 4H chạy 60 ca mỗi transport, 53 lỗi/7 đạt; 53 tên ca lỗi trùng P5 trong mỗi transport (không chứng minh cùng nguyên nhân). HTML thêm EPUB, pagedTouchPolish và sequoiaV6 tìm kiếm. HTTP thêm sequoiaV6 tìm kiếm, hai ca bảng đọc sequoiaV3 và lật 1 trang. Có giả định cũ về số lượt qua trang trắng/giới thiệu; còn lỗi mốc chữ, viewport và điều hướng phải phân loại riêng, không hạ assertion.

Đã triển khai projection mục lục gốc EPUB2/3 vào Reader: ánh xạ fragment sang blockId và offset UTF-16 theo text đã chuẩn hóa; giữ cây nav/NCX, byte nguồn và thứ tự spine độc lập; đích chưa xác minh hiện không khả dụng, không tự chuyển về đầu chương. Danh sách các phần theo spine vẫn mở được; EPUB nhập ở mốc cũ chưa có projection giữ mục lục spine, chưa tự migration/re-import. Dùng revision nguồn và xác minh liveChapter/matchesLocation sẵn có, không đổi schema IndexedDB. Bổ sung fixture nested TOC, đích inline và đích thiếu, ca mở sách nhập thật và mở/đóng chú thích, điều hướng đúng vị trí sau reload. npm ci thành công, unit 66/66 và build TypeScript/Vite/HTML offline/PWA shell đạt (282 tài nguyên); cảnh báo chunk JS > 500 kB còn tồn tại. Chromium cục bộ chưa có binary. Chờ kết quả Actions theo SHA mã. P5.1/P5.2 chưa nghiệm thu, chưa P5.3/P6. Tiếp theo xác minh fixture, luồng UI và mốc đọc; bổ sung CSS/font/link an toàn và audit mẫu hợp pháp.

Ngày 19/12/2026, chủ dự án đã chấp nhận 4H Sequoia v8 để chuyển sang P5. Mục tiêu là ghép đủ tính năng trước khi đánh giá toàn cảnh UI. Không coi đây là duyệt phát hành sản phẩm.

## Nguồn chuẩn và trạng thái

| Phạm vi | Trạng thái |
| --- | --- |
| 4H | Kết thúc vòng nghiệm thu riêng; mã v8 ở 91e3372 và biên bản ở 0332212 |
| P5 | Đã sửa đường nhập thật KVB/TXT; còn gate browser P5.1 và phần P5.2–P5.5 |
| Nhánh phát triển | codex/keyv-p5, kế thừa toàn bộ đầu nhánh 4H tại commit chốt |
| main | Đã hợp nhất 4H v8 theo lệnh của chủ dự án; mốc mã `402e2e7` |
| P6–P9 | Chờ mốc phụ thuộc; P8A Editor trước P8B kho chung |

Kết quả v8 đã có: 54 kiểm thử đơn vị, 31 ca HTML, 15 ca HTTP, 2 ca PWA và kiểm tra trang chủ đạt trên Linux. Chưa có xác nhận toàn bộ kiểm thử trên Windows, macOS hoặc Galaxy A57 thật. Không suy ra đã hết lỗi UI. Xem [v8](KEYV_4H_SEQUOIA_V8.md) để tra bằng chứng, số đo và giới hạn.

## Mốc hiện hành

Xem [kết quả P5.1](KEYV_P5_1_INGEST.md): 60/60 unit Node, build đạt, browser bị chặn do thiếu executable/CDN 403. Mã mới giữ nguồn và báo đúng định dạng chưa có adapter; chưa nghiệm thu UI. Tiếp tục gate browser thật và EPUB P5.2, không coi P5.1 đã qua nghiệm thu.

## Phạm vi P5 và nguyên tắc đã duyệt

Theo [lộ trình P5–P9 sửa ngày 20/12/2026](KEYV_ROADMAP_P5_PLUS.md), KVB là chuẩn tối ưu nội bộ, không phải định dạng bắt buộc người dùng chuyển đổi sang. Tách mô hình dữ liệu sách chung khỏi định dạng KVB v1 (.kvb.jsonl), giữ tương thích ngược. Editor Engine tự động bảo toàn trước rồi chuẩn hóa kỹ thuật an toàn, giữ file nguồn và tài nguyên, không sửa văn phong hoặc xóa mục lục nhúng. Không liên kết bắt buộc với Spedit.

P5.1 kiểm kê hiện trạng, regression KVB v1, IndexedDB và hợp đồng adapter; P5.2 Engine nhập thực EPUB/TXT/MD/KVB, giữ ngữ nghĩa và tài nguyên, mục lục đa cấp, chú thích có popup/đi và quay lại, liên kết, ảnh, thơ, bảng, CSS/font; P5.3 mở rộng ebook văn bản (MOBI, PRC ebook, AZW/AZW3 không DRM, HTML, DOCX) và pipeline nhập nhiều; P5.4 tủ cá nhân; P5.5 sao lưu/khôi phục và nghiệm thu. EPUB fixed-layout nhận diện từ P5, hoàn thiện kết xuất P7. P6 lo truyện tranh, P7 PDF và tương thích mở rộng, P8A KeyV Editor riêng để chế bản, P8B kho sách chung, P9 đồng bộ. Không giả vờ hỗ trợ tệp chưa qua mẫu thử.

Việc đầu tiên: đọc `src/types/keyv.ts`, `src/db/storageAdapter.ts`, `src/db/bookMutations.ts`, `src/store/fileIngestActions.ts`, `src/db/parseTextBlocks.ts` và test hiện có. KVB v1 là dữ liệu khối/chương, chưa đủ biểu đạt PDF/CBZ/EPUB phức tạp; đường nhập còn tạo hồ sơ và thông số giả. Khóa regression trên mẫu KVB hợp lệ, 0%, dấu trang, preview, mở lại offline, tệp có hồ sơ thiếu nội dung. Viết hợp đồng adapter và mô hình chung (metadata/nguồn/TOC/tài nguyên/mốc + payload reflow/fixed/image), chọn cách giữ nguyên và tham chiếu nguồn theo hash. Chỉ nâng schema sau khi thử di trú trên bản sao, không xóa dữ liệu thật. Trước khi viết từng adapter, lập kế hoạch kỹ thuật và ca kiểm thử cụ thể; dùng test fail rồi pass, chạy npm test, npm run build, hồi quy browser/HTTP/PWA khi phù hợp. Dùng mẫu có quyền sử dụng; không ghi nội dung riêng vào repo.

Điều kiện nghiệm thu: sách nhập thực đọc được, bảo toàn nội dung, cảnh báo rõ phần không hỗ trợ, mở lại offline; không có tiến độ/số chương giả. Chú thích không làm mất vị trí, mục lục nhúng không bị xóa. Kiểm tra độ mượt/độ phủ, bìa thật, Sequoia 4H, thiết bị desktop/mobile. Không thay số test cho nghiệm thu UI. Hỗ trợ từng định dạng cần có ma trận bằng chứng, chưa cam kết thời điểm phát hành.

## Điều giữ từ 4H

Giữ phong cách Sequoia 15, kệ B và ba khu vực Trang chủ, Kho sách, Nguồn & Tệp. Giữ trải nghiệm sách liên tục, mặc định phân trang/giả lập/lật giấy theo từng sách, công cụ nổi thống nhất, chuyển động popup và hỗ trợ giảm chuyển động. Giữ local-first, IndexedDB v2 và mốc chữ; chỉ nâng schema nếu có căn cứ và kiểm chứng di trú. Đọc thử không làm đổi tiến độ.

Đưa các vấn đề về độ mượt trên thiết bị thật, độ rõ header sáng/tối, cảm giác lật giấy, popup và tương tác cảm ứng vào hồi quy khi tích hợp chức năng mới. Chỉ sửa sớm nếu gây cản trở chức năng, mất dữ liệu hoặc lỗi rõ. Đánh giá thẩm mỹ toàn cảnh cùng chủ dự án trên bản tích hợp. Không làm lại giao diện từ đầu.

Sau mỗi phần cập nhật START_HERE.md và KEYV_PROJECT_MEMORY.md, ghi kết quả thực tế, môi trường và việc còn lại. Không tự merge main hay deploy. 

