# KeyV P5 | Kế hoạch sửa và kiểm thử trực tiếp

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

Giữ thao tác chọn chữ và kích hoạt bàn phím. Kéo ra rồi trả về phải hủy nhấn. Trong phiên xem tạm, quay lại từng bước, tối đa tám mốc kể cả điểm gốc. Giữ điểm gốc khi vượt giới hạn. Kiểm lại nguồn trước khi quay về. Chỉ “Đọc từ đây” chuyển phiên xem tạm thành mốc đọc thật. Chọn chương trực tiếp ngoài phiên xem tạm vẫn là điều hướng thường. Bảng EPUB giữ bộ lọc, nhánh, vị trí và lựa chọn Các phần theo phiên. Trên điện thoại chừa chỗ cho thanh điều khiển khi xem tạm để không che đầu và cuối trang.

[Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52128859016) đạt 114 unit, 27 smoke trên mỗi giao thức và 2 PWA. [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52128858998) đạt 55 + 46 + 48 + 49 = 198 ca trên từng giao thức HTML và HTTP. Hai job tùy chọn history và isolation không chạy. Không suy diễn kết quả này sang Windows hoặc Galaxy A57 thật.

Đã đồng bộ hai selector của navigator4g với nhãn mới. Ca lăn kệ trên HTML từng không đổi sách sau reload. Kiểm thử nay kiểm công tắc, localStorage và chờ nút đọc đầu tiên khả dụng trước khi lăn. Không đổi hành vi kệ và chưa chứng minh nguyên nhân lần trượt. Theo dõi thêm bookDefaults trên HTML vì một lượt phát triển cục bộ mở lại sai khung. Không bật retry. Giữ sách và bằng chứng riêng ngoài Git.

HTML độc lập 6.299.250 byte, SHA-256 6a9d769c9eddfc825bf294ccc0f789392527d6bdbe5d51d146b3a0a4f5d07cf6. Đã giao trong thư viện riêng, chưa tải bản HTML lên Drive.

## 27/12/2026 · P5 sau A1, B1, B2 và triển khai C1, C2

Mã hiện hành d4f0632 trên codex/keyv-p5, sau 76d1b0f, 23b5498 và 893e576. Tiếp tục từ bản này. Các mục bên dưới là nhật ký lịch sử. Chưa đóng toàn bộ P5, chưa gộp hoặc triển khai.

### Hai ca hồi quy và kết quả kỹ thuật

Ở 76d1b0f, [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52090298415) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52090298417) đã qua, gồm 112 unit, 27 smoke và 198 browser trên từng giao thức. bookDefaults xác minh đúng sách, đợi hoạt ảnh hộp mở, đưa từng nút vào vùng chạm và kiểm ngay trạng thái trước khi đổi sách. Vẫn giữ kiểm tra sau tải lại. coverMotion đợi lớp reader-departure rời DOM vì đồng hồ mô phỏng không dừng hoạt ảnh compositor. Vẫn so khớp từng byte của cặp ảnh và đo viền thật sau khi ẩn tấm bìa. Không thêm retry hoặc nới mốc.

### Quyết định cần giữ

