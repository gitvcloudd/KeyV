# KeyV · Phiên 4F · PWA và bàn giao Phiên 4

13/12/2026. Nối từ 4E `12fa6fd5fe2ad0d2b52bfc5c8b60a242a1f30ff8` theo [kế hoạch 1.3](PHIEN_4_DOT.md#4f--pwa-và-bàn-giao). Không có lỗi 4E xác nhận chặn bước này. Nhánh tích hợp: [dot/keyv-phien-4b-20261213](https://github.com/gitvcloudd/KeyV/tree/dot/keyv-phien-4b-20261213); [so với main](https://github.com/gitvcloudd/KeyV/compare/main...dot/keyv-phien-4b-20261213). Main giữ nguyên 2.3.9; chưa merge, deploy hoặc mở quyền. Codex review độc lập trước khi chủ dự án quyết định hợp nhất.

## Thử đúng bản PWA

```sh
npm ci
npm test
npm run build
npm run test:pwa
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Dùng `http://127.0.0.1:4173/` nhất quán; đổi IP/tên máy, cổng, giao thức hoặc mở HTML bằng `file://` sẽ sang vùng lưu khác. Localhost là môi trường thử secure context; khi phục vụ từ host không phải loopback cần HTTPS. Bản HTML độc lập vẫn dùng để xem thử, không xác minh cài PWA, service worker hay chuyển thư viện giữa hai vùng lưu. Không dùng Chromium Profile cá nhân cho bài kiểm thử.

## Phạm vi và kiểm chứng

- Hai tác giả, hai nghiệm thu độc lập: agent nội bộ Dot, **GPT-6.3 Astra, mức Ultra**. Dùng Cloud Linux của Dot, dữ liệu tổng hợp và thư viện local, không dùng Codex Cloud, ChatGPT Work, Windows của chủ dự án hoặc ảnh từ GitHub Actions.
- Không thêm nhập định dạng, đồng bộ, thay đổi cảnh nền, âm thanh/TTS hay kho công khai. HTML tải xuống và production SW là hai entry khác nhau.
- Dot xác minh trên đúng mốc: **177 ca tự động** (44 unit, 66 HTML ngoại tuyến, 66 localhost HTTP và 1 kịch bản PWA tích hợp). Không bỏ ca, không flaky và không retry tự động. Hồi quy và nghiệm thu độc lập là hai tập riêng, không cộng trùng. Node 24.24.0, Playwright 1.66.0 và Chromium 151.0.7922.34.

## Những gì thay đổi

- Vỏ KeyV có manifest tiếng Việt, biểu tượng 192/512, chế độ standalone, font cục bộ và service worker tại `/sw.js`. Mỗi tập tệp giao diện có ID riêng theo nội dung. Worker chỉ lưu các tệp đã kê khai và kiểm cả MIME lẫn SHA-256; không đưa sách cá nhân, mốc hoặc dấu trang vào cache giao diện. IndexedDB `keyv_library_v2` giữ nguyên schema 2.
- Bản mới chưa tải đủ hoặc sai bytes không thay thế bản đang chạy. Mặc định worker mới chờ; KeyV không tự buộc kích hoạt/tải lại tab. Thông báo chỉ hướng dẫn đóng các cửa sổ sau khi trạng thái lưu an toàn, có **Để sau**, đặt trong luồng phía trên sách khi xuất hiện để không đè các nút điều khiển. Không áp dụng cache web cho bản HTML xem thử.
- Trong **Mục lục**, nhấp thường vẫn chuyển chương. Nhấp phải hoặc nhấn giữ chương đã có trên máy để lấy liên kết cục bộ `/#/read/…`; phần sau dấu `#` không được gửi đến máy chủ. Liên kết không gửi nội dung hay mốc đọc, chỉ mở nơi đã có cùng sách và chương. Mở chương không tự cập nhật tiến độ. Có thể **Về thư viện** khi chương còn thiếu, hỏng hoặc đã xóa. Nút Back giữ thứ tự lớp; **Về thư viện** không bị mắc vòng khi chuyển giữa hai liên kết.
- Giữ hình thức của Mục lục, Dấu trang và Tìm kiếm; không đổi Cuộn dọc mặc định, giấy, cỡ, bìa 650 ms hoặc lật giấy 4E.

## Mốc và khả năng quay lại

- Mã ứng dụng đã thử: tree Git `b72357138e3e4801631994a295ad6cf21f3cc875` trước khi chỉ bổ sung tài liệu. Vỏ web `4749577e52035c758cb8a384`; SHA-256 `index.html` `c738a546d942330a8a309e657ab4759995690e9c690542972a236a6ee51fd19d`, `sw.js` `d923404c6d340c872a14f4ddc93f742a9bc49236c58b06e913d79a981b2fffad`. HTML xem thử `KeyV_4F_Xem_Thu.html`, SHA-256 `c3ee086bf13f07a265cdb1b4ec8c50c067508692875c8ad05b723620819b6182`.
- Dùng commit 4E `12fa6fd` hoặc commit mốc tương ứng để đối chiếu hoặc quay lui **mã nguồn** sau khi quyết định. Nếu một web origin đã từng cài PWA, không chỉ xóa worker hay đổi cổng để quay lui; giữ URL worker/origin và cấp lại một bộ giao diện nguyên vẹn có quy trình update. Không xóa dữ liệu website hoặc hạ IndexedDB để đổi bản. Không triển khai phương án quay lui production ở đây.
- Còn phải kiểm thử cài ứng dụng native, chế độ standalone thật và viền bìa trên Edge Windows/Galaxy A57; kết quả qua worker của Chromium Linux hoặc thay đổi viewport không thay cho các bước đó. Chưa có khẳng định tương thích rộng với EPUB. Vòng tổng duyệt Codex là bước kế tiếp được lên kế hoạch, chưa khởi chạy.

## Nghiệm thu độc lập PWA trên đúng build

- Chromium Linux 151.0.7922.34, cố định localhost và cùng hồ sơ browser. So V1 thật `b59ae09810601d195bc7d496` với V2 thật `4749577e52035c758cb8a384`. Tách năm lỗi: JS trả HTML 200, CSS 404, JS sai hash nhưng đúng MIME, CSS đúng hash nhưng sai MIME, và quota CDP bị ép tại 5.530.818 byte (usage lúc đó 5.432.514 byte). Cả phép ghi đối chứng và worker đều báo `QuotaExceededError`. Bản cũ giữ đủ 81/81 tệp và sau mỗi lỗi vẫn mở nguội ngoại tuyến về đúng dấu. Đây là quota mô phỏng, không phải dung lượng thực tế của điện thoại.
- Khi trả bản V2 đầy đủ, hai tab giữ đúng vỏ cũ; đóng một tab vẫn chờ, đóng tab cuối mới nhận bản mới, không ép tải lại. Sau khi dừng hẳn máy chủ và trình duyệt, mở lạnh từ kệ và URL chương đều do worker trả đúng bản V2. Giữ mốc UTF-16 của chữ tiếng Việt NFD tại 4.714, dấu ở 3.743, dấu kiểu cũ, giấy Đêm than, độ đậm 600 và DB v2. Cache không do KeyV quản lý còn nguyên. Đối chiếu từng byte của 81 tệp vỏ, tổng 1.596.690 byte; kiểm chứng bằng cổng đã đóng và yêu cầu ngoài cache thất bại, không dựa vào riêng `navigator.onLine`.
- Hồ sơ sạch lần đầu ngoại tuyến không mở được và cài được khi lên mạng. Cài đầu thiếu icon, kể cả trả HTML 200, không nhận vỏ lỗi; có kết nối lại cài được. Xóa một icon khỏi cache thử: byte sai không lấp lại cache, byte đúng phục hồi. Khi tab khác sửa thân chương mà giữ revision khiến ghi thất bại, cả hai tab không được hướng dẫn đóng nhầm.
- Thông báo bản mới kiểm hình học và khả năng bấm ở 10 khung từ 320px đến 2560×1600, kể cả ngang 844×390, không che nút và có thể đóng bằng Enter; nút đạt 71×44 px trong phép thử. Manifest do Chromium phân tích là `standalone`, không báo lỗi installability; icon PNG giải mã đúng 192×192, 512×512. Không thay thế kiểm thử cài/khởi chạy **cửa sổ ứng dụng native**. Browser Cloud chạy được worker, nhưng bản Chrome đầy đủ bị môi trường từ chối socket cục bộ, và chế độ standalone không được mô phỏng đúng bằng CDP trên bản headless này.
- Phép kiểm riêng của Dot trên HTTPS loopback với chứng thư thử chỉ được tin trong đúng hồ sơ thử bằng dấu vân tay khóa: secure context đúng, cùng profile mở nguội qua worker sau khi dừng server vẫn là V2. Không phải triển khai HTTPS công cộng. Raw độc lập PWA SHA-256 `e293a7692e1e7566c42169ac19bf394a9298988137198876187bd848416e7898`; raw HTTPS `9791cc1085570eed0aaf8036efec12064f2a7b9ba13a2cd905a059b7e15855ad`.

## Nghiệm thu độc lập trình đọc trên đúng build

- 17/17 ca mở chương trực tiếp và 4/4 chuỗi quay về kệ đạt, bao gồm link hỏng thứ hai khi đang ở link hợp lệ, tải lại, Back một lớp và nút Về thư viện. Đã kiểm cả trường hợp sách chưa có, chương đã xóa, revision khác, link sai và kết nối chậm. Đối chiếu vị trí trước/sau, không ghi nhầm mốc khi mở link.
- Chuyển nguồn 4E → 4F trên đúng một origin và một hồ sơ, không nạp lại dữ liệu thử. Sau khi cài worker, đóng browser và server rồi mở lạnh từ URL chương: dấu `p34:1801` (UTF-16, dấu tiếng Việt NFD), tiến độ `p34:2363`, phông, khổ và giấy giữ nguyên, không phát sinh ghi khi mở. Bốn snapshot v2 có SHA-256 `c1411d7a84d46857cf88192d5d6b20bb40d66dfbffb121a1256a956db9c69fcb`.
- Hành trình đổi cuộn/phân trang, chỉnh khổ, phông, dấu trang, vuốt, xoay, Back, thu/gọi công cụ và mở lại đạt. 31/31 phép đo hình học đối chiếu 4E khớp; 11/12 cặp ảnh trước/sau trùng pixel, cặp còn lại khác viền focus khi mở bằng URL thay vì chọn từ kệ. Ảnh giữ riêng, có desktop 16:10, dọc ngắn và ngang với dữ liệu mẫu. Đã sửa độ ưu tiên CSS của điều hướng: 4/4 cảnh kiểm thử khớp về style được đo và pixel các dòng chương. Fullscreen gọi từ ứng dụng đạt với phím/chạm trong mô phỏng, không đồng nghĩa cửa sổ PWA standalone.
- Mở lạnh thẳng chương 2.400 trong 390×704: đọc đúng một thân trong sách này, một thân mẫu Tam Thể khác lúc khởi tạo; chỉ một chương gắn DOM. Mục lục hiện 11 hàng và không đọc thêm thân. Đổi bố cục tương đương 125/150/200% bằng viewport CSS + DPR giữ đúng mốc, không ghi nhầm; không phải zoom thật của hệ điều hành. SHA-256 tổng hợp raw `58ea8b62a0296dce03d474a5762d05015e590c24eb008433ab253ae15fac01db`.

## Đo tải trên sách 2.400 chương

4E → 4F, cùng Chromium Cloud Linux và HTML file, 1440×900, cỡ 19px, một lần làm nóng và trung vị 5 lần. Hai phép đo cùng dữ liệu tổng hợp, không suy ra tốc độ máy thật. Heap là bộ nhớ JS sau GC, không phải tổng RAM.

| Thao tác | Bấm → ổn định (ms) | Heap JS MiB | Phạm vi dữ liệu |
|---|---:|---:|---|
| Mở hồ sơ | 157,5 → 154,1 | 5,74 → 5,8 | 2.400 khóa + 2.400 metadata; không đọc thân, không dựng chương, 12 hàng |
| Đọc tiếp chương 2.400 | 83,8 → 67,4 | 5,79 → 5,83 | Đọc đúng 1 thân, dựng đúng 1 chương |

Riêng lập bản đồ trang 0,8 → 3 ms. Raw SHA-256 `3708f2266dcc2df20376ac7e8a93f65406be928162f0d6583f78ca713600ddf7`; kiểm lại bằng `scripts/measure-layout4b.cjs` với hai bản HTML.
