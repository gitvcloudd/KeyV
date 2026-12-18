# KeyV 4H · Sequoia v6

## Cuộn trên kệ

Ghi nhận trên Chromium Linux ở 1440 × 900. Đặt con trỏ giữa kệ, gửi một lần wheel dọc 110 px. Sau đó thực hiện 3 vòng, mỗi vòng gồm 16 lần xuống 70 px rồi 16 lần lên 70 px. V5 chặn 73/97 sự kiện, lần đầu dịch 0 px và đổi sách. V6 chặn 0/97, lần đầu đi 110 px và giữ sách. Khi con trỏ ở lề trái, cả hai bản đi 110 px từ lần đầu. Kết quả phụ thuộc nhịp nhập và máy chạy. Chưa có số đo khung hình từ máy của chủ dự án.

Mặc định dùng listener thụ động. Lăn ngang hoặc Shift kết hợp con lăn vẫn đổi sách. Trên desktop, Không gian có công tắc Lăn chuột để đổi sách ở đầu trang. Khi cuộn giảm tần suất vẽ thời tiết, tránh vẽ lại cảnh tĩnh và đặt lại trạng thái rê chuột trên kệ.

## Điều hướng

Logo, đường phân cách và ba mục ở trái. Tìm sách mở tìm kiếm bằng nút hoặc phím /. Mục đang mở có gạch chân. Dưới 980 px thu tìm kiếm thành biểu tượng. Khi cuộn qua các bìa nhiều màu, thanh trên có nền riêng. Giữ nhãn Không gian khi mở để tránh làm xê dịch ô tìm kiếm. Kiểm tra ảnh cả ngày và đêm. Tham khảo [Open Library](https://openlibrary.org/) và [Apple Books](https://support.apple.com/en-mn/guide/books/ibks1d8b1c37/mac).

## Nghiệm thu

Chạy npm test, npx playwright test --project=chromium sequoiaV6 và lặp lại với KEYV_TEST_TRANSPORT=http. Kiểm tra thủ công trên Windows với chuột và bàn di cảm ứng, đặc biệt khi con trỏ đi từ bìa xuống tủ sách. Kiểm tra trên A57 khi thanh địa chỉ đổi chiều cao. Chưa xác nhận trên các thiết bị này. Chưa chuyển P5.