- A1 giữ IndexedDB v2. Không ghi lại kho cũ để đổi kiểu trình bày. Đối chiếu byte gốc, thứ tự, ID, dấu trang và vị trí trước khi sửa bất kỳ phần phụ thuộc nào. Chỉ ghi mốc mới khi người đọc thực sự di chuyển.
- B1 và B2 tách nhãn hiển thị khỏi khóa phần và số thứ tự spine. Hồ sơ dùng nhãn trung tính khi nhiều tệp trùng tên tác phẩm. Tìm kiếm EPUB dùng tên phần, không gắn số chương giả. Chỉ nhận § và Chương tương đương nếu cùng số và đầy đủ tên. Không gộp đích khác block hoặc offset. Giữ cây nav và NCX gốc.
- C1 mặc định KeyV. Giao diện → Sách này → Nguyên bản EPUB lưu riêng từng sách. Chỉ nhận kiểu đã giới hạn từ CSSOM tách rời. Không nhúng CSS nguồn, không thực thi mã, không tự tải phông hoặc tài nguyên ngoài. Đây là trình bày reflow có chọn lọc, không cam kết đồng nhất mọi CSS. Với kho cũ, xác minh SHA-256 và đối chiếu kiểu khối, số đoạn chữ nhỏ và nội dung từng đoạn trước khi bổ sung kiểu trong bộ nhớ cho phần đang đọc. Thiếu nguồn hay không khớp thì dùng nội dung cũ. Không thay liên kết hoặc tọa độ văn bản.
- C2 dùng cùng giá trị trình bày trong trang đo, trang đang đọc và mặt giấy khi lật. Không nhân đôi chữ đầu hoặc mang nó sang đoạn tiếp trang. Tùy chỉnh phông và đổi chế độ phải kích hoạt đo lại. Gom nút góc lên một hàng ở EPUB trên màn hình hẹp hoặc thấp, giữ vùng chạm 44 px. Khi kiểm cuộn dọc, thử chuyển từ bảng dài rồi về trang tên sách. Không chèn khoảng trống giả vào vùng chữ.

### Bàn giao kiểm thử

Dùng HTML độc lập và HTTP, kiểm riêng PWA. Trên máy thử Linux đã xem trang đứng, khung hình giữa lượt lật, một và hai cột, thay phông/cỡ/giãn dòng, đổi hướng và tìm rồi quay lại. Kiểm màn hình 360 × 740, 390 × 780, 430 × 691, 800 × 390, 1440 × 900, 2560 × 1600 theo ca. Chỉ đưa mẫu tự tạo vào CI. Không đưa hồ sơ, sách, nội dung riêng hoặc ảnh trang thật lên Git. Không suy ra độ mượt, Galaxy A57 thật hoặc Windows từ kết quả Linux.

Bản d4f0632 đã qua [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52092851762) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52092851774). Đã đối chiếu log 114 unit, smoke 27/27 mỗi giao thức, Full 55 + 46 + 48 + 49 = 198/198 cho cả HTML độc lập và HTTP, PWA 2/2. Máy thử qua 15/15 ca bookDefaults, coverMotion và epubP5 trên mỗi giao thức. Bản HTML thử nghiệm d4f0632 dài 6.297.127 byte, SHA-256 `38615ef7f155314ce5fefa9bdaabac45abf7b2389eba1ec970eb49329913168e`.

## 27/12/2026 · P5 đợt đầu A1/B1/B2 tại f7d2d27, chưa nghiệm thu

Nhãn chương và mục lục được dẫn xuất khi hiển thị. Giữ nguyên cấu trúc IndexedDB, khóa, mốc, nội dung nguồn. Không suy số chương bằng cách trừ hằng số. Giữ đích con khác nhau và nhãn trung tính khi chưa rõ chương. Kiểm tra khung theo kích thước từng loại bìa trong CSS.

GitHub qua 112 ca đơn vị. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52087877678) HTTP 27/27, HTML 26/27. bookDefaults nhận khung sách sau tải lại. Kiểm tên sách và trạng thái sau từng thao tác. [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52087877626) mỗi bên 197/198. bookDefaults qua nhưng coverMotion dừng ở lift trước phép đo viền kép. Cặp ảnh từ results.json của CI đổi sáng toàn dải 768 × 22. Phân lập chuyển cảnh và đồng hồ hoạt ảnh, giữ nguyên tiêu chí kiểm tra. Kiểm tiếp nhãn thiếu tên và phân cấp trước C1. Chưa chuyển sang Liquid Glass. Ghi chú cũ bên dưới theo thời điểm lập kế hoạch.

Ngày 27/12/2026 · Nhánh `codex/keyv-p5` · Bàn giao `5dcb930` · HTML đã thử `788516a`. P5 còn mở. Tài liệu này lập kế hoạch, chưa sửa sản phẩm. A1 đến F2 là phiên làm việc trong P5, giữ nguyên cách đánh phiên bản hiện có.

