# KeyV · Thử nghiệm 4H · cập nhật 17/12/2026

Nhánh `codex/keyv-4h-library` dựa trên `8827d2d`. Bản thử để chủ dự án xem và thao tác. Nguồn chuẩn vẫn là main. Chưa chuyển sang Phiên 5, chưa thay đổi phòng đọc, cơ sở dữ liệu, quyền hay dịch vụ ngoài.

## Mốc tiếp nhận sau phản hồi ngày 17/12

**Đọc tiếp [đánh giá, phản biện, mốc video và ghi chú các phiên sau](KEYV_4H_FEEDBACK.md).** Tài liệu đi kèm phân biệt bản cũ trên main, hành vi của bản 4H tại `11327b7`, nhận xét của người dùng, đề xuất đang bàn và việc ngoài phạm vi. Lần bàn giao này chỉ thêm tài liệu. Chưa duyệt sửa giao diện, hợp nhất hoặc triển khai.

- Lỗi ưu tiên trên Kệ sách. Chạm tâm Hiển thị ở 360 × 635 và 430 × 691 mở Nguồn & Tệp. Ở 360 × 680, Truyện chữ mở Kho sách và Truyện tranh mở Nguồn & Tệp. Các kiểm thử cũ chưa phát hiện trường hợp này.
- Hồ sơ sách có hai vấn đề khác nhau về căn lề và khoảng cách. Chưa chốt cách dùng thẻ và bìa theo từng tác vụ. Không đưa hành vi cuộn qua đầu danh sách của LaziBook vào KeyV.
- Kiểm tra chỗ tìm lại bộ lọc khi cuộn sâu. Phân biệt với mất trạng thái khi qua Nguồn. Đã ghi việc này và phần dữ liệu cho phiên sau trong tài liệu đi kèm.

## Nhận xét và cách kiểm tra bản thử ngày 16/12

Trước đây phần giới thiệu và danh mục làm người đọc phải cuộn mới thấy sách trên điện thoại. Nhãn kết nối và trạng thái lưu trữ còn khiến người dùng dễ hiểu nhầm đã có bản sao trên mạng. Tab có thể đi ra sau hộp thoại. Bản thử dành kính cho cụm điều khiển, giữ vùng chữ và bìa đủ đặc, bỏ tác vụ kết nối mô phỏng.

1. Mở Kho sách, tên đang thử cho Khám phá. Phân biệt với Tủ sách cá nhân bên dưới kệ B. Sáu ấn bản mẫu dùng lại hệ bìa hiện có. Tìm `diem kien van` để thấy Kiến Văn Tiểu Lục theo tên và dịch giả. Xóa từ khóa, chọn EPUB để thấy hai cuốn. Thêm thể loại Khoa học viễn tưởng để chỉ còn Solaris. Esc hủy phần đang chọn trước khi áp dụng. Có thể gỡ từng điều kiện, sắp xếp theo tên sách, tác giả hoặc trộn thứ tự.
2. Lọc Chưa lưu rồi bấm dấu cộng. Sách rời danh sách đó và hiện trong Đã lưu. Chỉ thêm hồ sơ vào tủ. Đối chiếu hồ sơ và Xem bìa khi thiết bị chưa có chương.
3. Nguồn & Tệp ưu tiên thêm tệp, thư mục, các tệp vừa thêm và sách cần kiểm tra. Thử thả một TXT một lần, kiểm tra chỉ thêm một hồ sơ. Thử chuyển sang Tủ sách theo loại. Số liệu kỹ thuật nằm trong Chi tiết lưu trữ. Chưa có kết nối Drive, OPDS hay tải từ URL. Bản sao không chứa nội dung chương.
4. Mở Nhập nhanh, Hồ sơ, Tìm kiếm, bộ sách và hồ sơ ấn bản. Dùng Tab, Shift+Tab và Esc. Kiểm tra nút gọi nhận lại tiêu điểm sau khi đóng. Từ một chương đã tải, thoát phòng đọc về đúng dòng mục lục.

## Ảnh Chromium trên Linux

Ảnh chụp bản HTML với dữ liệu mẫu. Ảnh máy tính thu nhỏ để xem trong tài liệu.

![Kho sách trên khung 1440 × 900](images/4h-1440k.webp)

![Bộ lọc trên 430 × 691](images/4h-430l.webp)
![Nguồn và tệp trên 430 × 691](images/4h-430s.webp)
![Hồ sơ khi dùng nền tối trên 360 × 740](images/4h-360p.webp)

## Kiểm thử lại

Dùng Node và Playwright theo [hướng dẫn](../BROWSER_TESTING.md). Trên Cloud lần này dùng Chromium Linux qua KEYV_BROWSER_EXECUTABLE. Tạo bản dựng xong rồi mới chạy từng nhóm.

```sh
npm ci
npm run build
node --test --test-isolation=none tests/*.test.cjs
npm run test:home
npm run test:pwa
npm run test:browser -- library4h data4a mobile-home physicalShelf desktopMotion --workers=2
npm run test:browser -- reader239 -g dossier
npm run test:browser:http -- library4h data4a mobile-home physicalShelf desktopMotion --workers=2
npm run test:browser:http -- reader239 -g dossier
```

Bản dựng kiểm tra đủ 282 tài nguyên. Mã shell `684a95be0d09246394965fc7`. SHA-256 của bản HTML `a58d00694b441be328ea1d260414cbcd0450bcf051b0aa697509f2ba87621bf8`.

Đạt 54 kiểm thử đơn vị, 2 kịch bản PWA, 19 kịch bản liên quan và 1 kịch bản trở về hồ sơ trên mỗi đường HTML và HTTP. Kiểm tra trang chủ ở 7 chiều rộng từ 360 đến 2560 px cũng đạt. Chỉ thay bộ chọn giao diện của kiểm thử 4A theo nhãn mới, giữ kiểm tra dữ liệu. Đây là hồi quy liên quan đến 4H. Chưa chạy lại toàn bộ phòng đọc.

Trên 360 × 740, 390 × 844 và 430 × 691 mô phỏng, bìa bắt đầu ở 188 px, lưới có hai cột, trang không tràn ngang. Cần xem trên Galaxy A57 thật, nhất là khi bàn phím ảo mở, trình chọn thư mục của máy và thao tác vuốt. Chưa xác minh trình đọc màn hình, Safari hay thư viện quy mô lớn. Đã có phản hồi ngày 17/12. Tên Kho sách, tỷ lệ bìa và mức độ dễ tìm của hai nút Lọc và Sắp xếp vẫn cần thảo luận.
