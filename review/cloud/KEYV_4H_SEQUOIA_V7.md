# KeyV 4H Sequoia v7

## Mở sách

Trên trang chủ, nút Đọc thử trước đây tìm phần tử của kệ cũ. ReaderContext nay lấy khung của mặt bìa đang chọn trước khi mở phòng đọc. CoverMotion phóng bìa trong 380 ms và chuyển mờ nền riêng trong 160 ms. Hoạt động cả khổ nhỏ và chế độ dọc. Giữ cách mở thẳng tới vị trí đã lưu khi đọc tiếp. Người tắt hiệu ứng lật hoặc bật giảm chuyển động sẽ vào thẳng phòng đọc.

## Lật giấy

Giữ một bộ tiêu đề và số trang ở mép giấy trong lúc lật. Bỏ số trang khỏi các bản sao dùng để lật. Nhận sự kiện kết thúc hiệu ứng của trình duyệt để đổi nội dung và số trang cùng lúc. Nếu không có Web Animations, trình lật nội dung vẫn có đường vẽ bằng requestAnimationFrame. Kiểm tra riêng thao tác lật ngược, hủy kéo và chuyển từ trang tên sang nội dung. Không thay đổi thuật toán chia trang.

## Kiểm chứng

Sau npm ci và npm run build, chạy npx playwright test --project=chromium sequoiaV7 turnContinuity4g. Sáu kiểm thử này đạt trên bản HTML cuối. Khi đặt KEYV_TEST_TRANSPORT=http, bốn kiểm thử coverMotion về bìa cứng, bìa mềm, nhấn nhanh và trang trắng cũng đạt. Bài cũ từng tìm nút tùy chỉnh khi công cụ đang thu gọn và đo tỉ lệ chữ khi trang trắng còn hiện. Đã điều chỉnh để mở công cụ, đi qua trang trắng rồi đo chữ. Bản ảnh minh họa lấy các mốc tĩnh trên Chromium Linux với dữ liệu kiểm thử Kiếm Lai. Chưa đo trên Windows hay Samsung A57 thực tế. Chưa chạy toàn bộ bộ kiểm thử.

## Bàn giao GitHub ngày 19/12/2026

Tiếp tục từ nhánh `codex/keyv-4h-sequoia`. Đã tích hợp [v5](KEYV_4H_SEQUOIA_V5.md), [v6](KEYV_4H_SEQUOIA_V6.md) và v7. [Gói ZIP gốc](KeyV_4H_v7_Ban_giao.zip) lưu các thay đổi cộng dồn so với 5e3dffb. Các dòng trong ZIP ghi chưa push phản ánh thời điểm đóng gói. Dùng tài liệu ngoài ZIP làm trạng thái hiện hành. Không áp dụng bản vá demo v5 vào ứng dụng.

SHA-256 của gói gốc là `918f261a6c9d8a4c6075cd8d1efb5ae6c0428c46f54761d0c9e661904033a896`.

[Ảnh chụp hiệu ứng mở sách và lật trang](KeyV_4H_v7_frames.webp) lấy từ Chromium Linux 1440 × 900. Hàng trên minh họa thao tác Đọc thử. Hàng dưới dùng dữ liệu thử Kiếm Lai. Khung hình tĩnh không xác nhận tốc độ trên thiết bị thực tế. Xem [bàn giao Cloud](../../CLOUD_HANDOFF.md) để kiểm tra tiếp.