Đọc cùng [bàn giao](KEYV_P5_NEXT.md), [kiểm kê EPUB](KEYV_P5_EPUB_PRESENTATION.md), [tiêu chí Engine](KEYV_P5_CORE_AUDIT.md), [kiểm thử theo tầng](../testing/KEYV_TEST_GATES.md) và [nghiên cứu giao diện sau P5](KEYV_P5_UI_RESEARCH.md). Nếu đầu nhánh đổi, xác định lại bản chạy và tái hiện trước khi sửa.

## Bằng chứng xuất phát

Lượt thử trước dùng Chromium 143 Linux, HTML độc lập và HTTP cục bộ, có desktop 1440 × 900 và mô phỏng cảm ứng 360 × 740, 390 × 780, 430 × 691. Phạm vi thử khác nhau theo sách. Chưa có kết luận về A57 vật lý, Windows, PWA hoặc độ mượt. Nhập qua giao diện được 9/11 EPUB. Hai ZIP bị từ chối cũng lỗi khi kiểm độc lập. PDF báo chưa hỗ trợ, thuộc P7.

- Tam Thể Yêu Kindle có 41 phần nguồn, 36 liên kết nhúng đã mở đúng số chương và quay lại. Hồ sơ ghi 41/40, bảng mục lục có 44 mục, trang chủ báo chương 5 khi đọc chương 1. Chương 16 có hai nhãn nguồn khác nhau. Bản EFF là mẫu đối chứng độc lập.
- Kiếm Lai có 560 mục NCX, giao diện hiện 1.679 mục. Tìm 102 hoặc 500 ra ba kết quả. Ba lựa chọn 500 cho cùng ảnh trang. NCX mã hóa kép khoảng trắng, XHTML có tiêu đề hợp lệ. Phải so đích thực trước khi gộp.
- Phàm Nhân Tu Tiên có 2.471 phần nguồn. Chương 2400 lặp tiêu đề dù thân bài nguồn chỉ có một. Sau tải lại, trang chủ ghi 2398 nhưng đọc tiếp đúng trang 2 chương 2400. Không dịch neo để bù chênh số.
- Tập 2 Khu Rừng Đen Tối có mục con mở được nhưng hồ sơ lặp tên sách. Dế Mèn Phiêu Lưu Ký có nút che chữ ở 360 px. Để Hiểu Văn Phạm Việt Nam có nhãn mục lục trước nhan đề. Socrates tự biện có nhãn Phần 2 và dòng biên tập đứng riêng. Chuyện Thật Như Đùa! dùng đối chiếu trang ảnh. Xác minh ngắt trang nguồn trước khi kết luận lỗi.
- Trên kệ, bìa 461 × 751 vào khung 187 × 262 bị cắt. Full trước đó dừng ở bookWheel4g.spec.cjs với chênh rộng khung và giấy 6 px so với 4 px trên HTML và HTTP. Chưa kết luận nguyên nhân.

## Từng phiên và điều kiện hoàn tất

Xem trạng thái ở đầu trang. Trình tự mặc định là từ trên xuống. Nếu vướng mẫu hay thiết bị, ghi ca chưa kiểm và tiếp tục phần độc lập. Không đưa thay đổi phụ thuộc vào một bước đang làm sai dữ liệu.

### A1 · Bảo toàn dữ liệu và tạo mốc đối chiếu

Dùng hồ sơ trình duyệt thử riêng. Mở kho đã nhập bằng bản cũ, tạo dấu trang và mốc 0% hợp lệ, sao lưu rồi thử bản mới trên bản sao. Chuẩn bị một kho trống để kiểm nhập mới. Đối chiếu byte nguồn, thứ tự, dấu tiếng Việt, ảnh, chú thích, vị trí đầu/giữa/cuối và ranh giới tệp. Đo thời gian nhập ban đầu. Tái hiện ba lỗi chính ở B1, B2 và lỗi khung ở E1 trước khi sửa các phần liên quan.

