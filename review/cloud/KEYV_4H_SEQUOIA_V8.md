# KeyV 4H Sequoia v8 | 19/12/2026

> Tài liệu lịch sử 4H. Từ 01/01/2027 đã dừng Sequoia và Liquid Glass. Xem [tiêu chí mới](KEYV_P5_UI_RESEARCH.md).

Mã [91e3372](https://github.com/gitvcloudd/KeyV/commit/91e337276b283ef0e2a0a4390c09197105d8a253) trên `codex/keyv-4h-sequoia`. Nền v7 là `0565f3c`. Ngày 19/12/2026 chủ dự án chấp nhận v8 để kết thúc 4H và chuyển P5, ưu tiên đánh giá lại sau khi ghép đủ chức năng. Đã hợp nhất vào main theo lệnh chủ dự án (mốc bàn giao `402e2e7`); chưa deploy. Xem [bàn giao P5](KEYV_P5_HANDOFF.md). Các kết quả dưới đây giữ nguyên từ lần dựng v8.

## Quyết định và cách kiểm tra

**Trang chủ.** Trên nền trưa sáng, xem độ tách của logo xanh đậm, trạng thái chọn có nền nhẹ thay gạch chân ở desktop và ô tìm kiếm nhỏ hơn. Cuộn từ 0 tới 108 px rồi quay lại, thử tiếp ở cảnh đêm. Mức phủ tăng dần theo khoảng cuộn. V7 có bước nhảy sau 8 px và cụm bên phải dịch 7 px trong cảnh đêm. V8 giữ vị trí, kể cả khi thu nhỏ qua ngưỡng đổi bố cục. Mở Không gian rồi nhấn /, Esc một lần phải đóng tìm kiếm. Trong Kho sách, Tìm tất cả mở tìm kiếm chung còn ô bên dưới lọc tại chỗ.

**Hiệu năng.** Đo cạnh trái kệ khi thay đổi kích thước, bỏ đọc hình học trên từng lần di chuột. Chỉ xoay lớp cha nếu chỉ thay đổi độ nghiêng. Tách nhịp requestAnimationFrame khỏi nhịp vẽ thời tiết để phát hiện chậm trong lúc cuộn. Giữ hành vi cuộn dọc, Shift và lăn ngang của v6. Kết quả trên Cloud dùng Chromium Linux với SwiftShader, chưa đánh giá được GPU của anh.

**Phòng đọc.** V7 đặt chữ và mảng màu giấy phía trên nếp gấp, nhìn rõ khi lật ngược trong video 00-36-20 khoảng 5,9 giây. V8 bỏ lớp phủ. turnFurniture.ts lấy vị trí hàng đầu và chân trang từ bản thật một lần, in tiêu đề và số trang tương ứng lên từng mặt tạm trong vùng cắt. Mặt trong bìa, trang tên và mặt trống không có số giả. Vẫn giữ nguyên DOM đọc và mốc chữ đến khi hoàn tất. Thử Tam Thể, chuyển từ trang tên vào giới thiệu và chương, lật thuận/ngược, hủy kéo. Thử cả số trang ở đầu và cuối, khổ đơn và khổ đôi.

**Popup.** Aa, mục lục, tìm kiếm, dấu trang, cử chỉ và chú thích có chuyển động mở 225 ms, đóng 135 ms. Ở khổ hẹp bảng đi từ dưới lên. Giảm chuyển động bỏ hiệu ứng. Thử đổi tab, nhập tìm kiếm, chạm ngoài, đóng bằng Esc, đóng Aa rồi bấm ngay mũi tên. Lần triển khai đầu giữ hộp thoại trong lúc mờ khiến phím đầu bị nuốt. Bản cuối bỏ hộp thoại tương tác ngay và chỉ cho bản sao inert mờ dần.

## Kiểm chứng

Bản dựng `4097d3db987a4276cb37166a`, 282 tài nguyên PWA. HTML độc lập 6.186.379 byte, SHA-256 `5110cd40ab069cfca457a8411639147ad23ed3b3d9ed31932c879d4a11720e51`. Vite báo gói JS lớn hơn 500 kB.

```sh
npm ci
npm run build
npm test
npm run test:home
npm run test:pwa
npx playwright test --project=chromium sequoiaV8 sequoiaV7 sequoiaV6 sequoiaV5 bookSequence4g turnContinuity4g readerFollowup scrollFrontMatter
KEYV_TEST_TRANSPORT=http npx playwright test --project=chromium coverMotion sequoiaV8
```

Môi trường này cài phụ thuộc bằng `npm ci --ignore-scripts`, đặt KEYV_BROWSER_EXECUTABLE trỏ tới Chromium 138. Đã xem các trạng thái sáng và tối, đầu trang và khi cuộn, ảnh giữa lần lật, ảnh mở và đóng Aa. 54 kiểm thử đơn vị đạt. test:home đạt. PWA 2/2 và HTTP 15/15 đạt. HTML 31/31 đạt.

Bài v7 kiểm tra số trang thật cho tới khi lật xong, tách khỏi số trang bản sao. Bài v8 đo hai mặt tại thời điểm bắt đầu và kết thúc với sai lệch dưới 1 px, kiểm tra số trang mặt sau và mốc khi hủy. Bài readerFollowup chờ hiệu ứng trang trắng kết thúc trên dòng thời gian trình duyệt. Khi so hình học trang tên đang được biến đổi, quy về đơn vị 1/64 CSS px do sai số ma trận khoảng 0,00003 px. Không thay điều kiện kiểm tra vị trí đọc.

## So sánh v7 và v8

Đo khi không chạy bộ kiểm thử khác. Cửa sổ 1440 × 900, 11 giờ, chờ một giây sau khi kệ xuất hiện. Mỗi lượt cuộn 30 px trong mỗi requestAnimationFrame, đảo hướng sau 10 khung, trong 3 giây. Thứ tự v7 HTML, v8 HTML, v8 HTTP, v7 HTTP rồi lặp đảo thứ tự. Trung vị khoảng khung đều 16 ms.

| Bản | P95 HTML (ms) | P95 HTTP (ms) | Chiều rộng canvas nền cuối lượt (px) |
| --- | --- | --- | --- |
| v7 | 73, 81 | 75, 36 | 1440, trừ lượt HTTP thứ hai 930 |
| v8 | 35, 37 | 35, 35 | 930 ở cả bốn lượt |

Sau mỗi lần đo, chờ 300 ms rồi gửi 240 pointermove chuột liên tiếp trên kệ. Số lần gọi getBoundingClientRect trên rail giảm từ 240 còn 0. V8 hạ độ phân giải nền sớm hơn trên máy chậm. Khi v7 cũng giảm độ phân giải, P95 gần v8. Chưa thể tách riêng tác động của từng thay đổi hoặc quy lỗi cho tệp HTML độc lập. Kiểm tra thêm độ nét nền với chuyển động thật.

## Giới hạn

Chưa chạy toàn bộ kho kiểm thử. Chưa xác nhận trên Windows, macOS hay Samsung A57 thật. Ưu tiên phản hồi về độ mượt khi rê chuột, chuyển nền header, bàn di cảm ứng, nét chữ trong lúc kéo và phản ứng khi đóng nhanh các bảng. Không suy ra đã đạt trải nghiệm LaziBook từ các kiểm thử này.
