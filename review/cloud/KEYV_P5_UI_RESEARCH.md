# KeyV · Nghiên cứu giao diện sau P5

Ngày 01/01/2027. **Chưa chọn ngôn ngữ thiết kế mới.** Chủ dự án bỏ cả macOS Sequoia và Liquid Glass. Cách triển khai hiện tại chưa đạt độ nhất quán và tổ chức chức năng mong muốn. Liquid Glass có rủi ro về độ phù hợp với trang đọc và tải đồ họa. Đây là lo ngại cần cân nhắc, chưa phải kết quả đo trên máy thật.

[Khảo sát ngày 25/12](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/review/cloud/KEYV_P5_UI_RESEARCH.md) và các bản 4H chỉ để tra cứu. Kế hoạch UI-0 đến UI-8 dựa trên Liquid Glass không còn là chỉ dẫn triển khai. Không thay toàn bộ UI trong khi dọn tài liệu.

## Sau vòng chọn hướng

[Bàn giao A2 và B2](a2-b2/README.md) ghi quyết định mới, luồng thử, mã độc lập, kết quả và việc còn mở. A cần liên kết cảnh với sách, B cần phát triển kệ từ bìa giữa, C đã loại. Tên dưới bìa vẫn cần thiết. Các nhận xét F2 bên dưới là quan sát lịch sử.

## Cần giải quyết

- Trang chủ có lúc chìm tiêu đề trên nền sáng. Nút, nhóm thao tác, trạng thái chọn, khoảng cách và lớp nổi chưa nhất quán. Rà thứ bậc chữ, khả năng nhận ra vùng chạm và đường quay lại trước khi chọn màu, độ bo hay hiệu ứng.
- Giữ ba điểm đến Trang chủ, Kho sách, Nguồn & tệp. Kiểm kệ cuộn ngang liên tục, đưa sách về giữa, nhô, nghiêng, tách sách bên cạnh, tiêu đề một dòng, thao tác chuột và cảm ứng. Giữ công tắc nền, ánh sáng theo giờ và điều chỉnh tay. Không áp trần sản phẩm 10 cuốn. Phân biệt kích thước cửa sổ kết xuất với số sách người dùng duyệt được.
- Bìa dọc, ngang, vuông, hẹp và thiếu ảnh cần đủ cạnh. Đối chiếu gáy, bản lề, mặt cắt bìa cứng/mềm, khung và vùng chạm. Bảo toàn phần giấy đọc và mốc chữ. Khi đóng công cụ cần trở lại đúng vị trí. Có thể che tạm chữ khi mở.
- Ảnh Android của LaziBook gợi ý tách nơi duyệt nguồn khỏi tài khoản, đồng bộ và bộ nhớ. Học cách hiển thị lần đồng bộ gần nhất, kết quả phục hồi và chuyển cấp cài đặt. Kiểm nguy cơ bộ lọc chiếm màn hình, thanh dưới che hàng cuối và khoảng trắng dư. Không lấy giao diện Apple hay LaziBook làm mẫu bắt buộc.

## Cách đánh giá hướng mới

Khi được giao thiết kế, kiểm kê luồng mở sách, tìm, nhập, đọc tiếp, đổi cài đặt và quay lại. Xác định việc nào bị che, khó tìm hoặc mất ngữ cảnh. So phương án bằng cùng nội dung và tác vụ trên mẫu tương tác tách khỏi sản phẩm. Chưa chốt nền, màu, phông điều khiển, vật liệu hay hình dạng nút.

Kiểm desktop 1440 × 900 trở lên, mobile 360 đến 430 px, 430 × 691, chiều ngang, nền sáng và tối, bàn phím và thanh trình duyệt. Đánh giá độ dễ đọc, thao tác một tay, số bước, khả năng dùng bàn phím, giảm chuyển động, độ trễ và khung hình chậm. Tách desktop và mobile theo không gian thực. Đo trên cấu hình đại diện trước khi kết luận hiệu năng. Chỉ áp dụng sau khi đánh giá phương án.

## Trải nghiệm trực tiếp F2 ngày 01/01/2027

Bản HTML độc lập 2bf450e, Chromium 143 Linux, PC 1440 × 900 với chuột và phím, cảm ứng mô phỏng 430 × 691 và 360 × 740. Có lượt bật cảnh qua SwiftShader và lượt tắt WebGL để đối chứng. Đã xem ảnh toàn màn hình và các chuỗi khung trích từ video, chưa đánh giá độ mượt máy thật. Video riêng không đưa lên Git. Các mốc sau tính từ đầu từng video. Không sửa UI trong phiên đánh giá.

| Quan sát | Tiêu chí thử phương án thay thế |
|---|---|
| PC có Tủ sách 30 ấn bản dưới kệ, Kho sách lại có 6. Sau nhập EPUB, 360 px, video tìm kiếm 00:09 đến 00:13, cùng từ khóa trả 0 trong Kho và 4 qua kính lúp, cùng nhãn EPUB. | Người đọc xác định được đâu là sách đã có, đâu là bản trích và phạm vi đang tìm. Khi không có kết quả, có đường sang phạm vi phù hợp mà giữ từ khóa. |
| Video PC 00:03 đến 00:07, kết quả nhập nhấn mạnh tên tệp, mili giây và cảnh báo kỹ thuật. Không thấy đường đọc ngay trong hàng kết quả. Trên mobile thông báo nổi che một phần lời giải thích. Nếu đã đổi cuốn trên kệ, khi trở về có thể vẫn thấy cuốn cũ ở giữa. | Từ kết quả mở được đúng ấn bản vừa nhập trong một thao tác, không phải đoán vị trí trên kệ. Giữ cảnh báo liên quan tới nội dung, để chi tiết kỹ thuật ở cấp sau. |
| Kệ chiếm gần hết màn hình đầu. Gáy đứng cắt tên dài. PC có điều khiển giờ và thời tiết ở đáy dù đã có Không gian ở đầu. 430 px, bảng Không gian để trống hơn nửa chiều cao. 360 px, sau khi vuốt còn một khoảng lớn giữa nút đọc và Tủ sách. | Thử với người có nhiều sách. Tìm nhanh sách thứ hai, nhận ra đường tới tủ sách, giữ thao tác đổi sách. So cách dành chỗ cho công việc thường làm và tùy chỉnh ít dùng. |
| Video mobile 00:20 đến 00:28, từ trang 2 chương đầu nhảy tới chương thứ ba rồi tải lại, Đọc tiếp về chương đầu. Thử lại bằng nút thoát cho cùng kết quả. Nếu lật thêm một trang trước khi thoát thì mở lại đúng trang 2 chương mới. | Người đọc dự đoán đúng mốc sẽ được lưu và chủ động chọn đọc từ đây hoặc quay về. Giữ nguyên khả năng xem tạm. |
| Video công cụ từ 00:03, chạm dấu cộng ở 430 px mở dãy nút che chữ cuối nhiều dòng bên phải. Trên PC khi ẩn điều khiển, hai trang giữ nguyên vị trí chữ và dễ tập trung. | Mở công cụ vẫn đối chiếu được đoạn đang đọc mà không phải đổi mốc. Giữ tính ổn định của mặt giấy. |

Đối chiếu ảnh LaziBook Android do chủ dự án cung cấp, danh sách nguồn ghi tên và trạng thái kết nối trước khi đi sâu. KeyV hiện dành nhiều chỗ cho thông số bộ nhập. Dùng cùng nhiệm vụ tìm nguồn và mở lại sách để đánh giá cấu trúc mới. Không sao chép hình thức, không đưa dịch vụ chưa hỗ trợ vào UI như chức năng đang dùng.
