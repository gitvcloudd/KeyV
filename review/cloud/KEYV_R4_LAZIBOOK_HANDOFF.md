# KeyV R4 · Bàn giao đối chiếu LaziBook

> Lịch sử. Dùng [điểm bắt đầu hiện hành](../../START_HERE.md) cho trạng thái và quyết định mới nhất.

## Trạng thái để tiếp tục

Nguồn chính thức là `gitvcloudd/KeyV`, nhánh `main`. Mã chạy trong vòng đối chiếu là `edbdb80`, đã lên main tại `63fcc43`. Build HTML ngoại tuyến `b225e6626b22fb1645638fc8`. Bản bàn giao này chỉ ghi phát hiện. Chưa có sửa mã từ vòng đối chiếu, chưa duyệt UI cuối và chưa deploy. Xem [kết quả kiểm thử tại mốc chạy](../history/KEYV_R4_MAIN.md).

Đã mở LaziBook web trực tiếp và kiểm tra KeyV tại 1366 × 768 desktop và 390 × 760 giả lập cảm ứng. Có thêm quan sát KeyV tại 844 × 390 và 980 × 1668, cùng phép thử bàn phím tại 1363 × 936. Kiếm Lai dùng so luồng mở sách và hộp thoại. Tam Thể dùng kiểm tra phím và cuộn trên một chương dài. [Báo cáo 29 điểm và ảnh đối chiếu](https://chatgpt.com/library?file_id=libfile_d5d615262d3081918eb925f53a141d33&account_id=5352a96d-9cfa-4981-9440-9dc2e969193c).

## Việc đầu tiên khi thực thi

| Ưu tiên | Phát hiện và cách tái hiện | Tiêu chí xác nhận |
| --- | --- | --- |
| 1 · Esc | Desktop. Mở Tam Thể, vào nội dung phân trang, để công cụ hiện, đóng mọi popup rồi nhấn Esc. KeyV thoát phòng đọc. LaziBook mô tả Esc là ẩn/hiện công cụ. KeyV hiện dùng F2 cho thao tác này. Xem `src/reader/useReaderTools.ts`. | Esc xử lý lớp đang mở hoặc thao tác đang diễn ra trước. Khi đang đọc bình thường, Esc chỉ đổi trạng thái công cụ và giữ đúng trang. Kiểm tra riêng popup Aa, mục lục, toàn màn hình, kéo giấy và nút thoát. |
| 1 · Nhãn chương | Mobile 390 × 760. Chọn Kiếm Lai, mở đọc thử, qua bìa và trang giới thiệu, bung dấu +. Đầu giấy in “CHƯƠNG 223” nhưng điều hướng dưới ghi “Chương 1”. Cùng trang còn có hai tên “Ngõ Nê Bình Mùa Xuân” và “Vấn Kiếm Ngàn Dặm”. Xem `src/reader/PageNavigation.tsx`, `src/reader/ReaderSurface.tsx` và dữ liệu mẫu `src/data/catalog.ts`. | Phân biệt thứ tự mục trong kho với số chương in. Đối chiếu nhãn trên giấy, thanh dưới và mục lục. Kiểm tra sách có số chương không bắt đầu từ 1 và sách nhập có tiêu đề gốc. Cần xác minh hai tiêu đề đến từ cấu trúc nội dung hay cách render trước khi sửa. |
| 2 · Space và Shift+Space | Trong Tam Thể desktop, sau con lăn và PageDown đang ở trang 5, Space giữ nguyên trang. LaziBook mô tả Space để tiến và Shift+Space để lùi khi không phát audio. | Nếu bổ sung phím, kiểm tra phân trang hai chiều, tiêu điểm ở nút, trường nhập, vùng chọn chữ, bảng và hộp thoại. Giữ cuộn gốc của trình duyệt khi đọc dọc nếu phù hợp. |
| 2 · Bìa đến chương đầu | KeyV gộp trang tên và lời giới thiệu trong mẫu Kiếm Lai. LaziBook lần lượt dùng bìa, trang tên, giới thiệu, trang mở quyển rồi chương đầu. Hai ấn bản có nội dung và cấu trúc khác nhau. | Dùng EPUB được phép kiểm tra có đủ các phần. Kiểm tra thứ tự, trang trái/phải, lật tới/lùi, đánh số và giữ mốc câu. Xem trong lúc giữ ngón, lúc thả, lúc hủy và khung đầu sau khi đổi pha. Lỗi lặp trang giới thiệu trong chế độ Trượt đã sửa ở `edbdb80`. |
| 3 · Cuộn dọc và khổ sách | LaziBook bản web hiện một cột trên nền phẳng trong cuộn dọc. KeyV giữ Khung sách nếu người đọc đang chọn. KeyV 980 × 1668 có khung 780 × 1092 và lề dọc khoảng 287 px mỗi đầu. Chưa đối chiếu LaziBook cùng kích thước này. | Đo trên cùng viewport và cùng cấu hình trước khi đổi mặc định. Kiểm tra giữ mốc khi đổi kiểu đọc. Giữ quy tắc của chủ dự án là cuộn trong chương và chuyển chương có chủ đích bằng nút/phím. |
| 3 · Hộp thoại và cụm nút | Mobile đều có nút 44 × 44 px, bước 56 px, lệch khoảng 2 px ở cụm dưới. KeyV desktop dùng nút trực tiếp. Aa KeyV thiên giữa desktop, LaziBook nằm thấp hơn với nền tối rõ hơn. Chức năng nút bốn góc thay đổi theo chế độ trên LaziBook, còn KeyV dùng cho toàn màn hình. | Ưu tiên ý nghĩa, nhãn và hành vi nút. So vị trí, độ đậm kính, phân cấp tab, ô lọc, chương hiện hành, focus và bàn phím ngang trên sáng/tối. So mục lục với dữ liệu nhiều quyển trước khi kết luận về hỗ trợ phân cấp. |

## Các quyết định cần giữ

- Sách mới của KeyV mặc định phân trang, giả lập sách, lật giấy. Lưu lựa chọn theo từng sách. Font và màu dùng chung. KeyV dùng tủ cá nhân local-first, trình đọc LaziBook web là mốc tham chiếu tương tác.
- Desktop dùng cụm truy cập trực tiếp. Mobile dùng dấu +, có hiệu ứng bung, giữ cụm khi lật trang hoặc đóng Aa và thu về dấu + khi ẩn toàn bộ công cụ. Hai ứng dụng gần khớp hình học cụm mobile.
- Bản đọc thử có cảnh báo và hạn chế về ghi tiến độ, dấu trang. Kiểm tra sách nhập và phiên đọc thật trước khi kết luận tính năng bị thiếu. Nghe, tài khoản, kho công cộng và ghi chú nằm ngoài vòng sửa này.
- Giữ phân biệt giữa khác biệt của EPUB và lỗi của trình đọc. Số mục và số chữ trên một trang của hai ấn bản Kiếm Lai không dùng làm tiêu chí so trực tiếp.
- Chưa xác minh Android thật, bàn phím ảo/trackpad vật lý, tốc độ khung hình, độ trễ theo ngón tay hoặc khả năng lưu tùy chọn khi mở qua `content://`. Khi kiểm tra thiết bị thật, ưu tiên desktop mode trên Android ở cả dọc và ngang, vuốt hai chiều, hủy kéo, đổi chế độ và mở lại sách.

## Bắt đầu trên chat mới

Đọc [START_HERE.md](../../START_HERE.md) để dựng từ main. Tách nhánh làm việc từ main. Tái hiện Esc và nhãn chương trước khi chỉnh. Sau đó chạy build, hồi quy HTML và HTTP liên quan, xem ảnh desktop/mobile, kiểm tra mốc đọc và cập nhật ghi nhớ. [Ảnh hồi quy Trượt trước/sau](images/title-slide-comparison.jpg) · [Ảnh kệ và mục lục](images/shelf-index.jpg).
