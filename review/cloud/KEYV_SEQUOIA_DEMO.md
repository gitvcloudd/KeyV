# KeyV 4H · Demo Sequoia 15 · 18/12/2026

> Tài liệu lịch sử 4H. Từ 01/01/2027 đã dừng Sequoia và Liquid Glass. Xem [tiêu chí mới](KEYV_P5_UI_RESEARCH.md).

## 18/12/2026 · Sequoia v3 đã có bản thử, chờ nghiệm thu 4H

Đọc [bản thử, số đo và kiểm chứng v3](KEYV_4H_SEQUOIA_V3.md). Trên codex/keyv-4h-sequoia đã sửa lịch vẽ nền, giao diện, hồ sơ, Aa, mục lục, độ cong bìa mềm và bóng giấy. Kiểm tra lại cuộn kệ, cảm giác lật và A57 thật. Chưa duyệt UI, chưa mở P5, main không đổi. Mốc trước phía dưới giữ làm lịch sử.


## 18/12/2026 · Tư liệu LaziBook PC đủ cho v3

Đã xem video desktop 16-07-18 và ba bản bổ sung về bìa, đọc và cài đặt. Đọc [chỉ mục video, timecode và hướng sửa v3](KEYV_LAZIBOOK_REFERENCE.md) trước khi mở video. Bản gốc còn ở Library; clip rút gọn giữ 60 fps nằm trên nhánh tư liệu riêng codex/keyv-lazibook-reference, không merge. Ưu tiên hiệu năng, header sáng/tối, hệ điều khiển chung, bảng Aa/mục lục thấp giữa desktop, lật hai chiều và phân biệt bìa cứng/mềm. Chưa thực thi v3, chưa nghiệm thu 4H, không đổi main. Chờ lượt sửa tiếp theo theo chỉ đạo của chủ dự án.

Tách từ 41167f4 của codex/keyv-4h-library. Dựng bằng npm ci và npm run build. Mở dist/KeyV-preview.html bằng hồ sơ trình duyệt riêng hoặc chạy npm run preview. Giữ IndexedDB v2 của KeyV, do đó cùng vùng lưu trữ có thể dùng chung dữ liệu. Không đưa dữ liệu cá nhân vào tệp bàn giao.

## Điều cần xem

1. Mở Kệ sách lúc sáng và tối. Đổi Không gian, chọn gáy sách rồi cuộn xuống Tủ sách. Trên cùng, nền trời đi qua thanh công cụ. Khi cuộn, nền thanh tách khỏi nội dung. Giữ kệ B và bìa gốc.
2. Trên điện thoại, thanh dưới có vùng riêng. Ở 430 × 691, phần trình diễn kết thúc tại y=631 và thanh dưới chiếm 60 px cuối khi không có safe area. Ở 360 × 635 mốc tương ứng là 575. Ở màn hình ngang thấp, cho phép cuộn để giữ cỡ chạm.
3. Chuyển qua Kho sách, mở lọc, xem hồ sơ và đối chiếu với sách trong tủ. Vào Nguồn & Tệp, kiểm tra việc chọn tệp mẫu. Bản này giữ cách tổ chức dữ liệu hiện tại. Dãy cuộn theo danh mục và thẻ giới thiệu mới chưa triển khai.
4. Mở sách, vào Aa và chỉnh chữ, giãn dòng, giấy, phông hoặc tab Trang. Thanh trượt đặt gần nhóm nhanh. Bảng nổi giữ kích thước giấy khi mở. Không thay bộ lật trang, chưa xử lý riêng chênh lệch hai chiều.

## Kiểm chứng Cloud

Chromium Linux, ảnh trang chủ ở 360 × 635, 390 × 844, 430 × 691, 740 × 360, 1440 × 900 và 2560 × 1600. Kiểm tra thêm hồ sơ, Kho sách, Nguồn và bảng Aa ở 430 và 1440. Ảnh có cố định giờ và giảm chuyển động. Cần thử trên A57 khi thanh địa chỉ thay đổi, mở bàn phím, kéo ngang và vuốt sát thanh dưới. Chưa nghiệm thu giao diện.