Thử nhập hỗn hợp có sách tốt, trùng, lỗi, hủy giữa hàng đợi và mở lại ngoại tuyến. Dùng Tiệm Café Bên Rìa Thế Giới và 1001 Chuyện Kể Về Các Danh Nhân cho ca từ chối an toàn. Không hạ kiểm tra ZIP. Đạt khi không ghi dở, không làm mất sách đã lưu, không đổi tệp gốc, mốc, dấu trang hoặc ID. Chặn mọi sửa phụ thuộc nếu phát hiện mất dữ liệu.

### B1 · Phân biệt chương đọc với vị trí trong EPUB

Theo dõi từ bộ nhập tới hồ sơ, kệ, thanh tiến độ và đầu trang. Dùng vai trò nội dung, thứ tự đọc và đích đã xác minh để chọn nhãn. Giữ khóa và mốc ký tự cũ. Khi chưa đủ căn cứ, dùng tên mục hoặc nhãn phần trung tính. Không suy số chương từ thứ tự tệp hoặc trừ một hằng số.

Mở chương 1 Tam Thể và chương 2400 Phàm Nhân, lật, thoát, tải lại, đọc tiếp. Đạt khi kệ và phòng đọc cùng nhận đúng chương, đúng đoạn cả hai kho, mục trước truyện không bị tính là chương. Kiểm thêm sách không đánh số, nhiều quyển và tập 2 có nhiều cấp. Số mục điều hướng có thể khác số chương nếu nhãn giải thích đúng.

### B2 · Mục lục, liên kết và tiêu đề trùng

Đối chiếu nav, NCX, nhãn XHTML, đích tệp, fragment, block và offset. Chuẩn hóa khoảng trắng và mã hóa cho nhãn hiển thị an toàn. Bảo toàn nguồn, phân cấp và các đích khác nhau dù tên giống nhau. Không đưa HTML giải mã vào DOM. Phân biệt tiêu đề do KeyV tạo với tiêu đề thật, không xóa đoạn gốc.

Thử tìm 102 và 500 trong Kiếm Lai. Mỗi đích trùng chỉ còn một lựa chọn hữu ích, không lộ mã ký tự, trang mở chỉ có một tiêu đề chương. Kiểm chương 2400, chương 16 Tam Thể, mục lục nhiều cấp tập 2 và hai fragment cùng tệp. Chạm lại đủ 36 liên kết Tam Thể, đối chiếu nơi đến và quay lại. Không ép tổng số mục bằng số chương. Chạy Full tích hợp lần đầu sau B2.

### C1 · Giữ phong cách nguồn và đổi chế độ theo sách

Theo dấu từ importBook.ts qua epubStyles.ts, dữ liệu lưu, bộ đo và trang hiển thị. Giữ kiểu có ý nghĩa, không chạy mã hay tải ngoài. Định dạng KeyV luôn mặc định. Nguyên bản EPUB trong Sách này ưu tiên nguồn an toàn, không tự trang trí. Trang giữ phong cách và loại bìa. Không tự nhập lại kho cũ. Khi thiếu dữ liệu, kiểm khả năng đọc bổ sung từ nguồn còn lưu và báo rõ giới hạn.

So cùng đoạn Tam Thể Yêu Kindle với CSS gốc và ảnh LaziBook đúng ấn bản khi có. Kiểm nền xanh #3C8DBC, chữ trắng, chữ U nổi trái 5em ở nguồn. Kiểm riêng EFF, EPUB thô và sách nhiều ảnh. Đạt khi giữ điểm nhấn trong KeyV, chế độ nguyên bản bám nguồn an toàn, đổi qua lại rồi mở lại vẫn đúng sách, mốc, tùy chỉnh, tìm kiếm và liên kết.

### C2 · Dàn trang và vùng đọc

