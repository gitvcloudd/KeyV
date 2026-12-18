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