Playwright trên HTML trực tiếp đạt 4 ca data4a, 3 ca chạm điều hướng và 2 ca Aa. HTTP đạt 3 ca điều hướng và 2 ca Aa. Hai ca Aa chạy lại riêng sau khi sửa kỳ vọng của test theo bước nút tăng chữ hiện có (19 lên 21 px, thanh trượt mới có bước 1 px). Lượt đầu có xung đột tệp trace khi hai lượt cùng ghi báo cáo. npm run test:pwa đạt 2/2. Không đại diện toàn bộ bộ kiểm thử.

## V2

Phản hồi trên v1 có cảm giác buồn nôn khi lật. Không yêu cầu người dùng thử lặp đi lặp lại. Trong Aa, Trang, chọn Tắt nếu cần. Chưa xác nhận mức thoải mái trên A57.

Đối chiếu Screen_Recording ngày 14/12 (114820, 8,8 đến 11 giây, bảng Trang ở 19 và 41 giây), 11/12 (082527, khoảng 23 giây, chiều ngược) và 13/12 (124716, 30 đến 34 giây, chọn giấy và phông). Video 16/12 dài 47,5 giây chủ yếu là thư viện. Không đưa bản ghi cá nhân vào Git.

Ở chế độ một trang, trang đích nằm yên, mặt sau gập không in chữ để tránh hai lớp nội dung trùng lặp. Khác video có vết mực rất nhạt. Hai trang vẫn cần in đúng trang bên kia gáy. Bù co ngang ở chiều ngược, giảm nghiêng trên màn rộng, dùng chung quỹ đạo gập dưới và thời lượng cơ sở 420 ms. Giữ chế độ giảm chuyển động. Không viết lại hiệu ứng bìa hay phân trang. Bảng Aa neo dưới trên di động, cao hơn khi có nhiều tùy chọn. Bảng Trang thu thấp khi cuộn dọc. Desktop duy trì bảng bên phải vì video tham chiếu là điện thoại.

Thanh trên thêm nền cục bộ ở hai đầu, giảm tỷ lệ màu nền khi cuộn từ 91% còn 68%, căn giữa từng cặp biểu tượng và chữ độc lập với chấm báo. Không đổi đường dẫn nội bộ hay vùng cuộn dưới.

Linux Chromium Cloud, npm run build thành công. sequoia.spec.cjs đạt 8/8 khi mở tệp trực tiếp và 3/3 ca mới qua HTTP. Đã xem ảnh dừng giữa hai chiều ở 430 × 691 và 1440 × 900. Script chụp riêng hết thời gian khi mở sách desktop ở 4,2 giây, đã chụp được khi cho phép chờ tải lâu hơn. Không sửa ngưỡng kiểm thử Playwright. Chưa kiểm chứng Android thật, cảm giác chuyển động hay toàn bộ hồi quy.

## Phản hồi thực tế v2 và chuẩn bị đối chiếu LaziBook PC

18/12/2026. Người dùng đã thử HTML v2 (mã sản phẩm 4084a4d), gửi năm ảnh desktop và sẽ quay thêm phòng đọc LaziBook PC. Sequoia 15 vẫn là lựa chọn duy nhất, chưa duyệt giao diện.

### Phản hồi trực tiếp

