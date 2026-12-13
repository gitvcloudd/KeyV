# KeyV · Phiên 4G · Hoàn thiện phòng đọc

## Phạm vi và mốc nguồn

- Nguồn chuẩn trước sửa: `a32a0f6bdb56997f45ee2e9b5adcd971e6312782`, cây `9f6a3b7187ff812be2c9b1e1c2088dcb302ef3b5`. Đầu nhánh tích hợp khớp khi tiếp nhận.
- Bộ bàn giao của chủ dự án gồm kế hoạch 4G.0–4G.8, audit Windows, HTML (3), báo cáo 16 mục và 85 ảnh. Dot mở HTML cũ và thao tác trên Chromium desktop 1440 × 900 và mobile mô phỏng 390 × 844 trước khi sửa. Ảnh tham chiếu không phải ảnh nghiệm thu bản mới; không đưa bộ tham chiếu, mã cũ hay nội dung sách của nó vào repo hoặc gói chạy thử.
- Giữ cuộn dọc mặc định, ưu tiên thiết lập đã lưu. Không thiết kế lại trang chủ, không thay chuẩn v2, không thêm thư viện nội dung, tài khoản, đồng bộ, Writer, SPEDIT hay âm thanh.

## Những gì thay đổi

| Mốc | Thay đổi cần kiểm |
|---|---|
| 4G.0 | Đối chiếu thân và chỉ mục của những chương đang được mở hoặc tìm trước khi dùng kết quả. Khi ghi bị lỗi không chốt chỉ mục hay đè mốc. PNG hợp lệ mở được dù không có chú thích, không sinh neo chữ. |
| 4G.1 | Aa có hai tab, hai cột desktop và bảng trượt một cột mobile. Tên và mẫu phông hiện trực tiếp, 15 mẫu giấy có Aa và dấu chọn, giữ lựa chọn theo tông. Khổ cuộn và khổ phân trang chỉnh độc lập. |
| 4G.2 | Khôi phục số chương, tên, hình thoi, phụ đề nếu nguồn có, chữ hoa đầu chương và nhịp đoạn; dùng cùng kiểu ở trang đo, trang thật và mặt giấy. Chừa chỗ cho dấu tiếng Việt ở đầu lá. |
| 4G.3 | Giấy, mực, vân và màu nhấn dùng cùng định nghĩa ở mẫu và trang thật. Đêm than/OLED áp dụng tới phòng, các bảng, xác nhận và lúc mở liên kết đã có dữ liệu ngoại tuyến. |
| 4G.4 | 390 × 844: vùng chữ hữu ích của căn trang phẳng từ 323,69 × 682,41 lên 342,03 × 754 px; 390 × 704 từ 323,69 × 542,41 lên 342,03 × 614 px với cùng Literata 19, giãn 1,75. Khung sách giữ lề ngoài riêng khoảng 17 px mỗi bên ở 390. Cuộn desktop đặt thân chữ giữa khung. |
| 4G.5 | Bìa → trang tên → nội dung; quay lại theo thứ tự. Nhấn, chạm, vuốt hoặc dùng phím; khép từ vùng đọc là thao tác chủ động. Bỏ nút gập/trang tên thường trực và chỉ báo lưu chiếm một hàng. Giữ mốc 0% và không ghi từ bản thử. |
| 4G.6 | Mục lục có tên sách, cấp và trạng thái theo dữ liệu. Tách lọc tên và tìm thân chương; vẫn tô từ khớp khi đổi phông rồi nhảy lại. Dấu trang có số lượng và xác nhận xóa riêng. |
| 4G.7 | Giữ mốc 650 ms của bìa. Phân biệt bìa cứng và bìa mềm; giấy nhấc từ góc, mặt sau dịu hơn. Kiểm đóng/mở, vuốt dở, giảm chuyển động và điều kiện xoay hoặc ẩn tab. |
| 4G.8 | Giữ CI Ubuntu với quyền `contents: read`, thêm PWA sau build và kích hoạt khi tệp trong `public/` thay đổi. Bằng chứng dùng sách tự tạo, phân biệt bản HTML xem trực tiếp và PWA thật. |

## Kiểm chứng

Mã kiểm: ứng viên `a22f851ddd1a854b2134a1ba8abe5a65fcb594db`, cây `09ab35bdac5b5b78d9a0abb31b9b78a521cff501`. SHA-256 HTML đối chứng của ứng viên: `1e6da112f0975dea4bfb53e94a100c966bceace8a337ddb4dd455f72e2717be3`. Sau mốc này chỉ hoàn thiện kiểm thử và tài liệu; gói ứng dụng không đổi.

