# KeyV · Phiên 4

## 14/12/2026 · Bản bàn giao hiện hành

Mở [KeyV-Phien-4.html](KeyV-Phien-4.html). Đọc [hướng dẫn](00-DOC-TRUOC.md) và [biên bản](review/P4.md) trước các ghi chú cũ. Nguồn 4G.5, mốc cục bộ b474f94. Desktop tự phân trang, ưu tiên thiết lập cũ. Kéo trang tên theo tay bằng cùng bộ dựng giấy với nội dung. Kiểm tra lượt đi, hủy, lật ngược, không ghi tiến độ đọc thử. Thành phần mới nằm trong src/reader/titlePull.ts. Xem các phép đo và nhật ký trong review/P4. Không đổi dữ liệu v2. Quay lui bằng gói 4G.5 ban đầu, giữ nguyên hồ sơ và đường dẫn. Chưa triển khai, chưa có phê duyệt UI.

## Lịch sử bàn giao

Nguồn chính handover_full/src_react_vite. Mở trực tiếp dist/KeyV-preview.html hoặc chạy npm ci, npm test, npm run build. Bản trước tích hợp ở KeyV_pre_integration_231.zip.

## Trang chủ
Thay Phiên 2 bằng Hiên sách v3 theo duyệt có điều kiện. Chỉ dùng summary cho giới thiệu trên trang chủ và hồ sơ. Giữ dữ liệu quote trong kho. Kệ thích ứng, bay và trả sách, nền tĩnh mặc định, tùy chọn bật chuyển động.

## Phòng đọc
Đối chiếu HTML KeyV bản 3 từ Telegram Desktop. Giữ React và mô hình neo chương, khối, phiên bản. Không chuyển mã đo DOM pagedStride từ bản cũ. Trang trái giới thiệu ở màn rộng, nếp gáy theo màu giấy. Chạm bìa đã gập để mở lại. Khi xem nội dung có 7 cỡ chữ 15–27 px và 3 màu giấy Ngà, Trắng, Đêm lưu cục bộ. Khi vùng nội dung có tiêu điểm, phím trái và phải cuộn theo chiều cao khung, có phần chồng để nối dòng. Chưa phân trang hai mặt, chưa lật tờ nội dung, chưa chuyển toàn bộ tính năng bản HTML cũ. Phần mẫu không ghi đè tiến độ.

## Xác minh
- Build TypeScript và Vite đạt. 8/8 test qua. Nhật ký trong review/integration.
- Edge chạy HTML offline. 5 ánh sáng × 3 thời tiết có draw và WebGL không báo lỗi. Thử mất và khôi phục context. Nền tĩnh 0, động 60, tắt lại 0 lệnh drawArrays trong mỗi 2 giây ở lần build trang chủ.
- Mở và gập cả hai loại bìa. Đổi cỡ chữ giữ đoạn p2 trong phép thử, màu giấy còn sau tải lại. Kiểm tra khung nội dung 320×568, 390×844, 844×390 và 1440×900. Chrome kiểm tra chọn nhanh, chạm, bàn phím, mốc 0%, sai phiên bản, đã hoàn tất và chế độ thiếu WebGL.
- Không thay schema IndexedDB. Chưa deploy, chưa đo máy Android thật. Nội dung Tam Thể chỉ dùng duyệt cá nhân.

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

Kết quả 2.3.6 · 11/11 kiểm thử đạt. Bản cài sạch và bản chính tạo cùng SHA-256 của KeyV-preview.html (6595711F1B41A82A3F1EFA5FFAC3BB42F467C9AED061DE4A220387681646DB79). Kiểm tra 27 tổ hợp khung nhìn và cỡ chữ, 20 khung hình mỗi chế độ file/web trên Edge desktop và Chrome mô phỏng điện thoại. Tab, đổi bìa, tải lại, ảnh lỗi, thoát giữa chuyển động, mở chương từ hồ sơ, trở về kệ và đọc tiếp tại 0% đều đạt.

## 13/12/2026 · 2.3.7 · Kiểm tra lại hai kiểu bìa
- Gỡ tùy chọn Mở tức thì và đường đọc/ghi cài đặt đó. Hệ thống vẫn tôn trọng giảm chuyển động của thiết bị. Luồng đọc tiếp giữ nguyên.
- Bìa cứng có rãnh bản lề, cạnh ván, lớp giấy tách khỏi nội dung và viền theo màu ấn bản. Bìa mềm có nếp gấp mảnh, mép sáng, bóng sát và 32 dải uốn trên cung tròn có chiều dài cố định. Đối chiếu trên Xứ Tuyết ở 2560 × 1480, bìa cứng bên trái của compare237.png.
- Build và 12 kiểm thử đạt. Các kết quả luồng đọc, dàn trang và hồi phục tiến độ thuộc vòng kiểm tra trước khi tinh chỉnh độ cong. Đã kiểm tra lại khung hình sau thay đổi. Không xác nhận hết tàn ảnh trong ChatGPT Desktop hoặc trên Android thật. Cần nghiệm thu thị giác trước khi đóng Phiên 3. Trong lúc chờ, tiếp tục các việc độc lập đã được giao và không làm thay đổi thiết kế.

## 13/12/2026 · 2.3.8 · Giảm hiệu ứng bìa trong Phòng đọc
- Theo hai ảnh Kiếm Lai trên Lazibook, tập trung khác biệt ở mép trái. Gáy cứng rộng 2%, rãnh ở khoảng 4%. Bìa mềm chỉ còn nếp gấp gần mép. Bỏ ánh sáng phủ rộng, dùng chung bóng nhẹ. Khi đóng, ẩn cạnh ruột giấy. Khi mở, cạnh hiện dần theo góc bìa.
- Giữ cơ chế chuyển động 650 ms, quy tắc vào phòng đọc và dữ liệu người dùng. Build và 12/12 kiểm thử đạt. Ảnh Xứ Tuyết trong compare238.png, bìa cứng trái, bìa mềm phải. Chưa nghiệm thu trên Android thật hoặc khung nhúng ChatGPT Desktop.

## 13/12/2026 · 2.3.9 · Kiểm tra cuối Phiên 3
- Tái hiện trên 2.3.8 với chương kiểm thử gồm 70 đoạn dài. Đã lưu p34, gập bìa, đổi từ 390 × 844 sang 844 × 390 rồi thoát. Trang ẩn dàn lại và ghi đè thành p64.
- ReaderBody chỉ ghi khi nội dung đang mở. Khi gập, ngừng hẹn giờ ghi và đặt lại trạng thái tương tác. useReadingLayout ghi nhớ vị trí trước khi ẩn kể cả khi sự kiện cuộn chưa đến.
- Dùng bản 2.3.9 để tiếp tục. Cài sạch, build, 12 kiểm thử và 27 tổ hợp bố cục đạt. Edge mở lại, Chrome thoát khi đang gập, cả hai tải lại đúng p34. Đã kiểm tra trên trình duyệt máy tính với khung nhìn mô phỏng, chưa kiểm tra Android vật lý hoặc khung ChatGPT Desktop.
- Kiểm tra lại sau khi build với playwright-core có sẵn hoặc đặt KEYV_PLAYWRIGHT tới thư mục mô-đun. Chạy node tests/readerRotation.browser.cjs msedge --reopen và node tests/readerRotation.browser.cjs chrome --reduce. Mỗi lần chạy dùng hồ sơ tạm.
- Chưa có phân trang toàn văn. Mốc bền vững là chương và khối nội dung. Phiên 4 cần quyết định cách lưu vị trí bên trong đoạn dài và thử dàn trang trước khi thêm lật trang.