Kiểm trang trắng sau bìa, nhan đề, thông tin, đoạn đầu, đối thoại, thơ, bảng, ảnh, ngắt cảnh, dòng lẻ và tiêu đề cuối trang. Phân biệt khoảng trắng do xuất tệp với ngắt có ý nghĩa. Kiểm Dế Mèn ở 360 px, Văn Phạm và Socrates ở 390 px, tập 2 và sách có minh họa ở 430 px, dàn hai trang trên desktop. Thay phông, cỡ, giãn dòng, hướng và số cột.

Đạt khi không nhân đôi bìa hoặc chữ đầu, không tách dấu, không áp nhãn giả, công cụ không che mất nội dung cần đọc, ẩn/hiện không đổi mốc. Đối chiếu trang đo, trang đứng yên và trang lật. Không dùng khoảng trống cố định để bù lớp công cụ nổi.

### D1 · Cử chỉ, quay lại và chế độ đọc

Thử chạm, vuốt trên liên kết, kéo rồi trả về, chọn chữ, bàn phím, Esc. Nhảy nhiều lần từ mục lục nhúng, bảng KeyV, chú thích và tìm kiếm. Thử nhãn Về chỗ cũ hoặc Về mục lục tùy nguồn và Đọc từ đây. Đạt khi khôi phục đúng câu, vị trí cuộn, nhánh mở và bộ lọc. Xem tạm không ghi tiến độ thật.

Kiểm cả hai đường đổi chế độ. Cuộn dọc phẳng, khóa khung, tắt lật và có đường về bìa. Quay lại phân trang mặc định khung sách, khôi phục hiệu ứng đã chọn. Cho phép phẳng kèm lật. Mở lại hoặc đổi cột không tự đặt lại lựa chọn hợp lệ. Chạy Full sau D1.

### E1 · Hình học bìa và khung

Đo lại ca 6/4 px khi tắt chuyển động với cả hai loại bìa, trước và sau hai nấc lăn. Ghi kích thước khung, giấy, vùng chữ và CSS thực. Chỉ sửa kỳ vọng nếu chứng minh hợp đồng hình học đã thay đổi, vẫn kiểm bất biến vùng chữ.

Đối chiếu bìa dọc, ngang, vuông, rất dài, thiếu ảnh và ảnh đánh dấu bốn cạnh. Kiểm trên kệ ở giữa và rìa, kho, chi tiết, lúc mở và phòng đọc. Đạt khi ảnh đủ cạnh, không méo, không lệch tâm hay vùng chạm. Bìa cứng và mềm khác rõ ở gáy, bản lề, mặt cắt, độ dày và cách mở. Không đổi khổ chữ hoặc neo theo tỉ lệ bìa.

### E2 · Chuyển động lật giấy

Quay và trực tiếp xem lại video kéo chậm, vuốt nhanh, đảo hướng, hủy giữa chừng, chuyển chương hai chiều tại mép và góc trên/dưới. Thử một và hai trang, cả trang mở chương lẫn thân bài. So vị trí chữ, tên chương và số trang ở đầu, giữa, cuối chuyển động. Xem lại hiệu ứng từ kệ và Đọc thử.

Đạt khi hai chiều nhất quán, đầu trang đi cùng giấy, mặt sau không lặp trang đích, số không nhảy và hủy không đổi mốc. Đo thời gian phản hồi và khung hình trên cùng môi trường trước khi kết luận độ mượt. Kiểm giảm chuyển động riêng. Chạy Full sau E2.

### F1 · Hiệu năng và các bộ nhập khác

Đo ít nhất ba lượt cùng điều kiện trên Kiếm Lai và Phàm Nhân. Báo trung vị, khoảng dao động, thời gian nhập, mở, lọc, nhảy xa, hủy và phản hồi giao diện. Các số 6,87 giây và 28,03 giây chỉ là quan sát đơn lẻ. Kiểm nhập nhiều, tệp lỗi, dung lượng thiếu, sao lưu và phục hồi. Xác nhận thông báo phản ánh tiến độ thật.