- Hiệu năng trang chủ kém, khựng và giảm FPS khi lia chuột. Background và phong cảnh cũng giật. Đây là lỗi trải nghiệm ưu tiên cao. Các kiểm thử chức năng trước đây không đo hiệu năng chuyển động.
- Header sáng: logo KeyV không cần nằm trong nền trắng riêng, có thể giữ logo trực tiếp trên cảnh hoặc chỉ viền mỏng khi cần. Cụm công cụ bên phải chưa đẹp; người dùng thấy phiên bản nền tối đẹp hơn. Giữ Trang chủ, Kho sách, Nguồn & Tệp.
- Giao diện trang chủ và phòng đọc vẫn thiếu thống nhất. Giảm nhẹ độ rộng vùng bóng giữa hai trang, đồng thời giảm độ đậm và vùng phủ bóng ở hai mép ngoài. Giữ cảm giác quyển sách có chiều sâu, không làm phẳng trang.
- Hiệu ứng mở bìa chưa thể hiện rõ khác biệt giữa bìa cứng và bìa mềm.
- Bảng Aa trên desktop vẫn nằm ở cạnh phải, chưa đạt. Mục lục, tìm trong sách và dấu trang nhìn chưa theo Sequoia. Ảnh minh họa cho thấy hộp thoại có nhiều khoảng trống khi danh sách ngắn, tab và trường nhập bo dạng viên thuốc, nút đóng tròn lớn, hàng chương tách thành thẻ nổi. Đây là các điểm cần xem xét cùng video PC. Chưa chốt chính xác vị trí/bố cục mới.
- Video mobile đã có đủ từ các lượt trước; không yêu cầu quay lại. Chờ tư liệu PC để xác lập bố cục và chuyển động desktop, giữ giao diện riêng của KeyV và hướng Sequoia.

### Chuẩn bị vòng cải thiện kế tiếp (đề xuất của trợ lý, chưa phải quyết định duyệt)

1. Đo thời gian khung hình và trace khi lia chuột liên tục trên kệ, khi nền chạy độc lập, khi cuộn và khi mở phòng đọc. So sánh v2 cùng điều kiện với baseline 4H. Dùng màn 1440×900, 2560×1600 và thiết bị mô phỏng mobile. Tách chi phí render phong cảnh, compositing, blur, repaint và event chuột trước khi tối ưu. Kiểm tra giảm chuyển động và không chạy cảnh không nhìn thấy. Không tắt mặc định cảnh chuyển động hoặc thay hình ảnh để che vấn đề. CPU/GPU Cloud là môi trường đối chiếu tương đối, cần trải nghiệm máy thật để kết luận.
2. Header giữ logo trên nền cảnh, tinh chỉnh cụm điều khiển sáng/tối dựa vào độ tương phản và chất liệu. Giữ điều hướng căn giữa, dock cố định, tránh nền trắng lớn hay hiệu ứng blur tốn chi phí.
3. Đồng bộ hệ điều khiển cả ứng dụng: kiểu chữ, màu, viền, nút, trạng thái chọn/focus, ô tìm kiếm, tab và bảng nổi. Phân biệt điều khiển ứng dụng với giấy và serif của tác phẩm. Điều chỉnh nhẹ gradient gáy và mép ở cả hai chiều lật, các kiểu giấy và bìa, tránh chuyển màu/bóng đột ngột lúc kết thúc.
4. Đối chiếu video PC theo khung hình khi nhận được. Kiểm tra đường mở bìa/phần gập mềm thực tế, bìa cứng quay nguyên tấm quanh gáy; thử đủ đóng/mở, bìa sang giới thiệu, một/hai trang và hai chiều lật. CoverMotion.tsx đã có hai đường render và inferDefaultBinding đọc bindingMode; việc tồn tại trong mã không chứng minh hiệu ứng nhìn thấy khác biệt. Kiểm tra binding và các lớp thực tế trước khi thay thuật toán.
5. Chọn vị trí, kích thước, nhóm điều khiển Aa và mục lục desktop sau đối chiếu video. Giữ khả năng tìm, dấu trang và cấu trúc mục lục, cân nhắc danh sách gọn với hàng chọn rõ và khoảng trống phù hợp số lượng chương. Mobile giữ bảng nổi thuận tiện đã xác lập và không thêm chức năng ngoài phạm vi.

Chỉ cập nhật ghi chép ở mốc này. Không sửa sản phẩm, không xuất v3, không nghiệm thu Phiên 4H, không merge/deploy. Tiếp tục bằng đầu nhánh Sequoia mới nhất sau khi có video PC hoặc yêu cầu tiếp theo. Bảo toàn tất cả phản hồi trước đây và kiến trúc local-first.