- Cài sạch và build trên máy Cloud Linux của Dot, Node 24.24.0, Playwright 1.66.0, Chromium 151.0.7922.34. Khi vùng lưu trữ làm việc của máy Cloud chuyển sang chỉ đọc, Dot tiếp tục trong vùng tạm của chính máy đó, đối chiếu lại mã và Chromium trước khi thử tiếp. Ba subagent thực thi và hai subagent kiểm chứng đều là GPT‑6.3 Astra, mức Ultra, thuộc Dot. Không mở Codex Cloud, ChatGPT Work hoặc máy Windows của chủ dự án; chưa gọi GitHub Actions cho lần kiểm này.
- Kết quả tự động của Dot trên đúng mã: **219 ca khác nhau đạt**: 49 unit, 84 HTML ngoại tuyến, 84 HTTP và 2 PWA. Các nhóm file và HTTP giữ nguyên giới hạn của từng ca, không tự thử lại để coi một ca thất bại là đạt. Một số nhóm đầu hết giờ **toàn bộ nhóm** trên Cloud khi chạy song song; chạy riêng các ca chưa được chạy. Giới hạn toàn nhóm và số worker chỉ điều chỉnh ở bản sao kiểm thử. Workflow trong Git vẫn giữ giới hạn cũ; thời lượng runner GitHub chưa đo. Ca đo vùng an toàn mobile được lặp lại qua HTTP sau khi chờ canvas khởi tạo đúng 384 px; vết đo trên 4F và 4G đều có đúng hai thay đổi trong lúc khởi tạo, rồi không đổi kích thước ở cả năm bước vùng an toàn. Ca đổi ấn bản kiểm riêng tiêu đề và số chương theo bố cục mới. Ca click mép giấy lấy tọa độ sau khi thoát toàn màn hình, không lấy từ trước khi chuyển trạng thái. Số ca không cộng lại các lượt chạy lặp.
- Kiểm chứng độc lập dữ liệu/PWA: 50/50 trên mốc trước sửa chạm `6347d1a`; 5/5 tình huống trọng điểm kiểm lại trên `a22f851`, không cộng thành 55 ca riêng. Mục lục 1.000 chương đọc đúng một thân đích và cập nhật đúng một mục khi mở; giữ mốc 0%. Ảnh trơn có thể nằm trước chương có chữ. Nâng cấp thật từ 4F, xác minh SHA-256 của 81 mục mỗi bộ giao diện; JS sai đúng một byte bị từ chối. Sau khi dừng máy chủ và đóng hẳn Chromium, mở ngoại tuyến cùng hồ sơ vẫn đúng `p8:17`, dấu trang và cài đặt giấy; hồ sơ mới không giả vờ có nội dung. Không chuyển kho sang origin khác.
- Kiểm chứng độc lập giao diện: cả sáu phép truy dấu một lần chạm và bảy đường đi hai chiều đều đạt trên `a22f851`. Một lần chạm lề trái ở trang đầu chỉ lùi về trang tên; phải có lần chạm mới mới khép bìa. Dấu Ở dạng tổ hợp và chữ Đ lớn được kiểm trên màn ngang. 16 đối chứng A/A, B/B và A khôi phục ở 384 × 662 DPR 2 ổn định. Không thấy lộ viền bìa cứng lúc đóng tại 484/500/516 ms; hai loại bìa đi đến đúng trạng thái tại 650 ms theo đồng hồ kiểm thử. Các giá trị trong phần này không thay phép đo tốc độ trên máy thật.
- Tài liệu ảnh: 16 mục đối chiếu, thêm 6 bảng trình bày đủ 15 loại giấy trên desktop và mobile, dùng mẫu tự tạo. Video do trình duyệt ghi, quay chậm 1,75 lần; không dùng video tạo bằng mô phỏng khác để thay bằng chứng. HTML thử đã mở được bìa, trang tên, chương và Aa ở 1440 × 900 và 390 × 844 trong trình duyệt đặt ngoại tuyến; không có yêu cầu HTTP và chỉ dùng kho thử riêng.

## Tệp bàn giao

- `KeyV_4G_Phong_Doc.html` · SHA-256 `e1bdf8b6bacd836ef42e417e1cf7d46e3a068a9c2e927f14a9efb05df340f57b`. Biến thể xem trực tiếp của mã đã kiểm, chỉ khác ở dữ liệu thử và không gian lưu trữ cách ly.
- `KeyV_4G_Doi_Chieu_16_Muc.zip` · SHA-256 `c2fcaccd0a4cdadbcab5c53c3bfd030812078ff19583a3ceb9b1201639746944`. Giải nén và mở `index.html`; có cả gói chứng cứ kỹ thuật riêng để chạy lại.
- `KeyV_4G_Chuyen_Dong.mp4` · SHA-256 `ec366e34a9ce909f5d0f4ce923e7097872d2cfa1bb9242c9781b7f8175ea9255`. Ảnh quay thật trong Chromium ở khung mô phỏng, hai lượt gồm bìa cứng và bìa mềm, có mở, đọc, lật và đóng.

## Dữ liệu, giới hạn và quay lui

- HTML xem trực tiếp chỉ dùng dữ liệu tự tạo và kho thử riêng. Nó không dùng service worker, không kiểm định việc cài PWA và không di chuyển thư viện từ một web origin sang origin khác.
- Khi Chromium từ chối vào toàn màn hình, cảnh báo còn tạo một hàng 32 px ở 1440 × 900 và có thể dàn lại cột. Câu đang đọc vẫn nhìn thấy, ký tự nguồn và mốc lưu không đổi, không có lần ghi tiến độ. Đây là ngoại lệ giao diện còn mở, khác với việc thu hoặc gọi bộ công cụ khi đọc.
- Chỉ xác nhận mô phỏng Chromium Linux cho các số đo và ảnh trong vòng Dot. Còn kiểm độc lập trên Edge Windows với bìa và trên Galaxy A57 thật trong tab/PWA, gồm thanh địa chỉ hiện/ẩn, xoay, đưa nền và mở lại ngoại tuyến.
- Giữ nguyên dữ liệu người dùng. Lùi mã về `a32a0f6` nếu có quyết định quay lui; không xóa IndexedDB, đổi origin hay gỡ cache như một cách quay lui. Với origin đã cài PWA, cấp lại một bộ giao diện nguyên vẹn cùng origin qua quy trình cập nhật.
- Bản dựng sản phẩm trong kho riêng vẫn kế thừa dữ liệu mẫu từ 4F. Kiểm tra nội dung và quyền sử dụng trước bất kỳ lần triển khai công khai nào. Ba tệp bàn giao phía trên chỉ dùng dữ liệu tự tạo.
- Chưa hợp nhất hoặc triển khai. Quyết định nghiệm thu cuối và hợp nhất thuộc chủ dự án.
