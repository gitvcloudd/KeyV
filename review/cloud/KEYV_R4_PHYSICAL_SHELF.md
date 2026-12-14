# KeyV R4 · Bản thử hình khối kệ sách

Nhánh `codex/keyv-physical-shelf` từ `4406641` · Bản dựng `5937211beb3385af0f078c3d`.

Hai vị trí dùng cùng BookCuboid3D. Tam Thể là mẫu bìa cứng, Kiếm Lai là mẫu bìa mềm, Frieren là mẫu truyện tranh mỏng. Tỷ lệ độ dày giữ ổn định khi sách đổi kích thước giữa kệ và giá. Họa tiết trên gáy lấy từ bìa hiện có trong KeyV. Trong chuyển động có một bản sao trang trí của cùng mô hình. Sách được nhấc và kéo ra trước khi xoay. Cất sách phát đường đi ngược về khe gốc. Khi khe đã cuộn ra ngoài vùng nhìn, chỉ cập nhật trạng thái sách. Chế độ giảm chuyển động chuyển vị trí ngay.

Ở điện thoại, kệ có thể kéo ngang với 11 vị trí trong bản mẫu. Nút chọn sách vẫn rộng ít nhất 44 px. Cử chỉ vuốt ngang không tự mở sách. Kệ giữ độ cao theo chiều rộng màn hình. Mốc hoàn tác là `4406641`. Đây là bản thử cho kệ trang chủ. Chờ duyệt cảm giác trực tiếp trên Android.

## Kiểm thử

Chromium Linux đạt hai ca kệ mới với HTML ngoại tuyến. Ca desktop ghi nhận đúng hai bản sao sáu mặt của Kiếm Lai, một lượt rút và một lượt cất. Ca cảm ứng kiểm tra vuốt rồi chọn Frieren. Hai ca kệ trên HTTP cũng đã đạt trước khi đổi cách ghi nhận chuyển động để tránh bỏ lỡ khung ngắn trên máy Cloud. Bốn ca `mobile-home` và 50 unit test đạt. Đã xem giao diện desktop và điện thoại mô phỏng. SHA-256 HTML `993eed26ccb6eddccdf6a39bf8d15fd271be9bbc04a06ff6057255b53ae88037`.

## Vòng hai trên điện thoại

Chủ dự án ghi nhận sách đứng quá xa nhau trên Android và trải nghiệm chưa đạt mức tham chiếu. Vòng sửa bắt đầu từ `2c3743e`. Với khổ tối đa 640 px, mỗi khe tính từ chiều cao và tỷ lệ độ dày của chính quyển sách, có khoảng cách flex 2 px. Mỗi gáy có vùng chạm rộng ít nhất 24 px và cao theo cuốn sách. Nút thao tác chính giữ tối thiểu 44 px. Ở khổ mô phỏng 390 px, số khe hiện trọn tăng từ 7 lên 10 trên cùng kệ 11 cuốn. Mẩu ảnh trên gáy thu gọn để nhường chỗ cho tên sách. Vị trí sách đã lấy giữ một dấu cất sách nhỏ gần mặt kệ.

Gáy nhấc nhẹ khi giữ ngón. Thả để chọn, hủy cử chỉ thì gáy hạ và sách đang chọn được giữ. Cuộn kệ vẫn dùng cơ chế cảm ứng gốc của trình duyệt. Bản sao rút và cất có quỹ đạo gọn hơn ở khổ hẹp. Khi hệ thống yêu cầu giảm chuyển động, cả nhấc gáy và bay sách đều tắt. Kiểm thử đo khoảng cách từ mặt nhìn thấy, chiều rộng vùng chạm, trạng thái nhấc và hủy chạm. Sản phẩm vẫn chờ duyệt trên Android thật.

Bản dựng `13b5f9766bcbdff127945c56`. SHA-256 của HTML `9fd1810b77c677d1d122afef0316d4f52f7801bd48a704bb2184621f73df1d96`.

Kiểm thử vòng hai trên Chromium Linux. `npm test` đạt 50 ca và build thành công. HTML đạt 7 ca `mobile-home` và `physicalShelf`. HTTP đạt 3 ca `physicalShelf`. Đã xem ảnh trước và sau ở 390 × 760, đồng thời kiểm tra desktop 1440 × 810. Không dùng các kết quả này thay cho đánh giá Android thật.
