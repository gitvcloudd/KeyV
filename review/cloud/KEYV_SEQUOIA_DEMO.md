# KeyV 4H · Demo Sequoia 15 · 18/12/2026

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
