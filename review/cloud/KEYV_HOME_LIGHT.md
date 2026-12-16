# KeyV · Ánh sáng trang chủ · 16/12/2026

## Mặc định trên main

Chủ dự án duyệt trang chủ B từ bản ánh sáng tại `2e1ac86`. `npm run dev` và `npm run build` dùng B. Bản thường tạo `dist/KeyV-preview.html` và trang web kèm PWA trong `dist`. `npm run build:home` vẫn xuất riêng `dist-home/KeyV_Anh_Sang.html`. Chỉ `npm run build:shelf` hiện lựa chọn A/B. Kệ trước B chỉ có khi chủ động dùng chế độ Vite `legacy`.

Tại thư mục gốc, dùng `npm ci` và Chromium theo [hướng dẫn](../BROWSER_TESTING.md). Có thể đặt biến `KEYV_BROWSER_EXECUTABLE` trỏ đến Chromium có sẵn.

```sh
npm run build
npm test
npm run test:home
npm run test:browser -- mobile-home physicalShelf desktopMotion
npm run test:browser:http -- mobile-home physicalShelf desktopMotion
npm run test:pwa
```

Để thử riêng HTTP, chạy `python3 -m http.server 4382 --bind 127.0.0.1 --directory dist` rồi `KEYV_TEST_URL=http://127.0.0.1:4382/ npm run test:home` ở cửa sổ thứ hai. Đối với bản xuất riêng dùng `npm run build:home` rồi `npm run test:home -- --home`.

Khi chuyển sang B, đã cập nhật kiểm tra cuốn ở giữa, xoay vòng, mở hồ sơ và thao tác chạm. Tên truy cập của nút đọc tiếp gồm cả tên sách để nhận diện chính xác ấn bản. Khoảng cách trên kệ di động dựa theo chiều rộng. Nền đo lại khi vùng chữ đổi cỡ. Chế độ giảm chuyển động dừng cả ánh phản chiếu trên gáy. Cloud Linux với Chromium 141 đã đạt 54 bài kiểm thử đơn vị và 9 bài giao diện kệ ngoại tuyến. Đây là kiểm tra phạm vi trang chủ, chưa chứng nhận toàn bộ phòng đọc hay thiết bị thật.

| Máy tính, khung 1440 × 900 | Điện thoại mô phỏng, 360 × 640 |
| --- | --- |
| ![Thanh giờ cạnh nút Tủ sách](images/home-time-desktop.webp) | ![Chỉnh giờ với bìa sách vẫn hiện](images/home-time-phone.webp) |

## Quyết định

- Kệ B dùng tối đa 10 cuốn, xoay vòng, bìa ở tâm. Với đủ 10 cuốn, khi đứng yên có một cuốn khuất ở phía sau. Không nhân đôi bìa ở hai đầu. Vẫn dùng thuật toán chọn sách sẵn có.
- Trên điện thoại mở **Không gian** để chỉnh giờ ở cuối màn hình. Trên máy tính có thêm thanh kéo dưới kệ. Cả hai dùng chung [LightDial](../../src/components/layout/LightDial.tsx). Ngày mới dùng ánh sáng đêm đến 05:30, sáng từ 05:30, trưa từ 10:00, chiều từ 15:00, hoàng hôn từ 17:00, đêm từ 19:00. Các nấc là giờ bắt đầu theo giờ địa phương. Lịch và nhãn xuất phát từ cùng bảng trong [atmosphereConfigs](../../src/shaders/atmosphereConfigs.ts).
- Mặc định tự động với người dùng mới. Chọn tay sẽ ghi nhớ nấc đó. Kho cũ đã có `lightingAuto: false` vẫn được tôn trọng, kể cả khi bản cũ lưu mặc định buổi sáng. Bật **Theo giờ máy** để theo đồng hồ. [Đồng hồ](../../src/store/useLightingClock.ts) cập nhật khi đổi phút hoặc quay lại thẻ. Giao diện chính đồng bộ ngày đêm với cảnh. Màu giấy phòng đọc vẫn theo tùy chọn đọc riêng.
- Điều chỉnh palette bầu trời, vị trí và độ sáng mặt trời, mặt trăng, ánh phản xạ ở giá, bóng chân sách và vùng tránh mưa tuyết. Bản không có WebGL vẫn có hướng chiếu sáng. Giữ dữ liệu, bìa và cảnh có sẵn. Các chế độ dựng dùng chung điều khiển giờ mới.

## Kết quả Cloud của bản thử trước khi chọn B

Linux, Chromium 141. Đạt 54/54 kiểm thử đơn vị bằng `node --test --test-isolation=none tests/*.test.cjs`. Bản thường đóng gói và xác minh 282 tài nguyên, Vite có cảnh báo gói lớn hơn 500 kB. Bộ thử giao diện mới đạt trên HTML tắt mạng từ đầu và HTTP, dùng nền dự phòng. Kiểm tra giờ khởi động buổi tối, đổi giờ khi quay lại, đổi nấc, kéo cảm ứng, chuột, phím mũi tên, tải lại lựa chọn, trở về tự động, cuộn vòng và mở rồi thoát phòng đọc. Đo ở 360, 390, 430, 1081, 1366, 1440 và 2560 px. Ảnh kiểm tra riêng bật WebGL, giảm chuyển động để so bố cục và thu nhỏ ảnh máy tính.

Chưa kiểm tra Galaxy A57 thật, chưa đo độ mượt trên thiết bị và chưa chạy toàn bộ hồi quy phòng đọc. Khi thử máy thật cần kiểm tra kéo ở nấc đầu và cuối, đóng mở thanh địa chỉ, đổi đồng hồ sau khóa màn hình và độ rõ của chữ ở chế độ đêm.
