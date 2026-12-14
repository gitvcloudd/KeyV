# KeyV R4 · Bản thử hình khối kệ sách

Nhánh `codex/keyv-physical-shelf` từ `4406641` · Bản dựng `5937211beb3385af0f078c3d`.

Hai vị trí dùng cùng BookCuboid3D. Tam Thể là mẫu bìa cứng, Kiếm Lai là mẫu bìa mềm, Frieren là mẫu truyện tranh mỏng. Tỷ lệ độ dày giữ ổn định khi sách đổi kích thước giữa kệ và giá. Họa tiết trên gáy lấy từ bìa hiện có trong KeyV. Trong chuyển động có một bản sao trang trí của cùng mô hình. Sách được nhấc và kéo ra trước khi xoay. Cất sách phát đường đi ngược về khe gốc. Khi khe đã cuộn ra ngoài vùng nhìn, chỉ cập nhật trạng thái sách. Chế độ giảm chuyển động chuyển vị trí ngay.

Ở điện thoại, kệ có thể kéo ngang với 11 vị trí trong bản mẫu. Nút chọn sách vẫn rộng ít nhất 44 px. Cử chỉ vuốt ngang không tự mở sách. Kệ giữ độ cao theo chiều rộng màn hình. Mốc hoàn tác là `4406641`. Đây là bản thử cho kệ trang chủ. Chờ duyệt cảm giác trực tiếp trên Android.

## Kiểm thử

Chromium Linux đạt hai ca kệ mới với HTML ngoại tuyến. Ca desktop ghi nhận đúng hai bản sao sáu mặt của Kiếm Lai, một lượt rút và một lượt cất. Ca cảm ứng kiểm tra vuốt rồi chọn Frieren. Hai ca kệ trên HTTP cũng đã đạt trước khi đổi cách ghi nhận chuyển động để tránh bỏ lỡ khung ngắn trên máy Cloud. Bốn ca `mobile-home` và 50 unit test đạt. Đã xem giao diện desktop và điện thoại mô phỏng. SHA-256 HTML `993eed26ccb6eddccdf6a39bf8d15fd271be9bbc04a06ff6057255b53ae88037`.