Thử riêng KVB/JSONL, TXT, MD, HTML, DOCX, MOBI/PRC/AZW/AZW3 trong phạm vi hỗ trợ. Ưu tiên mẫu thật có quyền dùng, tách mẫu tự tạo, ghi rõ biến thể chưa có. Không nhận đạt định dạng chỉ qua một tệp. CBZ và PDF theo đường riêng P6 và P7.

### F2 · Nghiệm thu tích hợp

Chạy lại 11 EPUB và ca PDF báo chưa hỗ trợ, cả kho cũ lẫn nhập mới. Lặp các ca B1, B2, C1 và D1 trên bản cuối. Kiểm HTML, HTTP, PWA ngoại tuyến riêng. Đọc từng shard Full đúng SHA, phân loại mọi lỗi, kiểm lại ảnh và video. Không dùng kết quả xanh của SHA trước. Giao HTML độc lập có phiên bản qua thư mục Drive thử nghiệm. Tách kết quả Chromium Linux, Windows và Galaxy A57 thật. Chưa có thiết bị thì để mở phần nghiệm thu đó.

## Cách làm trong từng phiên

Người thực hiện trực tiếp nhập và đọc qua giao diện, xem ảnh trước/sau cùng ấn bản, đoạn, cỡ chữ, ánh sáng và kích thước. Phiên liên quan bố cục phải xem cả desktop và mobile, ẩn và hiện công cụ. Dùng 430 × 691 và 1440 × 900 làm cặp chính, thêm 360 × 740, 390 × 780 và 2560 × 1600 cho hồi quy tích hợp. Tự động hóa thao tác lặp để dành thời gian xem kết quả. Không kết luận cảm giác chuyển động bằng ảnh tĩnh.

Sau sửa mã chạy unit, build và ca liên quan trên HTML/HTTP. Quick theo push và Full theo mốc trên hoặc sớm hơn nếu cần. Không retry để che lỗi hay nới kiểm tra mốc. Tiếp tục việc độc lập khi chờ. Nếu lỗi hồi quy do phiên hiện tại, sửa hoặc tách hoàn tác thay đổi gây lỗi rồi chạy lại. Không đụng kho cá nhân.

Chỉ dùng mẫu tự tạo hoặc công khai hợp lệ trong CI. Giữ EPUB, đường dẫn riêng, ảnh trang, video và tiến độ cá nhân ngoài Git và artifact CI. Ghi kết quả đã lược bỏ nội dung riêng vào hồ sơ bàn giao. Sau từng mốc cập nhật START_HERE và quyết định mới trong KEYV_PROJECT_MEMORY. Không tự chuyển P6, merge hoặc deploy. Liquid Glass tổng thể dành cho nhánh riêng sau P5.

| Phiên và SHA | Tệp/ấn bản, môi trường | Thao tác và lỗi trước sửa | Kết quả sau sửa và bằng chứng đã xem | Hồi quy, phần chưa kiểm, bước kế |
|---|---|---|---|---|
| Chuẩn bị · 788516a | Chromium Linux, 11 EPUB và 1 PDF | Xem bằng chứng xuất phát | Chưa sửa | Bắt đầu A1 |
| A1, B1, B2 · d4f0632 | Kho thử cũ và mới, Chromium Linux | Kiểm nguồn, mốc, nhãn, tiêu đề và các đích cùng tệp | Đã nghiệm thu trong phạm vi kiểm thử. Giữ bằng chứng riêng ngoài Git. | Quick và Full qua |
| C1, C2 · d4f0632 | EPUB trên HTML và HTTP | Đổi kiểu theo sách, đo và lật trang, tìm và quay lại, xoay màn hình, xem bảng, thơ, chỉ số và ảnh | Đã triển khai, kiểm trực quan các ca mẫu. Chỉ hỗ trợ tập kiểu an toàn. | Tiếp D1. Chưa kết luận trên thiết bị thật |
