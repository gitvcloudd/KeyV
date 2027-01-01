# KeyV · Bàn giao kỹ thuật

Ngày 02/01/2027. [Trạng thái dự án](START_HERE.md) · [Kế hoạch còn mở](review/cloud/KEYV_P5_NEXT.md) · [Quy trình kiểm thử](review/testing/KEYV_TEST_GATES.md).

## Vòng thử A4 và B4 ngày 02/01/2027

Mở [mẫu](review/cloud/a4-b4/KeyV_A4_B4.html) và so cùng cuốn ở Trang chủ, Kho sách, Chi tiết, phòng đọc và Nguồn & tệp. Sáu sách ban đầu cùng hai tệp thêm từ nguồn mô phỏng. Không truy cập Drive hay lưu bền. Kho Git chỉ có dữ liệu tự tạo, bản riêng dùng trích đoạn và bìa thật. F2 giữ nguyên.

Chạy `python review/cloud/a4-b4/verify.py` với Python Playwright và Chromium, nhận URL tùy chọn. Đã thử bản Git qua HTTP và bản riêng cục bộ trên Linux Chromium 360×740, 430×691 và 1440×900. Cả hai hướng đi vòng sáu sách, mở sách, đánh dấu, duyệt thư mục mẫu, thêm và về mốc đã lưu. Sửa lỗi tranh tràn che chữ trên điện thoại và kiểm lại ở hai chiều rộng.

Đã xem ảnh năm màn hình và chuỗi khung hình PC, mobile mô phỏng. A4 duyệt bìa nhanh, B4 có lối tắt và bảng chi tiết bên phải trên PC nhưng trên điện thoại phần kệ vẫn chiếm nhiều chiều cao. Phòng đọc chung bố cục. Chưa xác nhận trên thiết bị thật, độ mượt, kho lớn hoặc nghiệm thu thiết kế.

## Vòng thử A3 và B3

Tải [HTML độc lập](review/cloud/a3-b3/KeyV_A3_B3.html) và mở cục bộ. Bản Git dùng tám sách tự tạo và phông hệ thống. Bản thử riêng dùng bìa và trích đoạn EPUB, phông nhúng. Cảnh gán sẵn theo từng mẫu. Không có nhập sách thật, dữ liệu mất khi tải lại. Chưa đụng đến F2.

**Kiểm tra kỹ thuật.** Chạy `python review/cloud/a3-b3/verify.py` với Playwright Python và Chromium (biến CHROMIUM tùy chọn). Đã đạt trên Linux ở 1440×900, 430×691, 360×740 với dữ liệu tự tạo, gồm tìm không dấu, đổi cỡ chữ, giữ vị trí, đi vòng kệ và kiểm nội dung qua các trang. Đã thử thêm HTTP ở 390×844. Đã sửa và thử lại thao tác vuốt bắt đầu trên nút mũi tên ở 360 px.

**Trải nghiệm.** Đã xem ảnh và chuỗi khung hình PC và điện thoại mô phỏng. Trong clip riêng 430×691, giây 1 đến 3 chuyển cảnh A3 và giữ cuốn khi sang B3, giây 4 đến 7 thử đèn và giữ gáy, giây 13 đến 18 đặt mốc rồi quay lại đúng đoạn qua Chi tiết. A3 cho thấy nhiều bìa cùng lúc hơn. Trên B3, tên ngang khi giữ gáy giúp đọc chữ xoay nhưng thao tác này khó tự phát hiện. Chưa kết luận độ mượt, chưa thử trên máy thật. Không đưa clip hoặc sách riêng lên kho.

## Mẫu UI trước

[Bàn giao A2 và B2](review/cloud/a2-b2/README.md) gồm cách chạy, bài kiểm tra, kết quả và phần chưa làm. Độc lập với dist và kết quả CI của F2.

## Mốc đã kiểm

