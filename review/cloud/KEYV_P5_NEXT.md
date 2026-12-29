# Bàn giao KeyV cho phiên tiếp theo | 25/12/2026

## 30/12/2026 · P5 F2, tương thích tệp và nghiệm thu tích hợp

Mốc sản phẩm `2bf450e` trên `codex/keyv-p5`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52578315551) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52578315427) thành công trên Chromium Linux. Đã đọc log đúng SHA, 114 ca đơn vị, 27 ca nhanh mỗi chế độ, 212 ca Full trên HTML và 212 trên HTTP (61 + 46 + 53 + 52), 2 ca PWA. Hoàn tất F2 trong phạm vi này. P5 vẫn mở cho Windows và Android thật, chưa hợp nhất main hoặc triển khai. Các chỉ dẫn bắt đầu F2 dưới đây là lịch sử.

Xem mục F2 trong KEYV_PROJECT_MEMORY.md.

## 28/12/2026 · P5 F1, nhập sách dài và phòng đọc cảm ứng

Mốc sản phẩm `fe54657` trên `codex/keyv-p5`, sau `389dcbc`, `43e849d` và `d43ea76`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52265679742) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52265679637) trên Chromium Linux. Cả hai lượt đã thành công. Đã đọc log đúng SHA, 114 ca đơn vị, 27 ca nhanh mỗi chế độ, 209 ca Full trên HTML và 209 trên HTTP (58 + 48 + 51 + 52), 2 ca PWA. Bắt đầu F2 từ mã này. Chưa đóng P5, chưa hợp nhất main, chưa triển khai. Chỉ dẫn bắt đầu F1 ở dưới là lịch sử. Chưa kiểm Windows hoặc Android thật.

Xem quyết định và giới hạn của F1 ở đầu KEYV_PROJECT_MEMORY.md.

## 28/12/2026 · P5 E2, chuyển động lật giấy

Mốc sản phẩm `ddaec4d` trên `codex/keyv-p5`, sau `611a1fe`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52253947306) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52253947066) đã qua trên Chromium Linux. Có 114 kiểm thử đơn vị, 27 ca nhanh mỗi chế độ, 204 ca đầy đủ mỗi chế độ HTML và HTTP cùng 2 ca PWA. Đã xem lại video lật EPUB thực trên một và hai trang, cả bản HTML lẫn HTTP. Điện thoại là mô phỏng. Chưa kiểm Android thật hoặc Windows. Tiếp theo là F1 rồi F2, chưa đóng P5, chưa hợp nhất hoặc triển khai. Các chỉ dẫn bắt đầu E2 bên dưới là lịch sử.

Xem mục E2 trong KEYV_PROJECT_MEMORY.md về số đo và kiểm tra khi tiếp tục F1.

## 28/12/2026 · P5 E1, bìa và khung

Mốc sản phẩm trên `codex/keyv-p5` là `7473caa` sau `31581ad` và `3d04121`. Tiếp theo là E2. Chưa đóng P5, chưa hợp nhất vào main hoặc triển khai. Những chỉ dẫn bắt đầu E1 bên dưới là lịch sử.

[Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52218888886) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52218888860) trên Chromium Linux. Đã qua 114 kiểm thử đơn vị, 27 ca nhanh mỗi chế độ, 202 ca đầy đủ mỗi chế độ HTML và HTTP, 2 ca PWA. Đã xem trực tiếp cả bản HTML và HTTP với EPUB thực, chụp màn hình và xem lại khung hình từ video. Mobile là mô phỏng. Chưa xác nhận Android thật, Windows hoặc duyệt thẩm mỹ cuối cùng.

Xem mục 28/12 trong KEYV_PROJECT_MEMORY.md về số đo, kiểm thử và các ca cần xử lý tiếp.

## 27/12/2026 · D1 đã qua kiểm thử trên Chromium Linux

Mốc đã kiểm 1548081 trên codex/keyv-p5. Mã sản phẩm d44410b sau 93a51e0. 1548081 chỉ bổ sung kiểm thử kệ sách. Tiếp theo là E1 về hình học bìa và khung. Chưa đóng P5, chưa merge, chưa deploy. Các ghi chú bên dưới về việc bắt đầu D1 là lịch sử.

Xem [kết quả D1](KEYV_P5_REPAIR_PLAN.md) trước khi tiếp tục.

## 27/12/2026 · Nghiệm thu A1, B1, B2 và triển khai C1, C2

Đọc [kết quả và quyết định kỹ thuật](KEYV_P5_REPAIR_PLAN.md) ở đầu kế hoạch. Mã hiện hành d4f0632. Giữ khóa nguồn và mốc ký tự, nhãn và kiểu trình bày là lớp hiển thị. KeyV mặc định, Nguyên bản EPUB riêng từng sách. Nghiệm thu kỹ thuật trong phạm vi Chromium Linux và mô phỏng. D1 là bước kế tiếp. Chưa duyệt toàn bộ P5, chưa merge hoặc deploy. Các mục dưới là lịch sử.

