# KeyV v2 · Phiên 3

Kiểm thử trình duyệt dùng Playwright đã chốt trong devDependencies. Bắt đầu từ [hướng dẫn Cloud/Linux/Windows và GitHub Actions](review/BROWSER_TESTING.md); không cần máy Windows hoặc KEYV_PLAYWRIGHT. Chạy npm run test:browser:install, npm run test:browser:check, npm test, npm run build, npm run test:browser và npm run test:browser:http sau npm ci. Cơ chế cũ mô tả trong lịch sử phía dưới được thay bằng hướng dẫn này.

Bản 2.3.9 · 13/12/2026. Đã tích hợp Hiên sách v3, dùng giới thiệu tác phẩm, thêm màu giấy và cỡ chữ. Xem INTEGRATION.md.

Nguồn tiếp nối từ Phiên 2 v6.0: React 18, TypeScript, Vite, IndexedDB v2 và phong cảnh WebGL1 hai lượt. Giữ Quiet Gallery, sách CSS 3D và quỹ đạo rút/cất sách; không thêm Three.js hay thư viện hoạt ảnh.

## Chạy và build

```sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Mở http://127.0.0.1:4173. Khi phát triển dùng `npm run dev`. Trên Vercel chọn Vite, build `npm run build`, thư mục kết quả `dist`; chưa deploy trong lần bàn giao này.

**Mở trực tiếp bằng nhấp đúp:** dùng `dist/KeyV-preview.html`, được tạo sau mỗi lần build và chứa sẵn mã ứng dụng/CSS. `index.html` ở thư mục nguồn hoặc `dist/index.html` là điểm vào cho Vite/web hosting, không dùng qua `file://`. Bản xem trực tiếp nhúng phông chữ và giấy phép; dữ liệu của địa chỉ file có thể tách khỏi dữ liệu ở localhost, tùy trình duyệt.

## Đã triển khai

- Phân biệt bìa cứng/mềm trên kệ, giá đọc và hồ sơ, lưu lựa chọn theo ấn bản.
- Mở/gập bìa 650ms: bìa cứng xoay phẳng quanh bản lề; bìa mềm cong hình trụ bằng 32 dải CSS 3D, một nguồn SVG dùng chung.
- Phòng đọc có tờ gác, trang tên, xem nội dung, quay về bìa và thoát về ngữ cảnh trước đó.
- Lần đầu qua bìa/trang tên; đọc tiếp vào thẳng nội dung. Neo gồm khóa chương, ID khối và phiên bản nội dung; không dùng số trang phụ thuộc màn hình.
- Đọc chương KVB khả dụng từ IndexedDB, render các khối cơ bản. Chỉ chương `preview: false` mới ghi tiến độ; bản cũ chưa xác nhận được coi là mẫu. Thiếu neo phù hợp có thông báo rõ.
- Lưu khi cuộn và khi thoát, cập nhật chỉ số đọc về thư viện; dữ liệu thử không ghi đè tiến độ thật.
- Khóa tương tác nền, giữ tiêu điểm trong phòng đọc, hỗ trợ Escape, reduced motion và hủy chuyển động khi resize/thoát. Phong cảnh ngừng vẽ trong phòng đọc.

## Dữ liệu và giới hạn

`src/reader/tamTheFixture.json` chứa 140 đoạn chương “Biên giới Khoa học” trích từ EPUB người dùng cung cấp để review cá nhân. Đây không phải sách xuất bản trong kho mặc định. Fixture chỉ thay nội dung mẫu Tam Thể, nhường ưu tiên cho chương đầy đủ đã xác nhận; không ghi tiến độ của fixture.

Đây là phần nối trình đọc tối thiểu: nội dung cuộn trên trang phải ở desktop. Phân trang, chuyển trang 410ms, chú thích/ruby, tìm kiếm và trình đọc đầy đủ thuộc Phiên 4. Pipeline nhập đa định dạng thuộc Phiên 5; kho chung thuộc Phiên 8; đồng bộ Drive thuộc Phiên 9; Notebook làm sau chức năng chính. Chưa có tài khoản hay backend đồng bộ.

Bản HTML dùng được ngoại tuyến. Chưa có PWA. Kiểm thử Chromium với kích thước giả lập chưa thay thế kiểm tra Android thật.

## Cấu trúc phần mới