Mốc sản phẩm `2bf450e` trên `codex/keyv-p5`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52578315551) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52578315427) thành công trên Chromium Linux. Đã đọc log đúng SHA, 114 ca đơn vị, 27 ca nhanh mỗi chế độ, 212 ca Full trên HTML và 212 trên HTTP (61 + 46 + 53 + 52), 2 ca PWA.

Đã thử kho F1 lên F2 và nhập mới. Tổng cộng 28/30 tệp EPUB khác nhau theo SHA-256 được nhận, gồm bốn ca từng bị từ chối ở E1. Hai gói ZIP hỏng vẫn bị loại. Kiểm tra nguồn đã lưu và số phần. PDF báo chưa hỗ trợ. Hai DOCX thực chuyển theo lựa chọn, đối chiếu văn bản chính sau chuẩn hóa, thử bật chú thích, sao lưu nguyên nguồn và phục hồi vào kho trống.

Đã xem ảnh tại 360, 390, 430, 1440 và 2560 px, video lật trang, thử 36 liên kết chương và đường về mục lục, lọc chương ở sách dài, đổi chế độ trình bày và đọc tiếp sau tải lại. Không đưa dữ liệu riêng vào Git. HTML độc lập, báo cáo ảnh và video giao riêng qua thư viện ChatGPT.

Các con số thuộc mã F2 trên Chromium Linux. Chưa nghiệm thu Windows hoặc Galaxy A57 vật lý. Không lấy kết quả này cho mã mới. Bản HTML thử F2 đã giao qua thư viện riêng, chưa đưa bản độc lập lên Drive. Không nhầm Drive lưu kết quả CI với tính năng đồng bộ sản phẩm.

## Dựng lại từ mã

Dùng thư mục có package.json. Xác minh nhánh và SHA, xem thay đổi cục bộ trước khi làm. Với môi trường mới, xem [thiết lập trình duyệt](review/BROWSER_TESTING.md) và chạy theo thứ tự.

```bash
npm ci
npm test
npm run build
npm run test:browser:check
npm run test:browser
npm run test:browser:http
npm run test:pwa
```

Nếu thiếu trình duyệt, cài Chromium theo hướng dẫn trước khi chạy nhóm browser. Giữ cùng cấu hình trình duyệt trong phiên. Mở trực tiếp `dist/KeyV-preview.html` và thử HTTP bằng `npm run preview -- --host 127.0.0.1 --port 5173`. Không dựng lại dist khi trình duyệt đang chạy bộ kiểm thử. Khi dùng Actions, kiểm kết quả từng nhóm theo đúng SHA. Không dùng retry để che lỗi.

## Bằng chứng cần giữ

Đối chiếu UI trên desktop và mô phỏng cảm ứng, sau đó ghi kết quả máy thật riêng. Giữ sách riêng, dữ liệu đọc, ảnh tài khoản, video cá nhân và token ngoài Git và CI. Chỉ thử khôi phục trên bản sao. Giữ ZIP nguồn và tệp đối chứng. Không công khai, đổi thanh toán, hợp nhất hay triển khai nếu chưa được giao.

## Tra cứu lịch sử

- [Bàn giao trước khi rút gọn](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/CLOUD_HANDOFF.md) · [nhật ký khởi động cũ](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/START_HERE.md) · [ghi nhớ kỹ thuật đầy đủ đến F2](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/KEYV_PROJECT_MEMORY.md).
- [Kế hoạch sửa ban đầu](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/review/cloud/KEYV_P5_REPAIR_PLAN.md) · [biên bản P5 tháng 12](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/review/cloud/KEYV_P5_NEXT.md) · [tài liệu chuyển phiên cũ](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/CLOUD_PROMPT.md).
- [Hướng dẫn tích hợp phiên 4](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/INTEGRATION.md) · [bàn giao R4](review/history/KEYV_R4_MAIN.md) · [đề bài thử nghiệm đã đóng](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/review/cloud/TEMP_DOT_4H_DESIGN.md). HTML R4 ở gốc còn dùng cho đối chứng trong `scripts/verify-handoff.cjs`.