Bản d4f0632 đã qua [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52092851762) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52092851774). Đã đối chiếu log 114 unit, smoke 27/27 mỗi giao thức, Full 55 + 46 + 48 + 49 = 198/198 cho cả HTML độc lập và HTTP, PWA 2/2. Máy thử qua 15/15 ca bookDefaults, coverMotion và epubP5 trên mỗi giao thức. Bản HTML thử nghiệm d4f0632 dài 6.297.127 byte, SHA-256 `38615ef7f155314ce5fefa9bdaabac45abf7b2389eba1ec970eb49329913168e`.

## 27/12/2026 · P5 đợt đầu A1/B1/B2 tại f7d2d27, chưa nghiệm thu

Nhãn chương và mục lục được dẫn xuất khi hiển thị. Giữ nguyên cấu trúc IndexedDB, khóa, mốc, nội dung nguồn. Không suy số chương bằng cách trừ hằng số. Giữ đích con khác nhau và nhãn trung tính khi chưa rõ chương. Kiểm tra khung theo kích thước từng loại bìa trong CSS.

GitHub qua 112 ca đơn vị. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52087877678) HTTP 27/27, HTML 26/27. bookDefaults nhận khung sách sau tải lại. Kiểm tên sách và trạng thái sau từng thao tác. [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52087877626) mỗi bên 197/198. bookDefaults qua nhưng coverMotion dừng ở lift trước phép đo viền kép. Cặp ảnh từ results.json của CI đổi sáng toàn dải 768 × 22. Phân lập chuyển cảnh và đồng hồ hoạt ảnh, giữ nguyên tiêu chí kiểm tra. Kiểm tiếp nhãn thiếu tên và phân cấp trước C1. Chưa chuyển sang Liquid Glass. Ghi chú cũ bên dưới theo thời điểm lập kế hoạch.

## 27/12/2026 · Kế hoạch sửa P5 sau kiểm thử sách thật

Đọc [kế hoạch 10 phiên và điều kiện nghiệm thu](KEYV_P5_REPAIR_PLAN.md) trước khi sửa. Bắt đầu A1 trên kho thử, kiểm riêng nhãn chương, mốc ký tự và đích mục lục. Mỗi phiên có kiểm tra trực tiếp trước/sau trên sách thật. Chưa triển khai đợt sửa, chưa nghiệm thu P5. Các mã A1 đến F2 là nhóm công việc, giữ nguyên phiên bản sản phẩm.

Repo gitvcloudd/KeyV, nhánh codex/keyv-p5. Lấy đầu nhánh mới nhất. Mốc rà soát b35d909 chỉ cập nhật tài liệu, mã ứng dụng được đánh giá là 788516a. Các kết quả xanh cũ chỉ áp dụng cho bản đã chạy. P5 còn mở. Chưa phát hành bản sửa mới từ lần rà soát. Không cần đọc lại chat để bắt đầu.

## Vì sao ưu tiên P5

Nếu lúc nhập đã làm phẳng cấu trúc và bỏ thông tin về thiết kế, đổi CSS trong phòng đọc không thể khôi phục chính xác ấn bản. Hơn nữa, một thay đổi dàn trang có thể dịch vị trí đọc, đích liên kết và điểm lật. Vì vậy ưu tiên sửa đường đi của dữ liệu tới trang sách, kiểm chứng trên cùng ấn bản rồi mới thay toàn bộ giao diện. Giữ P5 đủ phạm vi để sửa lỗi hiển thị, cử chỉ và bìa ngay trong phòng đọc.

Đọc [kiểm kê đã triển khai](KEYV_P5_EPUB_PRESENTATION.md) cùng [lỗi và tiêu chí nghiệm thu](KEYV_P5_CORE_AUDIT.md). Một số cơ chế như bỏ bìa trùng đã có. Tái hiện lỗi rồi sửa tiếp, tránh viết lại phần đang hoạt động. Giữ tệp gốc, mốc ký tự, tương thích sách cũ và dữ liệu IndexedDB. KVB là lựa chọn tối ưu nội bộ. Không ép chuyển đổi.

## Bắt đầu ở đâu khi được giao triển khai

