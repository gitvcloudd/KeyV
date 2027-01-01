# KeyV · Nghiên cứu giao diện sau P5

Ngày 01/01/2027. **Chưa chọn ngôn ngữ thiết kế mới.** Chủ dự án bỏ cả macOS Sequoia và Liquid Glass. Cách triển khai hiện tại chưa đạt độ nhất quán và tổ chức chức năng mong muốn. Liquid Glass có rủi ro về độ phù hợp với trang đọc và tải đồ họa. Đây là lo ngại cần cân nhắc, chưa phải kết quả đo trên máy thật.

[Khảo sát ngày 25/12](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/review/cloud/KEYV_P5_UI_RESEARCH.md) và các bản 4H chỉ để tra cứu. Kế hoạch UI-0 đến UI-8 dựa trên Liquid Glass không còn là chỉ dẫn triển khai. Không thay toàn bộ UI trong khi dọn tài liệu.

## Cần giải quyết

- Trang chủ có lúc chìm tiêu đề trên nền sáng. Nút, nhóm thao tác, trạng thái chọn, khoảng cách và lớp nổi chưa nhất quán. Rà thứ bậc chữ, khả năng nhận ra vùng chạm và đường quay lại trước khi chọn màu, độ bo hay hiệu ứng.
- Giữ ba điểm đến Trang chủ, Kho sách, Nguồn & tệp. Kiểm kệ cuộn ngang liên tục, đưa sách về giữa, nhô, nghiêng, tách sách bên cạnh, tiêu đề một dòng, thao tác chuột và cảm ứng. Giữ công tắc nền, ánh sáng theo giờ và điều chỉnh tay. Không áp trần sản phẩm 10 cuốn. Phân biệt kích thước cửa sổ kết xuất với số sách người dùng duyệt được.
- Bìa dọc, ngang, vuông, hẹp và thiếu ảnh cần đủ cạnh. Đối chiếu gáy, bản lề, mặt cắt bìa cứng/mềm, khung và vùng chạm. Bảo toàn phần giấy đọc và mốc chữ. Không để công cụ che nội dung.
- Ảnh Android của LaziBook gợi ý tách nơi duyệt nguồn khỏi tài khoản, đồng bộ và bộ nhớ. Học cách hiển thị lần đồng bộ gần nhất, kết quả phục hồi và chuyển cấp cài đặt. Kiểm nguy cơ bộ lọc chiếm màn hình, thanh dưới che hàng cuối và khoảng trắng dư. Không lấy giao diện Apple hay LaziBook làm mẫu bắt buộc.

## Cách đánh giá hướng mới

Khi được giao thiết kế, kiểm kê luồng mở sách, tìm, nhập, đọc tiếp, đổi cài đặt và quay lại. Xác định việc nào bị che, khó tìm hoặc mất ngữ cảnh. So phương án bằng cùng nội dung và tác vụ trên mẫu tương tác tách khỏi sản phẩm. Chưa chốt nền, màu, phông điều khiển, vật liệu hay hình dạng nút.

Kiểm desktop 1440 × 900 trở lên, mobile 360 đến 430 px, 430 × 691, chiều ngang, nền sáng và tối, bàn phím và thanh trình duyệt. Đánh giá độ dễ đọc, thao tác một tay, số bước, khả năng dùng bàn phím, giảm chuyển động, độ trễ và khung hình chậm. Tách desktop và mobile theo không gian thực. Đo trên cấu hình đại diện trước khi kết luận hiệu năng. Chỉ áp dụng sau khi đánh giá phương án.