- `src/reader/ReaderContext.tsx`: vòng đời, entry point, trả ngữ cảnh.
- `src/reader/CoverMotion.tsx`, `coverGeometry.ts`, `CoverArtwork.tsx`: chuyển động và bề mặt bìa.
- `src/reader/contentBridge.ts`, `ReaderBody.tsx`, `persistence.ts`: truy vấn chương, khôi phục/lưu neo.
- `src/db/chapterAccess.ts`: truy vấn chương riêng, không tải toàn bộ nội dung sách.
- `src/styles/reader*.css`: phòng đọc với màu giấy độc lập giao diện thư viện.
- `tests/coverGeometry.test.cjs`: độ cong, tính liên tục và hai đầu chuyển động.
- `tests/readerData.test.cjs`: neo 0%, merge backup, cập nhật dữ liệu, KVB sai cấu trúc và timeout phông.

Xem ngưỡng cảnh báo 350 dòng cho TS/TSX/CSS tại [AGENTS.md](AGENTS.md). Ghi nhớ toàn dự án ở [KEYV_PROJECT_MEMORY.md](KEYV_PROJECT_MEMORY.md), cập nhật theo mốc, không có lịch tự động. Các kịch bản hiện hành ở `tests/browser/` dùng trình duyệt kiểm thử riêng; không chạy chúng trong hồ sơ người dùng thật.

## 13/12/2026 · KeyV 2.3.3 · Quy tắc vào phòng đọc
- Lần đầu dừng ở bìa đóng, tự chạm bìa hoặc nút mở. Đọc tiếp có mốc hợp lệ vào thẳng nội dung, kể cả 0%. Chỉ có phần trăm hoặc mốc sai thì về bìa. Chọn chương cụ thể từ mục lục vào thẳng chương.
- Căn giữa bìa, đồng bộ bản lề với tờ gác, ổn định khung khi gập trên điện thoại. Kiểm tra bìa cứng và mềm, giữ vị trí sau gập, Chrome khôi phục p32 không qua bìa. Build và 8 test đạt. Chờ duyệt chuyển động trên thiết bị thật.

## 13/12/2026 · KeyV 2.3.4
Tái hiện lỗi tàn dư trên cả file và HTTP cục bộ, 20 khung hình trước sửa trùng nhau. Bỏ hòa mờ giữa bìa và trang trái. Chỉ hiện trang trái khi mở xong, ghép dải bìa mềm có phần chồng mép và dùng một mặt SVG khi đóng. Cắt mặt sau tại gáy khi hiển thị một trang. Kiểm tra Edge desktop và Chrome mobile mô phỏng bằng review/integration/frames.cjs. Chưa thử thiết bị Android thật. Quy tắc đọc tiếp của 2.3.3 giữ nguyên.

## 13/12/2026 · 2.3.5 · Phòng đọc
- Khôi phục cạnh bìa trên dưới, giới hạn phối cảnh, tách hai mặt theo góc nhìn. Chrome và Edge đã kiểm tra từng khung hình, chưa xác minh khung xem trước ChatGPT Desktop. Lỗi riêng của khung nhúng còn mở.
- Mở sách cho ấn bản chưa có nội dung, chỉ hiện giới thiệu và tên sách, bỏ nút dẫn tới trang lỗi. Không suy ra Đọc tiếp từ phần trăm trong hồ sơ.
- Thu bóng gáy và chừa khoảng riêng cho chữ. useReadingLayout tính số dòng theo vùng đọc và giữ mốc chữ khi đổi cỡ, co giãn cửa sổ. Chế độ hiện tại là cuộn, chưa hoàn tất phân trang hai mặt. Kiểm tra 27 tổ hợp cỡ chữ và viewport, lề tránh bóng ít nhất 22px ở khung hai mặt, sai số đầu đoạn thử tối đa 2px. Build và 8 test qua. Đọc tiếp đúng p32 tại 0%. Xem review/integration/layout.cjs, layout.log, final235.log, frames.cjs và ảnh check235, mobile235.
- Tiêu chí các vòng tiếp theo gồm kiểm tra khung hình trung gian, cạnh bìa, khoảng an toàn gáy, nội dung thiếu, chữ dài, co giãn giữa chương, đọc tiếp và thiết bị thật. Chưa duyệt Phiên 3.

