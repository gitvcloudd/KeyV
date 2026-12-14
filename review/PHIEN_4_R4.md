# Phiên 4 · R4 · 14/12/2026

Tiếp nối R3 trong phase4-experience. Mở ../KeyV-Phien-4-R4.html.
Ảnh đối chiếu: ../KeyV-Phien-4-R4-So-Sanh.html, gồm LaziBook do chủ dự án cung cấp, R3/R4 cùng viewport, bìa cứng/mềm và popup sáng/tối. Giữ nguyên R3 và các gói gốc. Chưa push/merge/deploy.

## Khổ và dàn chữ

Bỏ trần mặc định 1240×800 của R3. Sách hai trang lấy diện tích thực của bàn đọc, tỷ lệ cơ bản khoảng 1,58; trần ngang 2120 px ở chế độ thường, 2280 px toàn màn hình. Desktop dọc tự dùng trang đơn lớn hơn, mặc định tối đa ngang 780 px. Giữ ưu tiên khổ và lề người dùng đã lưu.
Toàn màn hình giảm vùng ngoài sách và tỷ lệ lề. Bìa, giới thiệu, nội dung vẫn dùng chung canvas.
Kéo mép sách chỉ đổi chiều ngang; chiều cao canvas hai trang giữ theo bàn đọc, tránh co cả quyển khi chỉnh khổ.
Giãn dòng mặc định mới 1,60 và cách đoạn 0,25 em; không ghi đè giá trị người dùng đã chọn.
Mobile dùng lề chữ tự động 20–26 px, giữ vùng giấy gần trọn viewport. Không chừa chỗ cố định cho công cụ và không thêm nút kéo khổ trên điện thoại.

Đo cùng chương Tam Thể, cùng Literata 19 px, thiết lập mới:
| Vùng web | R3 giấy | R4 giấy | Số trang R3 → R4 |
| --- | --- | --- | --- |
| 1440×900 | 1240×800 | 1304×825 | 37 → 30 |
| 1707×944 | 1240×800 | 1402×887 | 37 → 25 |
| 2560×1600 | 1240×800 | 2120×1342 | 37 → 11 |
| 980×1680 | 680×952 | 780×1092 | 26 → 17 |
| 390×670 | 376×656 | 376×656 | 52 → 49 |
| 390×844 | 376×830 | 376×830 | 40 → 38 |

Số đo máy tại r4/before-metrics.json và r4/after-metrics.json. Số trang chỉ dùng so cùng nội dung và viewport giữa R3/R4. Ảnh LaziBook khác tác phẩm, thiết lập và tỷ lệ ảnh, chỉ dùng so chất liệu và tương quan bố cục, không suy ra năng lực chứa chữ từ hai sách khác nhau.

## Mô phỏng sách

Đã tìm đúng nguyên nhân viền xanh dày vẫn xuất hiện sau R3: quy tắc cũ của sách hai trang có độ ưu tiên cao hơn stylesheet tinh chỉnh, ép viền về 4–6 px và nền bìa đậm.
R4 ghi đè đúng lớp case, dùng mép bìa 1–2 px, bỏ phần cạnh giả trùng với lớp giấy. Gáy có chuyển sắc gọn, lớp giấy có các đường cắt mảnh và độ dày chuyển từ cạnh chưa đọc sang cạnh đã đọc.
Bìa cứng có cánh liền và mép ván; bìa mềm dùng mặt cong bằng các dải có ánh sáng liên tục. Giữ chuyển động 650 ms và lật trang 460 ms. Không thêm công cụ bỏ qua hoạt ảnh.

## Liquid Glass

Aa, Mục lục/Tìm kiếm, chú thích dùng chung kính trung tính sáng/tối, viền bắt sáng, bóng nông và màu nhấn xanh xám, độc lập màu giấy.
Một lớp backdrop-filter 24 px cho mỗi popup, nền phủ ngoài chỉ blur nhẹ. Khi kéo thanh chỉnh trang vẫn xem trang thật.
Có fallback nền rõ cho trình duyệt không hỗ trợ blur và khi prefers-reduced-transparency. Không áp kính lên vùng in của sách. Không đổi vị trí, nhóm công cụ hay hành vi mobile/desktop.

## Phông đọc

Bảng chọn gồm Literata, Noto Serif, Lora, Georgia, Times New Roman, Palatino Linotype.
Ba họ đầu được đóng gói cùng ứng dụng, gồm latin/tiếng Việt, thường 400/600/700 và nghiêng 400. Noto Serif/Lora cố định gói @fontsource 5.1.0 trong lockfile. Dùng ngoại tuyến, không gọi CDN font.
Ba phông hệ thống chỉ kiểm tra khi người dùng chọn; nếu thiếu có thông báo và dùng Literata. Nhãn phông cũng dự phòng serif.
Giữ registry cũ để đọc thiết lập đã lưu; phông cũ không có trong sáu lựa chọn được ghi rõ là phông đã lưu. Không tự xóa lựa chọn riêng hay sửa dữ liệu sách.
Giấy phép font ở licenses/, public/font-licenses/ và trong HTML độc lập.

## Kiểm chứng và giới hạn

Build 28e9203708c148770d00335f. npm ci --offline từ cache sạch đạt, build đạt, 50 kiểm thử đơn vị và 2 PWA đạt.
113/113 Edge HTML ngoại tuyến và 113/113 Chrome HTTP đều đạt, không retry. Logs: r4-final-file.log và r4-final-http.log. Gallery tải đủ 34 lượt ảnh ở 390 và 1440 px.
Thêm ba ca kiểm tra bộ serif thực tải được, kính không đổi màu theo giấy, khổ và mật độ chữ cơ bản.
Cập nhật các kỳ vọng cũ về màu nền đặc, phông bị bỏ khỏi picker và giãn dòng. Loại thời gian layoutMs khỏi so sánh trạng thái đọc, vì đó là số đo thời gian chạy thay đổi giữa các lần, không phải vị trí đọc.
Ảnh mobile là mô phỏng Chrome Windows; chưa kiểm GPU Android thật. Chưa coi UI được duyệt.
Không đổi IndexedDB v2, mốc ký tự, quy tắc đọc lần đầu/đọc tiếp; bản đọc thử không ghi tiến độ thật.
Quay lui bằng R3-Source.zip. Nguồn hiện tại vẫn phase4-experience/src.

