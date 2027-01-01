# KeyV · Ghi chép phiên 4 trên main

Theo yêu cầu của chủ dự án, main tiếp nhận 11 commit từ `codex/keyv-r4-paper-glass`, từ mốc cũ `aaa7bb7` tới [edbdb80](https://github.com/gitvcloudd/KeyV/commit/edbdb80358999e809b58aa38a7f13c186c75146b). Bản dựng tương ứng là `b225e6626b22fb1645638fc8`. Commit ghi chép chỉ thay đổi tài liệu.

## Trải nghiệm đọc

Sách mới mở theo chế độ phân trang, giả lập sách và lật giấy. Màn hình rộng hiển thị hai trang khi đủ chỗ. Lựa chọn kiểu đọc, khung và hiệu ứng được lưu riêng theo sách. Phông và màu vẫn dùng chung. Cuộn dọc chỉ di chuyển trong chương. Bìa và trang giới thiệu ở chế độ này dùng điều hướng trực tiếp.

Bìa, giới thiệu và nội dung dùng chung công cụ. Điện thoại phân biệt chạm theo vùng và vuốt ngang từ giữa trang. Cụm mở rộng giữ nguyên khi lật trang hoặc đóng Aa, thu lại sau khi ẩn toàn bộ công cụ. Desktop giữ các nút trực tiếp.

## Sửa theo phản hồi gần nhất

Đã thu rãnh gáy và đưa nhãn bộ ra ngoài bìa. Khi vuốt từ giới thiệu vào chương đầu, khung cắt đứng yên để không hiện hai lần trang giới thiệu. Mục lục, tìm kiếm và dấu trang dùng chung kiểu kính với Aa.

[So sánh trước và sau khi giữ ngón ở 60% quãng kéo](../../review/cloud/images/title-slide-comparison.jpg) · [Kệ sách và mục lục](../../review/cloud/images/shelf-index.jpg) · [Chuyển động cụm nút](../../review/cloud/images/reader-launcher.jpg)

## Kiểm chứng và việc còn mở

Vòng kiểm tra bản dựng trên Linux đạt 50 ca đơn vị, 23 ca HTML, 7 ca HTTP và 2 ca PWA, gồm ca dấu trang chạy riêng sau khi cập nhật thao tác kiểm thử. Đã kiểm tra vuốt trên Chromium ở 360 × 740, 980 × 1668 và 1366 × 768. Đây là kết quả tại mốc mã nguồn, không phải kết quả CI sau khi cập nhật main.

Còn kiểm chứng trên Android thật ở chế độ trang web cho máy tính, gồm vuốt hai chiều, xoay màn hình, bàn phím ngang và lưu thiết lập khi mở lại tệp. Chưa ghi nhận duyệt UI cuối cùng hoặc triển khai. Xem [hướng dẫn tiếp tục](../../START_HERE.md) và [ghi nhớ dự án](../../KEYV_PROJECT_MEMORY.md).
