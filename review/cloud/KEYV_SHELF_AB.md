# KeyV · Thử hai cách xếp sách ngày 16/12/2026

[Phạm vi nghiên cứu](KEYV_SHELF_STUDY.md) · Nhánh `codex/keyv-home-research` · Chưa chọn mẫu để thay kệ chính.

## So trực tiếp

Mở tệp HTML bằng trình duyệt, chọn một gáy và bấm A hoặc B. Giữ nguyên cuốn đã chọn, giờ, thời tiết và khung nhìn để so. Ở A, gáy thẳng hàng và bìa chính diện. Ở B, hai đầu hàng lùi nhẹ, cuốn được chọn nhô lên và nghiêng về phía người xem. Cả hai dùng bìa và nền có sẵn, cùng một bộ điều khiển kính. Nền có thể đổi theo cuốn nếu đang để chế độ theo sách.

| Mẫu | 1440 × 900 | 390 × 844 |
| --- | --- | --- |
| A | ![Hàng thẳng](images/shelf-A-desktop.webp) | ![Điện thoại A](images/shelf-A-phone.webp) |
| B | ![Chiều sâu](images/shelf-B-desktop.webp) | ![Điện thoại B](images/shelf-B-phone.webp) |

Ảnh Chromium trên Linux với nền WebGL, giảm chuyển động để so bố cục. Đã thu nhỏ ảnh desktop để lưu trong kho. Đây là ảnh màn hình mô phỏng.

Rê để nhấc một cuốn mà giữ nguyên tên đang chọn. Bấm gáy để xoay bìa ra, bấm lại bìa giữa để xem hồ sơ. Lăn trên hàng để đổi cuốn, lăn dọc liên tục qua bốn bước để xuống tủ. Dùng phím mũi tên trái, phải, Home hoặc End khi kệ có tiêu điểm. Trên điện thoại, chạm để chọn hoặc vuốt ngang. Vuốt dọc dành cho trang. Không nghiêng cả hàng theo vị trí ngón tay. Nút đọc dùng trạng thái nội dung của cuốn đang chọn.

## Tạo lại trên Cloud

Tại thư mục gốc, dùng Node và Chromium theo [hướng dẫn trình duyệt](../BROWSER_TESTING.md). Có thể đặt `KEYV_BROWSER_EXECUTABLE` trỏ tới Chromium đã cài.

```sh
npm ci
npx playwright install chromium
npm run build:shelf
npm run test:shelf
```

Mở trực tiếp `dist-shelf/KeyV_Ke_Sach_AB.html` hoặc chạy `python3 -m http.server 4382 --bind 127.0.0.1 --directory dist-shelf`, rồi ở cửa sổ thứ hai chạy `KEYV_TEST_URL=http://127.0.0.1:4382/ npm run test:shelf`. HTTP mở index của bản dựng nhiều tệp. Bản HTML đóng gói sẵn phông chữ. `npm run build` vẫn xuất bản thường ra `dist`.

## Cơ chế

[ShelfTrial](../../src/components/shelf/ShelfTrial.tsx) dùng lựa chọn của trang chủ, tối đa 23 vị trí trên kệ thử. [Phép chiếu](../../src/components/shelf/shelfProjection.ts) tính biên tám đỉnh của từng khối sách theo góc, độ dày và chiều cao. Khoảng tách giữa các cuốn đi theo các biên đó trong cả hành trình xoay. [Điều khiển](../../src/components/shelf/shelfGestures.ts) nhận lượt kéo ngang từ nút con. Sự kiện mất quyền bắt con trỏ của nút con có thể truyền lên kệ trong lúc chuyển giao. Chỉ hủy khi chính kệ mất quyền bắt hoặc có tín hiệu hủy thực sự. [Kiểm tra trình duyệt](../../tests/shelf-comparison.cjs) kiểm tra còn kéo được sau đảo hướng, hủy về cuốn cũ và thả để đổi cuốn.

## Kiểm chứng trên Linux

Đã dựng bản thử và bản thường. Bản thường xác minh 282 tài nguyên, không có bộ chọn A/B trong HTML. Vite còn cảnh báo gói lớn hơn 500 kB. Tệp thử 6.129.242 byte, SHA-256 `702c26fd47cfcb63bbe3bb68b61c6112ccbc84ee0f7e940ae8471a631b3bb96d`.

Đạt 52/52 kiểm thử đơn vị, gồm chín cặp độ dày, chuyển góc, kệ ít sách và quấn vòng. Chạy `node --test --test-isolation=none tests/*.test.cjs`. Lỗi vuốt về cuốn cũ được tái hiện trong Chromium và sửa ở phần nhận cử chỉ. Bộ Playwright tắt WebGL để kiểm tra cả trường hợp dùng nền dự phòng. Trên HTML mở trực tiếp, cả A và B qua rê, bấm, lăn, bàn phím, kéo cảm ứng, đảo chiều, hủy, vuốt mới, mở hồ sơ và Esc. Khoảng hở nhỏ nhất trong các khung đo khi kéo khoảng 1,5 px.

Số sách hiện trọn gồm cả bìa được chọn. Đo với *Tam Thể 1: Chuyện Xưa Trái Đất* ở chế độ giảm chuyển động. Tên bên dưới vừa một dòng, trang không tràn ngang. Tên quá dài có thể rút gọn bằng dấu ba chấm khi chạm ngưỡng 17 px.

| Khung nhìn | A | B |
| --- | ---: | ---: |
| 360 × 640 | 5 | 5 |
| 390 × 844 | 5 | 5 |
| 430 × 691 | 5 | 5 |
| 1440 × 900 | 14 | 12 |
| 2560 × 1600 | 10 | 9 |

Ở 2560 px, kệ đạt bề rộng tối đa trong khi chiều cao sách còn tăng. Cần xem lại tương quan này khi chọn mẫu. Chưa đo thời gian khung hình trên máy thật, chưa chạy hồi quy đầy đủ phòng đọc. Trên Galaxy A57 cần thử vuốt liên tiếp rồi chạm gáy, đổi hướng nhanh, thu gọn thanh trình duyệt, cuộn xuống tủ, thay giờ sáng tối và kiểm tra chữ trên nền thay đổi. Chưa có kết luận về độ mượt Android hay phê duyệt giao diện.

Bản HTTP cũng đạt cùng bộ kiểm tra, kể cả hai chiều kéo và hủy trên cả hai mẫu. Kiểm tra thêm bằng Chromium mô phỏng di động 430 × 691, tắt mạng từ trước lúc mở HTML. Chạm gáy *Kiếm Lai*, đổi B sang A, vuốt dọc trên hàng sách cuộn trang 143 px và giữ đúng lựa chọn. Về đầu trang, mở đọc thử đúng bìa *Kiếm Lai*. Lần đầu bài kiểm tra chờ Esc đóng phòng đọc nên hết thời gian. Theo quy ước R4, Esc đổi trạng thái công cụ. Đã kiểm tra lại với nút **Thoát phòng đọc** và trở về kệ đúng cuốn. Không sửa mã phòng đọc.
