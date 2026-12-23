# P5 · Cấu trúc EPUB và phong cách dàn trang

## Tiêu chí
Xem KEYV_PROJECT_MEMORY.md, mục 23/12/2026. Cần nghiệm thu trực quan trên thiết bị thật. Các tệp EPUB cá nhân không được đưa vào mã nguồn hay artifact CI.

## Đã triển khai
- Metadata EPUB có căn cứ từ body/sole wrapper, cấp h1–h6. Ưu tiên tiêu đề thật thay cho nhãn chung. Bìa trùng được bỏ qua trong thứ tự đọc khi ảnh đã xác nhận, giữ khóa chương và neo cũ. Nếu không có ảnh bìa manifest, body có vai trò cover và chỉ chứa một ảnh không caption mới đủ làm ứng viên.
- Mục lục nguồn giữ nguyên ở publication và readingToc. Mục lục hiển thị bổ sung phần bị thiếu có catalog hợp lệ cùng revision và tiêu đề thực có block ID. Nhãn bổ sung phân biệt với nguồn; không tự đặt đích cho fragment hỏng.
- Trang nhan đề, thông tin bản quyền/đề tặng, tiêu đề liên tiếp, đoạn đầu và phân cảnh được trình bày khác. Ngắt dòng br ở văn xuôi tiếp tục nằm trong run gốc; thơ khai báo theo semantic/class giữ kiểu verse. Đoạn trống có br/NBSP được chuyển thành khoảng nghỉ trước block kế tiếp mà không tạo ký tự giả. Chỉ áp dụng chữ đầu lớn cho đoạn đầu thật.
- Aa có bốn phong cách theo sách, thêm lựa chọn chữ đầu Tự động/Lớn/Màu nhấn/Thường và tiêu đề Giữa/Trái/Gọn. Chọn thiết lập chung để trả lại tùy chỉnh chung. Phông, căn chữ, cách đoạn, giãn dòng, thụt đầu, kiểu đầu/tiêu đề của phong cách lưu theo ID sách. Màu giấy/cỡ chữ/độ đậm, thiết lập số trang và khung vẫn dùng cơ chế cũ.
- Chỉ metadata mới áp dụng ở lần nhập EPUB mới; sách đã nhập vẫn dùng nhận diện từ block cũ, bổ sung phần theo catalog và phong cách. Không tự di trú/reimport để tránh thay đổi neo hoặc ghi đè chỉnh sửa.
- Ca gestureModes ở bản trước lỗi khi animation bị thay thế trước khi promise finished hoàn thành. Bản mới chờ không còn animation chạy/pending rồi thực hiện toàn bộ kiểm tra hình học cũ. Không thêm retry hay nới kiểm tra.

## Nghiệm thu
Unit 107/107; build standalone/PWA shell. Smoke 21 ca/transport, có ca mới nguồn EPUB có phần thiếu, hai cấp tiêu đề, khoảng ngắt, bìa/nhan đề và tùy chỉnh per-book. Full theo SHA mới. Kiểm tra corpus riêng bằng XML ElementTree và marker độc lập; Chromium cục bộ chưa có binary. Không gọi đây là nghiệm thu Android. Còn phải đánh giá các ấn bản EPUB đóng gói lỗi, CSS nguồn có ý nghĩa nhưng chưa được projector hỗ trợ, SVG nhiều lớp, nhận diện tiểu mục khi source không cung cấp heading, cải thiện lựa chọn phong cách và phân trang lật hai chiều bằng ảnh thực.
