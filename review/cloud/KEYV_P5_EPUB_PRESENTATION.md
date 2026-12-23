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

## Kết quả theo mã sản phẩm 1323055
- Quick 51211103709: 107/107 unit, build, 21/21 HTML, 21/21 HTTP, PWA 2/2, corpus công khai 6/6. JSON xác nhận zero skipped / unexpected / flaky cho ba bộ Playwright. Lỗi AbortError trước đây đã qua.
- Full 51211103723: bốn shard lần lượt 54, 46, 48, 49 ca trên mỗi transport; 394/394 lượt đều đạt. PWA 2/2; Drive đã lưu bằng chứng cả bốn shard.
- Corpus riêng cục bộ với XML ElementTree: 6 mẫu đọc được, 3175 phần, 6312 mốc đầu/cuối khớp oracle; một mẫu SVG phức tạp vẫn bị từ chối trước ghi. Thử thêm bản Khu Rừng Đen Tối trên Drive (khác ấn bản ảnh anh gửi) nhận diện cover trùng và bắt đầu phần 2. Đây là đối chiếu bộ nhập, không phải chạy browser trên ebook cá nhân.
- [Quick manifest](https://drive.google.com/open?id=1ltuZL12e-r2MTO5L8rFFRUQUqgdqP7Uj): 3.771.027 byte, SHA-256 406d70649dc4cab628cddc508f1c136099e20a0398f362547314e7788aac50b6, tải về và kiểm tra đúng hash. Đã xem ảnh 430×691 ở cả hai transport. Mở đầu/tiểu mục, chữ cái N cùng dòng thân bài, dấu * * * có khoảng nghỉ, br của đoạn văn được giữ. Ca thử dùng EPUB tự tạo có cấu trúc tương ứng. Công cụ nổi hiện trong ảnh; chưa duyệt trên Samsung thật.
- [HTML độc lập phiên bản 1323055](https://drive.google.com/file/d/1ZzpJJGR0evJ7yySSDiZ64T6wbt4XnTmv/view?usp=drivesdk), 6.283.980 byte, SHA-256 3ff2dac73ad854504f325733e19bb062889f7b42f0aaad63f0333a59d457205e. Link và kích thước đã xác nhận trong thư mục đích. Không chứa corpus thử riêng.
- Chốt kỹ thuật của đợt bổ sung; P5 vẫn mở chờ đánh giá cấu trúc và kiểu dàn của nhiều ấn bản trên thiết bị thật. Không mở P6, merge hoặc deploy.