## 13/12/2026 · 2.3.6 · Bàn giao kỹ thuật Phiên 3
- Lần đầu dừng ở bìa. Chạm bìa hoặc chọn Mở bìa sách để xem trang tên. Desktop giữ phần giới thiệu bên trái theo bản tích hợp. Gập và mở trong 650 ms. Bìa cứng xoay nguyên tấm, bìa mềm uốn theo 32 dải.
- Đọc tiếp vào đúng khối của chương nếu mốc còn hợp lệ, kể cả khi hiển thị 0%. Hồ sơ chỉ liệt kê chương khả dụng, chọn chương đi thẳng tới nội dung. Khi quay lại, khôi phục sách đang chọn hoặc chương trong hồ sơ. Sách thiếu nội dung vẫn xem được giới thiệu và trang tên. Tam Thể có chương thử Biên giới Khoa học, không ghi tiến độ thử.
- Kiểm tra bằng npm ci, npm test và npm run build. Bản xem trực tiếp dist/KeyV-preview.html có phông nhúng. Dùng dist/index.html qua máy chủ web. Hai cách chạy có vùng dữ liệu trình duyệt riêng.
- Phạm vi kiểm chứng gồm Edge và Chrome trên Windows, chế độ màn hình nhỏ mô phỏng. Chưa xác nhận trên Android thật hoặc khung nhúng ChatGPT Desktop. Chưa triển khai Vercel.
- Chờ người dùng duyệt thị giác. Phiên 4 sẽ phân trang toàn văn, lật giấy, bổ sung công cụ đọc và giữ mốc theo nội dung khi dàn lại. Phiên 5 xử lý nhập sách. Notebook làm sau các chức năng chính.

## 13/12/2026 · 2.3.7 · Kiểm tra lại hai kiểu bìa
- Gỡ tùy chọn Mở tức thì và đường đọc/ghi cài đặt đó. Hệ thống vẫn tôn trọng giảm chuyển động của thiết bị. Luồng đọc tiếp giữ nguyên.
- Bìa cứng có rãnh bản lề, cạnh ván, lớp giấy tách khỏi nội dung và viền theo màu ấn bản. Bìa mềm có nếp gấp mảnh, mép sáng, bóng sát và 32 dải uốn trên cung tròn có chiều dài cố định. Đối chiếu trên Xứ Tuyết ở 2560 × 1480, bìa cứng bên trái của compare237.png.
- Build và 12 kiểm thử đạt. Các kết quả luồng đọc, dàn trang và hồi phục tiến độ thuộc vòng kiểm tra trước khi tinh chỉnh độ cong. Đã kiểm tra lại khung hình sau thay đổi. Không xác nhận hết tàn ảnh trong ChatGPT Desktop hoặc trên Android thật. Cần nghiệm thu thị giác trước khi đóng Phiên 3.

## 13/12/2026 · 2.3.8 · Giảm hiệu ứng bìa trong Phòng đọc
- Theo hai ảnh Kiếm Lai trên Lazibook, tập trung khác biệt ở mép trái. Gáy cứng rộng 2%, rãnh ở khoảng 4%. Bìa mềm chỉ còn nếp gấp gần mép. Bỏ ánh sáng phủ rộng, dùng chung bóng nhẹ. Khi đóng, ẩn cạnh ruột giấy. Khi mở, cạnh hiện dần theo góc bìa.
- Giữ cơ chế chuyển động 650 ms, quy tắc vào phòng đọc và dữ liệu người dùng. Build và 12/12 kiểm thử đạt. Ảnh Xứ Tuyết trong compare238.png, bìa cứng trái, bìa mềm phải. Chưa nghiệm thu trên Android thật hoặc khung nhúng ChatGPT Desktop.

## 13/12/2026 · 2.3.9 · Kiểm tra cuối Phiên 3
- Tái hiện trên 2.3.8 với chương kiểm thử gồm 70 đoạn dài. Đã lưu p34, gập bìa, đổi từ 390 × 844 sang 844 × 390 rồi thoát. Trang ẩn dàn lại và ghi đè thành p64.
- ReaderBody chỉ ghi khi nội dung đang mở. Khi gập, ngừng hẹn giờ ghi và đặt lại trạng thái tương tác. useReadingLayout ghi nhớ vị trí trước khi ẩn kể cả khi sự kiện cuộn chưa đến.
- Dùng bản 2.3.9 để tiếp tục. Cài sạch, build, 12 kiểm thử và 27 tổ hợp bố cục đạt. Edge mở lại, Chrome thoát khi đang gập, cả hai tải lại đúng p34. Đã kiểm tra trên trình duyệt máy tính với khung nhìn mô phỏng, chưa kiểm tra Android vật lý hoặc khung ChatGPT Desktop.
- Kiểm tra lại sau khi build với playwright-core có sẵn hoặc đặt KEYV_PLAYWRIGHT tới thư mục mô-đun. Chạy node tests/readerRotation.browser.cjs msedge --reopen và node tests/readerRotation.browser.cjs chrome --reduce. Mỗi lần chạy dùng hồ sơ tạm.
- Chưa có phân trang toàn văn. Mốc bền vững là chương và khối nội dung. Phiên 4 cần quyết định cách lưu vị trí bên trong đoạn dài và thử dàn trang trước khi thêm lật trang.
