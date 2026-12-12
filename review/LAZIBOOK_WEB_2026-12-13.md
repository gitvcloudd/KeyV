# LaziBook Web · khảo sát ngày 13/12/2026

Đối chiếu cho Phiên 4, chưa quyết định triển khai. Không thay mã nguồn.

## Quan sát trực tiếp

[Kho sách](https://book.lazidi.vn/library) hiển thị 175 cuốn đã biên tập. [Sherlock Holmes Toàn Tập](https://book.lazidi.vn/library/sach/sherlock-holmes-toan-tap) bản tiếng Việt có 139 mục phân cấp. Không đăng nhập vẫn mở được truyện XII Ông thợ sơn về hưu ở mốc 99%. Sau tải lại trực tiếp có lúc chỉ thấy nền trống. Đóng về hồ sơ và chọn Đọc tiếp 99% mở lại đúng truyện với khổ đã chỉnh. Không kiểm chứng ngoại tuyến hay đồng bộ web.

| Cửa sổ CSS | Vùng nội dung | Số cột | Khoảng cột | Cỡ chữ cơ sở |
|---|---|---|---|---|
| 2560 × 1480 | 1759 × 1248 | 2 | 204 | 19 |
| 1440 × 900 | 985 × 668 | 2 | 204 | 19 |
| 1440 × 900 kéo hẹp | 767 × 668 | 2 | 204 | 19 |
| 390 × 844 | 326 × 630 | 1 | 64 | 19 |

Đo vùng CSS nhiều cột bên trong, không phải kích thước bìa. Tay kéo hai góc trên, vùng thao tác khoảng 40 × 34 px. Kéo phải vào 110 px giảm vùng nội dung 218 px. Nhấp đúp đã trả về mặc định. Trên khung điện thoại không thấy tay kéo. Một lượt lật desktop dịch khối 1963 px = 1759 + 204. Chương thử có 155 đoạn, khoảng 27.300 ký tự DOM. Thấy thêm khối ẩn chứa nội dung khác và bản lặp trong lúc lật. Không đủ để kết luận chiến lược tải qua mạng, dung lượng bộ nhớ hay tốc độ khung hình.

## Tài liệu công khai

- [Chính sách riêng tư](https://book.lazidi.vn/privacy) mục 7, 10a–c, 14–15 và 18–19. Cloudflare đứng trước máy chủ. Google Drive appDataFolder chứa hai tệp JSON dữ liệu cá nhân ở các ứng dụng hỗ trợ. Tài khoản cộng đồng riêng. Windows dùng WebView2.
- [Hỗ trợ](https://book.lazidi.vn/support) mô tả tải và cập nhật sách mã hoá. [Editor](https://book.lazidi.vn/editor) mô tả làm sạch, sửa và kiểm tra EPUB. Không có bằng chứng họ dùng R2 hay chi phí hosting bằng 0.

## Đề xuất cho KeyV

4A giữ neo trong đoạn. 4B thử thay đổi bề ngang đối xứng, lưu tỷ lệ theo thiết bị, đo lại khi thả, chống trôi mốc khi đổi cỡ. Tách tiến độ toàn sách khỏi trang trong chương. 4E giới hạn bản sao khi lật và kiểm tra thu hồi. 4F thử tải lại đường dẫn vào thẳng phòng đọc khi mạng chậm và khi mất mạng. Phiên 8–9 tách kho sách tải lại được, tài khoản cộng đồng và dữ liệu Drive riêng.