1. Dùng Tam The - Luu Tu Han.epub của Yêu Kindle trong Library hoặc kho ebook Drive riêng đã cấp quyền. Xác minh đúng ấn bản qua trang thông tin, mục lục 36 liên kết và chương 1 có nền xanh, chữ trắng, chữ U lớn bên trái. Không thay bằng bản khác cùng tên. Dùng tập 2 Khu Rừng Đen Tối cho trang tên, tác giả, mở đầu và mục lục phân cấp. Nếu thiếu đúng tệp, ghi rõ và tiếp tục ca độc lập. Không đưa sách, ảnh trang riêng hoặc thông tin truy cập lên Git hay artifact CI.
2. Trước khi sửa, nhập bằng giao diện, chụp trạng thái đọc ẩn công cụ và hiện công cụ, kiểm tra đích mục lục và mở lại sách. Theo dấu từ importBook.ts qua bộ đọc EPUB, epubStyles.ts, dữ liệu lưu, khâu đo trang và hiển thị. So sánh với ảnh cùng đoạn ở LaziBook. Kiểm song song một EPUB thô để tránh tối ưu riêng cho một cuốn. Kiểm riêng lỗi khung 6 px so với 4 px trong bookWheel4g.spec.cjs. Không sửa kỳ vọng chỉ để qua kiểm thử.
3. Thứ tự đề xuất A đến F cho đợt sửa này gồm toàn vẹn dữ liệu, cấu trúc, dàn trang, điều hướng, mô phỏng sách, sau cùng là lưu trữ, hiệu năng và hồi quy. Đây là nhóm việc, giữ nguyên các mốc phiên bản P5 đã có. Mỗi nhóm phải có kết quả trước và sau, phần chưa thử và lỗi còn mở. Một ca đổi màu viền đạt không chứng minh bìa đẹp. Ảnh tĩnh không chứng minh lật mượt. Xem lại video kéo chậm, nhanh, đảo chiều và hủy, cả đầu trang lẫn thân bài. Phân biệt máy thật và mô phỏng. Giao HTML độc lập ghi rõ phiên bản vào thư mục Drive thử nghiệm đã dùng khi có bản cần test.

## Quyết định sản phẩm và phần còn mở

KeyV mặc định cho mọi EPUB. Nhận diện chất lượng biên tập để giữ điểm nhấn nhất quán trong chế độ mặc định, không tự đổi chế độ vì thấy nhiều CSS. “Sách này” lưu lựa chọn Nguyên bản EPUB theo cuốn. “Trang” giữ phong cách dàn trang và loại bìa. Không gán đồng loạt chữ đầu đỏ đô. Phân trang khởi đầu với khung sách, cho phép trang phẳng và lật giấy. Cuộn dọc dùng trang phẳng, khóa khung và hiệu ứng. Giữ tên chương và số trang cùng góc phải, di chuyển cùng giấy. “Về chỗ cũ” là đề xuất gọn cho liên kết, cần thử với mục lục và chú thích. Phải phân biệt chạm với vuốt trước khi điều hướng.

## UI sau P5

Đọc [nghiên cứu UI, tài liệu tham chiếu và tiêu chí thử](KEYV_P5_UI_RESEARCH.md). Chủ dự án muốn bỏ ràng buộc Sequoia. Giữ những tương tác 4H đã được chấp nhận và làm lại hệ thống điều khiển theo hướng Liquid Glass trên nhánh riêng. Phản hồi độc giả về UI chưa tích cực. Giả thuyết thiết kế cần kiểm chứng là nút bo góc, vật liệu và trạng thái chọn thiếu nhất quán, header chìm vào cảnh sáng. Giữ cảnh nền và sách làm trọng tâm. Phân biệt kính điều khiển với giấy, bìa và gáy. Tránh thêm lớp mờ khắp nơi gây giảm tương phản và giật nền.

Đề xuất thử trước cụm điều hướng nổi với một vùng chọn di chuyển giữa ba nhãn Trang chủ, Kho sách, Nguồn & tệp. Dùng biến hình có chọn lọc cho công cụ phụ. Ở đầu trang, tách logo và cụm nút khỏi nền theo độ sáng từng vùng. Khi cuộn, tăng độ ổn định của nền thanh công cụ mà không dịch vùng chạm. Kiểm trên nền sáng lẫn tối, thanh địa chỉ mobile co giãn và desktop rộng. Đây là phương án thử, chưa được duyệt thẩm mỹ.

Giữ kệ cuộn ngang vô cực, đưa sách về giữa, tương tác nghiêng, nhô, tách sách lân cận và tiêu đề một dòng. Học Khoaverse về hình khối, LaziBook về trải nghiệm đọc. Tính mặt trước theo tỉ lệ ảnh thực rồi dựng gáy, cạnh và mặt cắt tương ứng ở kệ, kho, chi tiết và phòng đọc. Thử bìa ngang, vuông, dài, thiếu ảnh, không cắt chữ hay ép méo. Phân biệt bìa mềm và cứng cả khi đứng yên và lúc mở.

Khi báo cáo cho chủ dự án, dùng tiếng Việt, xưng em gọi anh. Ưu tiên văn bản đơn giản và ảnh thật vì ứng dụng chat từng hiển thị mã minh họa thô. Không gộp nhánh hay triển khai công khai khi chưa được phép.
