# KeyV 4G · Kiểm tra độc lập trên Windows · 14/12/2026

Đầu nhánh Dot `b00b0ce` gồm 9 commit sau 4F. Kiểm theo [biên bản 4G](PHIEN_4G_VERIFICATION.md). Bản build ban đầu trùng SHA-256 HTML trong biên bản. Trên Windows, cài sạch từ cache npm, 49 unit, 84 Edge file và 84 Chrome HTTP đạt ở lượt đầu.

## Sửa trên nhánh kiểm tra

- Từ chối toàn màn hình từng thu vùng chữ từ 704,41 còn 672,41 px ở 1440 × 900, đổi số trang chương mẫu từ 4 lên 5. Ở 390 × 844 từ 702 xuống 684,41 px. Thông báo ngắn nay tạm thay nhãn ở giữa hai nút điều hướng, giữ nguyên dòng, số trang và nút. Không thay thông báo lỗi lưu hay trạng thái xem thử. Đã so vùng giấy, ký tự, khoảng trang và kiểm màn 320 × 568 trước/trong/sau cảnh báo.
- Thiếu phông trên máy từng chèn hai dòng lên trên sách ở 320 px và che trạng thái bản thử. Giữ tên phông thiếu và Literata dự phòng trong Aa, thêm mô tả cho nút mở bảng. Không dành hàng văn bản riêng phía trên trang.
- Bìa cứng được thử thêm trên Edge 384 × 662 DPR 2. Hai trong ba lượt lặp ban đầu trượt ở lúc gập. Có lần hai ảnh liên tiếp ở cùng tư thế 484 ms và cùng lớp bìa lệch 6.008 pixel, nhưng so cặp ảnh đã ổn định khi ẩn bìa sau thì lệch 0. Chờ layout riêng chưa đủ. Riêng ca so điểm ảnh viền cứng dùng kết xuất phần mềm trên Windows, yêu cầu hai ảnh đối chứng liên tiếp trùng hẳn trước khi xét viền và đính kèm cả ảnh khi ẩn bìa sau. Các ca khác tiếp tục dùng cấu hình mặc định. Đồng hồ ứng dụng đóng băng suốt quá trình. Không tăng sai số, không thử lại để lấy kết quả đẹp, không sửa hoạt ảnh sản phẩm.

## Kết quả sau sửa

- Node trên Windows, Playwright 1.66.0, build 81 tài nguyên. SHA-256 KeyV-preview.html `ef756568e479de043bb64ca3a699454e143faae59503fb1d1c47084ac4886778`.
- 49 unit, 85 Edge file, 85 Chrome HTTP, 2 PWA Chrome trên bản sửa giao diện. Khi chạy cả hai trình duyệt đồng thời, dùng --global-timeout=600000 thay 180000, không đổi thời hạn từng ca hay cấu hình CI. Hai bộ mất khoảng 3,6 và 3,4 phút.
- Sau khi tách riêng phép đo, commit mã `91c570b8aeff96f0ebcc0d9dde01c75184205c7b` đạt 5/5 lượt kiểm viền cứng trên mỗi trình duyệt. Chạy lại cả tệp coverMotion trên Edge đạt 5/5. Không cộng lặp vào số ca sản phẩm. Phép dò độc lập scripts/probe-rim4b.cjs trên GPU mặc định vẫn có lượt không đạt điều kiện đối chứng ở tư thế mở (756 điểm khác, mức lệch tối đa 2 trên thang 255). Ở các lần khác tư thế gập cũng có biến thiên. Giữ nguyên phép dò đó và ghi nhận chưa xác minh tuyệt đối ở đường GPU. Không kết luận viền kép từ ảnh đối chứng không ổn định.
- Ảnh Windows của 15 mẫu × 2 khổ có màu mực và nền mẫu khớp giá trị chọn cho trang. Lòng ô ở 390 px đo 108 × 68, ở desktop 125 × 80. Aa, chữ hoa đầu đoạn mở, thụt dòng, nền bàn ban đêm và thao tác vào từ bìa đã cải thiện rõ. Vẫn cần xem độ dài danh sách phông trên di động, khoảng trống khi mở chương ở ngang thấp và cảm giác chuyển động trên A57. Ảnh nội bộ chỉ ở máy kiểm tra.
- Chưa xác nhận máy Android thật, cài PWA trên thiết bị thật, giá trị phân trang với mọi phông của máy người dùng hoặc kết quả CI Linux. Không đổi schema, nội dung hay mốc lưu. Nếu cần quay lui dùng bản Dot b00b0ce, không xóa dữ liệu trình duyệt.
