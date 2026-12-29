# KeyV · ghi nhớ hiện hành · 20/12/2026

## 30/12/2026 · P5 F2, tương thích tệp và nghiệm thu tích hợp

Mốc sản phẩm `2bf450e` trên `codex/keyv-p5`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52578315551) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52578315427) thành công trên Chromium Linux. Đã đọc log đúng SHA, 114 ca đơn vị, 27 ca nhanh mỗi chế độ, 212 ca Full trên HTML và 212 trên HTTP (61 + 46 + 53 + 52), 2 ca PWA. Hoàn tất F2 trong phạm vi này. P5 vẫn mở cho Windows và Android thật, chưa hợp nhất main hoặc triển khai. Các chỉ dẫn bắt đầu F2 dưới đây là lịch sử.

### Các quyết định F2

- EPUB chỉ chấp nhận điểm neo trùng khi có đủ dấu hiệu để phân giải. Giữ từ chối trường hợp mơ hồ. Chỉ dựng bản đồ SVG thuộc tập con được hỗ trợ bằng tài nguyên cục bộ. PNG dư một byte phải có đầy đủ khối và CRC đúng. Không bỏ kiểm tra ZIP, CRC hoặc kích thước để mở gói hỏng.
- DOCX phức tạp đủ điều kiện có lựa chọn “Nhập bản đọc đơn giản” tại kết quả từng tệp trong Nguồn & Tệp. Chỉ chuyển khi người dùng chọn. Giữ nguyên bản gốc và cờ wordReflow trong sao lưu. Giới hạn XML chính 24 MiB riêng cho nhánh Word này, không nâng hạn mức EPUB. Không thực thi trường Word. Giữ từ chối trường ngoài phạm vi. Dòng bảng chuyển thành văn bản, ảnh nổi chuyển vào luồng, hình vector Word chưa hỗ trợ có nhãn thay thế. Phần kỹ thuật tách theo tiêu đề và số khối không đồng nghĩa chương của tác giả.
- Đã bổ sung ba ca formatsF2, kiểm tra lựa chọn khi nhập lô, trường Word, hộp chữ, bản đồ, điểm neo, tài nguyên ngoài và PNG. Giữ các kiểm tra cũ.

### Nghiệm thu và giới hạn

Đã thử kho F1 lên F2 và nhập mới. Tổng cộng 28/30 tệp EPUB khác nhau theo SHA-256 được nhận, gồm bốn ca từng bị từ chối ở E1. Hai gói ZIP hỏng vẫn bị loại. Kiểm tra nguồn đã lưu và số phần. PDF báo chưa hỗ trợ. Hai DOCX thực chuyển theo lựa chọn, đối chiếu văn bản chính sau chuẩn hóa, thử bật chú thích, sao lưu nguyên nguồn và phục hồi vào kho trống.

Đã xem ảnh tại 360, 390, 430, 1440 và 2560 px, video lật trang, thử 36 liên kết chương và đường về mục lục, lọc chương ở sách dài, đổi chế độ trình bày và đọc tiếp sau tải lại. Không đưa dữ liệu riêng vào Git. HTML độc lập, báo cáo ảnh và video giao riêng qua thư viện ChatGPT.

Tiếp theo cần kiểm Windows và Android thật, thu mẫu PRC/AZW nguyên bản khi có, kiểm hiệu năng sách dài và rà thêm hình Word không được hỗ trợ. Không lấy mẫu đổi đuôi làm bằng chứng hỗ trợ định dạng. Giữ PDF ở P7 và CBZ ở P6. Thiết kế Liquid Glass tách sau P5.

## 28/12/2026 · P5 F1, nhập sách dài và phòng đọc cảm ứng

Mốc sản phẩm `fe54657` trên `codex/keyv-p5`, sau `389dcbc`, `43e849d` và `d43ea76`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52265679742) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52265679637) trên Chromium Linux. Cả hai lượt đã thành công. Đã đọc log đúng SHA, 114 ca đơn vị, 27 ca nhanh mỗi chế độ, 209 ca Full trên HTML và 209 trên HTTP (58 + 48 + 51 + 52), 2 ca PWA. Bắt đầu F2 từ mã này. Chưa đóng P5, chưa hợp nhất main, chưa triển khai. Chỉ dẫn bắt đầu F1 ở dưới là lịch sử. Chưa kiểm Windows hoặc Android thật.

### Những quyết định cần giữ

- Khi nhập, báo tên tệp, thứ tự và giai đoạn. Hai lượt quét spine có bộ đếm phần riêng. Không suy tiến độ tổng từ số tệp. Nhường luồng chính trong cả phần XHTML dài có nhiều liên kết. Luồng giải nén dùng lát đầu vào giới hạn, giữ kiểm tra kích thước và CRC. Kiểm tra hủy ở các điểm chờ, không hứa dừng ngay mọi bộ phân tích.
- Ghi nguồn, bản ghi sách, chương và chỉ mục trong một giao dịch IndexedDB cho mỗi sách. Không rời giao dịch khi ghi theo lát. Hủy bỏ sách dở và phần còn lại, giữ sách đã ghi. Hết dung lượng báo riêng. Bài importF1 tiêm lỗi và hủy giữa quá trình ghi, kiểm dữ liệu còn lại và thử nhập lại. Chưa thử làm đầy ổ đĩa vật lý.
- Trên điện thoại, giữ nút đánh dấu cùng hàng mục lục cho mọi sách chữ. Không đổi chỗ cụm dưới giữa bìa và thân bài. Giữ vùng dành cho tiêu đề và số trang khi công cụ ẩn. Hai lỗi vị trí ở gestureModes và scrollFrontMatter được sửa trong CSS, giữ nguyên kiểm tra.
- KF8 nhiều phần dùng đầu đề ở khối đầu nếu nhãn tạm hoặc lặp tên sách. Giữ khối và mốc gốc, không tự viết lại kho cũ. Không coi mọi phần là chương truyện. Bộ nhập DOCX báo đúng định dạng khi trình ZIP/XML dùng chung từ chối tệp.
- Đã thấy tùy chọn biến mất sau tải lại file: trong sequoiaV6 và bookDefaults dù đã đọc lại trước khi tải. Chưa xác định nguyên nhân gốc của trình duyệt. fileReloadPreferences chỉ chụp tối đa 256 lựa chọn hợp lệ trong sessionStorage lúc pagehide, chỉ bù khóa vắng lúc reload, không ghi đè lựa chọn đang có. HTTP giữ nguyên. Không lưu nội dung hoặc vị trí đọc theo đường này. Giữ kiểm tra cố tình làm mất khóa và kiểm tra thiết lập mới không bị ghi đè.

### Phạm vi kiểm tra và việc còn mở

Đã kiểm HTML cục bộ, HTTP, các thao tác chạm trên màn hình mô phỏng và phòng đọc máy tính. Đo ba lượt độc lập cho mỗi EPUB dài, thử đọc tiếp sau tải lại, hủy, lô trộn tệp lỗi và phục hồi bản sao kèm nguồn trong kho trống. Xem báo cáo riêng của chủ dự án về ảnh và số đo. Không đưa mẫu riêng hoặc bằng chứng có nội dung sách vào Git. Các sách dài vẫn có độ trễ. Đo lại trên máy thật trước khi so sánh hiệu năng.

Đã mở MOBI và AZW3 thực. Chỉ kiểm PRC và AZW bằng bản sao MOBI đổi đuôi, chưa có mẫu nguyên bản. TXT, MD, HTML, KVB, JSONL và DOCX cơ bản dùng mẫu tự tạo, DOCX thực có pict hoặc XML vượt giới hạn vẫn bị từ chối. Không nới giới hạn để nhận tệp. Còn các ca EPUB ở E1, cần tách lỗi nguồn và thiếu hỗ trợ.

Tiếp F2 theo review/cloud/KEYV_P5_REPAIR_PLAN.md. Đối chiếu kho cũ và nhập mới, chạy lại các luồng B1, B2, C1, D1 và kiểm video trên bản cuối. Không lấy kết quả F1 thay nghiệm thu tích hợp, không chuyển Liquid Glass, P6 hay P7 trong P5.

## 28/12/2026 · P5 E2, chuyển động lật giấy

Mốc sản phẩm `ddaec4d` trên `codex/keyv-p5`, sau `611a1fe`. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52253947306) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52253947066) đã qua trên Chromium Linux. Có 114 kiểm thử đơn vị, 27 ca nhanh mỗi chế độ, 204 ca đầy đủ mỗi chế độ HTML và HTTP cùng 2 ca PWA. Đã xem lại video lật EPUB thực trên một và hai trang, cả bản HTML lẫn HTTP. Điện thoại là mô phỏng. Chưa kiểm Android thật hoặc Windows. Tiếp theo là F1 rồi F2, chưa đóng P5, chưa hợp nhất hoặc triển khai. Các chỉ dẫn bắt đầu E2 bên dưới là lịch sử.

### Quyết định và giới hạn của E2

- Giữ cùng mặt giấy khi kéo ngược. Một lần kéo ngược có chủ ý hủy quyền ghi mốc của cử chỉ đó. Khi tay trở về gần điểm bắt đầu, trang nội dung tự khép dù chưa thả. Không cho cùng con trỏ kích hoạt trang đối diện. Giữ hủy tức thời khi đổi kích thước, chọn chữ, ngắt tương tác hoặc có nhiều ngón tay.
- Giảm độ hằn mực ở mặt sau khi xem một trang. Ở hai trang, mặt sau mang số và chữ của đúng lá kế tiếp. Trình duyệt khởi động nhóm hiệu ứng cùng khung hình thay vì gán thời gian bắt đầu từ trước khi dựng xong. Giữ thời lượng danh định 420 ms. Không kết luận nhanh hơn.
- Đo cục bộ E1 và E2 trên cùng Chromium Linux, HTML 430 × 691, cùng EPUB và cùng đoạn văn, không quay video trong lượt đo. Chạy lần lượt E1, E2, E2, E1, mỗi lần 8 phím qua lại. Trung vị từ keydown đến lần requestAnimationFrame đầu thấy lớp giấy là 14,55 và 14,9 ms. Trung vị số lần thấy lớp giấy là 26 và 26,5. Đến khi lớp biến mất là 445,25 và 479 ms. Đây là lấy mẫu trên luồng chính, không phải tốc độ hiển thị thực tế của màn hình. F1 cần theo dõi chi phí khởi động và khung hình chậm.
- Đã kiểm lật qua chương, ảnh minh họa, tiêu đề, số trang, đảo hướng trên trang tên sách và thân bài, vuốt nhanh, kéo chậm từ góc trên/dưới, mở từ kệ và Đọc thử. Giảm chuyển động bỏ qua lớp lật. Bài paperReturnE2 kiểm số ở hai mặt và vị trí sau hủy. Giữ bài pageControls4e cũ bao gồm kéo ngược sát điểm xuất phát, pinch, Escape và Back.
- Có một lần trượt bookDefaults trên HTML ở `611a1fe`. Chưa xác định nguyên nhân. Bài kiểm tra giờ xác nhận chế độ được lưu trước và sau reload, chờ kệ sẵn sàng và xác minh đúng tên sách. Đã qua cả hai chế độ và thử tách tùy chọn trên hai EPUB thực. Không sửa cơ chế lưu. Giữ các vấn đề EPUB đã ghi ở E1 trong danh sách việc mở.

## 28/12/2026 · P5 E1, bìa và khung

Mốc sản phẩm trên `codex/keyv-p5` là `7473caa` sau `31581ad` và `3d04121`. Tiếp theo là E2. Chưa đóng P5, chưa hợp nhất vào main hoặc triển khai. Những chỉ dẫn bắt đầu E1 bên dưới là lịch sử.

[Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52218888886) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52218888860) trên Chromium Linux. Đã qua 114 kiểm thử đơn vị, 27 ca nhanh mỗi chế độ, 202 ca đầy đủ mỗi chế độ HTML và HTTP, 2 ca PWA. Đã xem trực tiếp cả bản HTML và HTTP với EPUB thực, chụp màn hình và xem lại khung hình từ video. Mobile là mô phỏng. Chưa xác nhận Android thật, Windows hoặc duyệt thẩm mỹ cuối cùng.

### Giữ các quyết định này khi làm E2

- `coverAspect` là dữ liệu tùy chọn. Sách cũ không cần nhập lại. Khung vật lý trên kệ giới hạn tỷ lệ rộng/cao 0,44 đến 1,35. Ảnh đặt vừa khung, giữ cả bốn cạnh. Bìa rất hẹp hoặc ngang có thể có dải nền. Hình chiếu và vùng chạm phải dùng chung kích thước.
- Đo kích thước CSS có phần lẻ của mặt in trước biến đổi. Không lấy kích thước làm tròn của offsetWidth hoặc lấy cả khung giấy làm chuẩn cho ảnh trong chế độ cuộn. Bản in ở trạng thái đóng và đang mở dùng chung định nghĩa SVG. Kiểm tra R3 so tỷ lệ mặt in thật và vẫn giữ bất biến khung qua các pha đọc.
- Ở 1706 × 936 khi tắt chuyển động, khung giấy 1390,14 × 879,83 px. Bìa cứng rộng hơn tổng cộng 6 px, cao hơn 4 px, viền 2 px. Bìa mềm rộng hơn 2 px, cao bằng giấy, viền 1 px. Vùng chữ 1390,14 × 778,33 px tại (157,92, 95,89) giữ nguyên sau hai nấc lăn. Không bù chênh lệch ván bìa vào vị trí chữ.
- Với hai trang, góc bo 1 px kết hợp overflow hidden có thể khiến Chromium trả về lớp ngoài thay vì giấy ở lề. Giữ lớp trong vuông khi đọc, giữ góc bo vỏ ngoài. Bài thử 12 điểm ở 1440 × 900 bắt được lỗi cũ. Thử kéo rồi hủy, tiến qua chương và lùi từ cách mép 15 px trên HTML và HTTP.
- Đồng hồ giả của Playwright không dừng Web Animations. Bài 4G.1 giữ hiệu ứng thực tại 140 ms trước khi kiểm tra mặt chữ, sau đó phát tiếp đến cuối. Không tăng dung sai hoặc bỏ kiểm tra chiều lật.
- E2 còn cần kiểm tra toàn bộ ma trận mép, góc, chương và chế độ giảm chuyển động, so chữ, đầu trang, số trang, hiệu ứng từ kệ và Đọc thử theo kế hoạch. Đo thời gian khung hình riêng. Video đã xem mới là kiểm tra ban đầu.
- Ghi nợ Engine Core bằng mẫu tự tạo cho ZIP lỗi, ID trùng, bản đồ SVG, PNG có dữ liệu thừa sau IEND. Kiểm tra thêm NCX có nhãn lệch so với heading tại neo và tiêu đề OPF chung chung. Không nới bộ kiểm tra tệp, không ghi đè nguồn hoặc đưa sách cá nhân vào kho mã.

## 27/12/2026 · D1 đã qua kiểm thử trên Chromium Linux

Mốc đã kiểm 1548081 trên codex/keyv-p5. Mã sản phẩm d44410b sau 93a51e0. 1548081 chỉ bổ sung kiểm thử kệ sách. Tiếp theo là E1 về hình học bìa và khung. Chưa đóng P5, chưa merge, chưa deploy. Các ghi chú bên dưới về việc bắt đầu D1 là lịch sử.

Giữ thao tác chọn chữ và kích hoạt bàn phím. Kéo ra rồi trả về phải hủy nhấn. Trong phiên xem tạm, quay lại từng bước, tối đa tám mốc kể cả điểm gốc. Giữ điểm gốc khi vượt giới hạn. Kiểm lại nguồn trước khi quay về. Chỉ “Đọc từ đây” chuyển phiên xem tạm thành mốc đọc thật. Chọn chương trực tiếp ngoài phiên xem tạm vẫn là điều hướng thường. Bảng EPUB giữ bộ lọc, nhánh, vị trí và lựa chọn Các phần theo phiên. Trên điện thoại chừa chỗ cho thanh điều khiển khi xem tạm để không che đầu và cuối trang.

Xem [kết quả D1](review/cloud/KEYV_P5_REPAIR_PLAN.md) trước khi tiếp tục.

## 27/12/2026 · Nghiệm thu A1, B1, B2 và triển khai C1, C2

Đọc [kết quả và quyết định kỹ thuật](review/cloud/KEYV_P5_REPAIR_PLAN.md) ở đầu kế hoạch. Mã hiện hành d4f0632. Giữ khóa nguồn và mốc ký tự, nhãn và kiểu trình bày là lớp hiển thị. KeyV mặc định, Nguyên bản EPUB riêng từng sách. Nghiệm thu kỹ thuật trong phạm vi Chromium Linux và mô phỏng. D1 là bước kế tiếp. Chưa duyệt toàn bộ P5, chưa merge hoặc deploy. Các mục dưới là lịch sử.

Bản d4f0632 đã qua [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52092851762) và [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52092851774). Đã đối chiếu log 114 unit, smoke 27/27 mỗi giao thức, Full 55 + 46 + 48 + 49 = 198/198 cho cả HTML độc lập và HTTP, PWA 2/2. Máy thử qua 15/15 ca bookDefaults, coverMotion và epubP5 trên mỗi giao thức. Bản HTML thử nghiệm d4f0632 dài 6.297.127 byte, SHA-256 `38615ef7f155314ce5fefa9bdaabac45abf7b2389eba1ec970eb49329913168e`.

## 27/12/2026 · P5 đợt đầu A1/B1/B2 tại f7d2d27, chưa nghiệm thu

Nhãn chương và mục lục được dẫn xuất khi hiển thị. Giữ nguyên cấu trúc IndexedDB, khóa, mốc, nội dung nguồn. Không suy số chương bằng cách trừ hằng số. Giữ đích con khác nhau và nhãn trung tính khi chưa rõ chương. Kiểm tra khung theo kích thước từng loại bìa trong CSS.

GitHub qua 112 ca đơn vị. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/52087877678) HTTP 27/27, HTML 26/27. bookDefaults nhận khung sách sau tải lại. Kiểm tên sách và trạng thái sau từng thao tác. [Full](https://github.com/gitvcloudd/KeyV/actions/runs/52087877626) mỗi bên 197/198. bookDefaults qua nhưng coverMotion dừng ở lift trước phép đo viền kép. Cặp ảnh từ results.json của CI đổi sáng toàn dải 768 × 22. Phân lập chuyển cảnh và đồng hồ hoạt ảnh, giữ nguyên tiêu chí kiểm tra. Kiểm tiếp nhãn thiếu tên và phân cấp trước C1. Chưa chuyển sang Liquid Glass. Ghi chú cũ bên dưới theo thời điểm lập kế hoạch.

## 27/12/2026 · Kế hoạch sửa P5 sau kiểm thử sách thật

Đọc [kế hoạch 10 phiên và điều kiện nghiệm thu](review/cloud/KEYV_P5_REPAIR_PLAN.md) trước khi sửa. Bắt đầu A1 trên kho thử, kiểm riêng nhãn chương, mốc ký tự và đích mục lục. Mỗi phiên có kiểm tra trực tiếp trước/sau trên sách thật. Chưa triển khai đợt sửa, chưa nghiệm thu P5. Các mã A1 đến F2 là nhóm công việc, giữ nguyên phiên bản sản phẩm.

## 25/12/2026 · Đọc trước khi tiếp tục

[Bàn giao P5 và UI](review/cloud/KEYV_P5_NEXT.md) tổng hợp quyết định, lý do, bằng chứng còn thiếu và ca đầu tiên cần tái hiện. P5 chưa nghiệm thu. Ưu tiên Engine và phòng đọc. Sau P5, thiết kế lại UI theo hướng Liquid Glass trên nhánh riêng. Sequoia là tài liệu lịch sử. Các mốc cũ bên dưới chỉ có giá trị theo từng phiên bản.

## 25/12/2026 · P5 chưa nghiệm thu trực quan

[Xem tổng hợp Engine Core và tiêu chí nghiệm thu](review/cloud/KEYV_P5_CORE_AUDIT.md). Mã 788516a qua Quick, Full còn lệch kích thước khung trên HTML và HTTP. Đã xem ảnh mẫu và kiểm tra cấu trúc bản Yêu Kindle riêng. Chưa vận hành trực quan bản này trong trình duyệt ở lượt rà soát. Ưu tiên bảo toàn dữ liệu, nhận diện cấu trúc, dàn trang và thao tác, sau đó đánh giá lại trên cùng ấn bản bằng ảnh và video. Tách thiết kế lại UI chung khỏi P5.

## 23/12/2026 · Đã qua hồi quy tích hợp P5 trên Chromium Linux

Mã ứng dụng 13fd6a9, kiểm thử bổ sung b8f6027, shell b762ba44df688c5f59443620 (282 tài nguyên). [Full 51126944222](https://github.com/gitvcloudd/KeyV/actions/runs/51126944222) đạt 194/194 HTML và 194/194 HTTP, PWA 2/2, unit 99/99. [Quick 51129506495](https://github.com/gitvcloudd/KeyV/actions/runs/51129506495) cùng shell đạt 19/19 mỗi transport, PWA 2/2, unit 99/99, 6/6 mẫu công khai. Không có lỗi, ca thử lại hay ca bỏ qua trong báo cáo Playwright. Ca mới đọc lại ba dạng văn bản chạy trong Quick sau Full. Bản giao người dùng KeyV_P5_13fd6a9.html có SHA-256 ea3ffa522770c8757e19b74032ef6fbbb50647855ba1f42811af21bf335bcf8b. [Chi tiết và giới hạn nghiệm thu](review/cloud/KEYV_P5_INTEGRATION.md). Trạng thái đang chạy phía dưới là lịch sử. Không merge, deploy hoặc tự mở P6.


## 23/12/2026 · P5, mở rộng nghiệm thu nội dung

Mã ứng dụng 13fd6a9, [Quick 51126944149](https://github.com/gitvcloudd/KeyV/actions/runs/51126944149) qua 99 unit, build, HTML 17/17, HTTP 17/17, PWA 2/2, corpus công khai 6/6. Ca Aa trước đây mất click đã qua cả hai. [Full 51126944222](https://github.com/gitvcloudd/KeyV/actions/runs/51126944222) trên cùng mã đã qua bốn shard HTML, đang kiểm tra HTTP tại thời điểm ghi. Bản bổ sung chỉ thay kiểm thử và tài liệu, Quick tăng lên 19 ca/transport với Aa hủy/kéo/bàn phím và đọc lại KVB/MD/TXT UTF-16.

[Corpus riêng](review/testing/KEYV_PRIVATE_EPUB_CORPUS.md) bổ sung đối chiếu đầu và cuối từng phần, xử lý thẻ br. Tạo lại oracle trước khi chạy. Sáu EPUB qua prepareBook với XML ElementTree ở môi trường cục bộ, 3175 phần và 6312 mốc văn bản. Một EPUB có SVG nhiều lớp bị từ chối trước ghi, thuộc giới hạn ảnh đã ghi nhận. Chưa chạy giao diện trên ebook cá nhân. Không đưa nguồn vào Git. Chưa merge/deploy.


## 23/12/2026 · P5, thao tác Aa sau khi lật trang

Full 51090479083 trên 47df50b đạt cả bốn shard. Quick 51092850627 trên c038d87 đạt truyện 2.471 phần ở HTML và HTTP, HTTP 17/17, corpus công khai 6/6. HTML 16/17, lỗi lặp lại ở Aa sau lật trang. Hai lượt Quick ghi đúng vị trí, đủ pointerdown/touchstart/pointerup/touchend nhưng thiếu click. Nút Aa trên thanh nổi xử lý trực tiếp một chạm ngắn đứng yên kết thúc trong nút và ngăn click tương thích bằng touchend có thể hủy. Giữ click chuột, bàn phím và công nghệ hỗ trợ. Ca mới kiểm hủy, kéo ra ngoài, mở một lần và trả tiêu điểm. Không sửa ngưỡng kiểm tra cũ. Unit 99/99, build đạt. Kiểm tra Quick và Full trên commit chứa thay đổi này trước khi chốt. Giữ nguồn riêng ngoài Git, chưa merge hoặc triển khai.


## 22/12/2026 · Hỗ trợ truyện EPUB dài (điều tra từ corpus riêng)

Sau commit `47df50b`, hai EPUB thật dung lượng 6,84 và 14,02 MB lấy từ kho riêng khớp SHA-256 Drive; có 560 và 2.471 mục spine, 566 + 2.481 tài nguyên ZIP, 19,92 và 40,72 MB giải nén. Oracle ZIP/XML độc lập kiểm toàn bộ, hash từng tài nguyên khớp lớp archive của KeyV. Phát hiện giới hạn 512 mục spine bác bỏ cả hai bản sách dù không vượt giới hạn tệp. Không chỉ nới giới hạn: EPUB projection làm hai lượt, giữ LRU tối đa 12 DOM / 16 MiB XML gốc, giới hạn 12.288 lần đọc và 384 MiB XML xử lý lại; thu thập đích link theo đường dẫn và số lượng, dựng lại map link cho mỗi DOM đang chiếu. Giới hạn spine tăng tới 4.096 (vẫn bị chặn bởi tổng số mục ZIP 4.096, 32 MiB đầu vào, 128 MiB giải nén, 8 MiB XML từng mục, giới hạn ảnh và TOC). Link nội bộ được xét tối đa 16.384 để đủ cho mẫu hơn 4.096 liên kết. Không bỏ kiểm tra CRC, định dạng, ID trùng, source hash, nguồn nguyên bản hoặc gốc mốc chữ.

Thêm ca tổng hợp 2.471 mục spine, hơn 4.900 liên kết, TOC từng phần, đi/đến xa và chú thích xuyên chương; lưu mọi chương, mở lại và theo đích sau reload. Giữ tất cả smoke cũ, Quick 17 ca/transport. Unit 99/99 và build cục bộ đạt; ca browser mới và corpus thực chưa chạy trên Chromium. Corpus thật hiện 7 EPUB, 3.293 mục ZIP và 3.228 mục spine được oracle xác minh ở lớp archive/XML độc lập, không phải 7/7 nghiệm thu trình đọc. Không đưa sách thật, ID Drive, manifest hoặc nội dung sách vào Git. Chưa đóng P5, merge/deploy hoặc chuyển P6.


## 22/12/2026 · Hồi quy P5 và corpus EPUB riêng tư

Baseline `0f717c3`: [Full 50906754407](https://github.com/gitvcloudd/KeyV/actions/runs/50906754407) 389/392 (HTML 194/196, HTTP 195/196), [Quick 50906754441](https://github.com/gitvcloudd/KeyV/actions/runs/50906754441) đạt unit/build, 14+14, PWA 2 và corpus công khai 6. Drive evidence lưu cả bốn shard; shard 1/3 chỉ có chẩn đoán một phần vì giới hạn dung lượng. Đã tải và kiểm SHA-256 các phần shard 1/3 để xem ảnh lỗi. Khổ giấy 390×670: điểm đo gáy bị nút thoát che, điểm đáy cũ vượt ảnh. Sửa đúng mục tiêu đo trên giấy/giới hạn viewport, giữ nguyên ngưỡng tương phản. Ca cảm ứng mở Aa ở HTML chưa xác định nguyên nhân: ảnh lỗi cho thấy nút đã hiện nhưng dialog không mở; thêm nhật ký sự kiện chạm, không retry, không sửa đoán. Hai ca được thêm vào Quick, giữ 14 ca cũ.

Corpus riêng: chủ dự án cấp quyền đọc kho Drive. Tải 5 EPUB nguyên bản (4 EPUB2, 1 EPUB3), tất cả khớp SHA-256 Drive. Trước sửa 4/5 qua lớp ZIP; một tệp có cờ 0x0816 trên bản ghi stored/deflate bị từ chối dù CRC hợp lệ. Chỉ chấp nhận bit 4 như hint khi phương thức được hỗ trợ và mọi kiểm tra header/size/CRC vẫn đúng. Hai EPUB2 có `&nbsp;` sau khi bỏ DTD; chuyển riêng ký tự XHTML đã biết sang tham chiếu số, không đọc DTD, không cho entity tùy chỉnh. Fixture hồi quy nhỏ không chứa nội dung sách thật. Sau sửa, 5/5 EPUB, 246 mục ZIP khớp SHA-256 với oracle Python độc lập; 197 mục spine được oracle đọc XML. Unit 99/99 và build local đạt. Mười ca browser corpus riêng được kiểm kê, CHƯA thực chạy vì môi trường không có binary Chromium. Không đưa ebook, ID Drive, đường dẫn tải, marker nội dung, ảnh đọc ebook hoặc oracle lên GitHub. Quick/Full tại SHA mới chưa hoàn thành; chưa đóng P5, merge/deploy hoặc chuyển P6.

Xem [hướng dẫn corpus EPUB riêng](review/testing/KEYV_PRIVATE_EPUB_CORPUS.md).


## 22/12/2026 · Kết quả hồi quy P5 trên codex/keyv-p5

Mã sản phẩm `4eccbee`, kiểm thử `a1fda34`, công cụ đối chiếu và chẩn đoán `35a4fe1`. [Báo cáo từng ca và bằng chứng Drive](review/testing/P5_REGRESSION_20261222.md). [Full](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581) đạt 312/384, gồm 156/192 HTML và 156/192 HTTP, còn 63 lượt lỗi có trong lịch sử và 9 ngoài danh sách. So với 2b2a5aa có 49 lượt đạt lại và 12 lượt mới lỗi. Không bỏ ca, không thay baseline.

[Kiểm tra riêng](https://github.com/gitvcloudd/KeyV/actions/runs/50878864977) đạt 24/24 với một worker, bao gồm 16 lượt lỗi ở Full. 56 lượt thuộc 28 kịch bản lịch sử chưa được kiểm tra riêng. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/50878864957) đạt 97 đơn vị, build, 14 HTML, 14 HTTP, 2 PWA. Chưa đạt nghiệm thu toàn bộ. Ưu tiên kệ di động, vùng an toàn, vị trí số trang, khổ giấy và công cụ đọc. Chưa merge, triển khai hoặc chuyển P6. Các mốc bên dưới lưu để tra cứu.

## 22/12/2026 · P5 tích hợp · nhánh codex/keyv-p5

Mã sản phẩm `4eccbeea707c86add99bcd4b3cad3d1097dd94e2`. [Quick 50870578926](https://github.com/gitvcloudd/KeyV/actions/runs/50870578926) đạt 97 unit, build, 14 HTML, 14 HTTP, 2 PWA và 6 mẫu độc lập đọc ngoại tuyến. Bản HTML `KeyV_P5_4eccbee.html` được lưu riêng cho chủ dự án. [Báo cáo tích hợp](review/cloud/KEYV_P5_INTEGRATION.md) có thông số, phạm vi định dạng, quy trình phục hồi và bằng chứng Drive.

[Full 50868241017](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017) trên bản tích hợp trước hai sửa cuối `2b2a5aa` đạt 275/384, còn 109 lượt lỗi gồm 91 đã có trong danh sách lịch sử và 18 ngoài danh sách. Trên `4eccbee`, Quick đã kiểm lại thành công cả HTML và HTTP cho personalP5 và pagedFrontTools. Chưa chạy lại toàn bộ 384 lượt ở SHA cuối, chưa nghiệm thu phát hành hay thiết bị thật. Xem [sổ hồi quy](review/testing/P5_INTEGRATION_REGRESSION.md). Không hạ tiêu chí kiểm tra, xóa nguồn, đổi baseline, merge, deploy hoặc chuyển P6. Trạng thái ghi bên dưới là lịch sử.

## 21/12/2026 · Hạ tầng kiểm thử: Google Drive riêng tư, không phát sinh chi phí

Chủ dự án đã triển khai Apps Script và thiết lập hai GitHub Secrets `KEYV_DRIVE_URL`, `KEYV_DRIVE_TOKEN` (không lưu secret/endpoint vào tài liệu). Mã hạ tầng `c4ad145`: [Quick 50836303511](https://github.com/gitvcloudd/KeyV/actions/runs/50836303511) xác nhận probe chặn token không hợp lệ, upload tệp [85 byte](https://drive.google.com/file/d/1puj03wGM2HZqsYHDJFs4lnDsFj9bxbti/view?usp=drivesdk). Drive connector readback: SHA-256 `8ea31cd45a3a4862eb4de3c1cd37598d315499a37ef5611b69bd7e2ddad2681c` khớp byte gốc, shared=false, chỉ owner. Unit local và CI 88/88, build đạt, HTML 10/10, HTTP 10/10, PWA pass; corpus/full không chạy trong mốc hạ tầng. Lượt Quick kết luận success; Drive evidence success, GitHub Artifact fallback skipped. [Manifest](https://drive.google.com/file/d/1p42n2u-vNUJzRLvSRNP8CHShrbiw5mGk/view) và [gói 1075606 byte](https://drive.google.com/file/d/1BuY7PB1n0qnixdMOxJF2bo8MNEaosdPA/view) được đọc lại qua Drive connector, SHA-256 `f7ca2b1bcebd29d09c7691adffd551476108fed73d6239cfbbcb45a3171a8d35` khớp manifest; tar có 17 entries, đủ reports file/HTTP và pwa.tap. Cả hai file shared=false, owner-only. Chưa xác minh full shard hoặc fallback thật khi Drive hỏng; giới hạn 24 MiB/job vẫn áp dụng.

Quy trình mới: chỉ nhánh P5 tin cậy; probe trước khi gửi; gom báo cáo test thành tar.gz, phần tối đa 3 MiB, tối đa 24 MiB/job; manifest chứa hash và link. Khi Drive lỗi, GitHub Artifact giữ 1 ngày; cả hai lỗi vẫn có Job Summary/log và cảnh báo rõ, không thay trạng thái các bước kiểm thử. Không xóa dữ liệu cũ, không public, không tăng phí. Xem [hướng dẫn lưu bằng chứng](review/testing/KEYV_DRIVE_EVIDENCE.md). Không thay mã sản phẩm, không đóng P5.3B, không merge/deploy. Tiếp tục P5.3C từ các blocker định dạng và ledger đã ghi phía dưới.


## 21/12/2026 · Kết quả thực chạy P5.3 B và điểm tiếp tục

[Quick 50730914061](https://github.com/gitvcloudd/KeyV/actions/runs/50730914061), SHA `35770ae`: unit 85/85, build đạt, HTML 10/10, HTTP 10/10, PWA 2/2; corpus 4/5, job đỏ vì KF8 và quota upload artifact. Gutenberg #46 MOBI legacy: 704608 byte, SHA 5304c0c1854dccd6ac3bc36b88514d1682795e9bf3032b1de43a7bf4c5326254; mở đầu và cuối đạt, 854 blocks, 179372 ký tự, hash nguồn và đọc lại offline đạt. Hai EPUB cũ và DOCX độc lập cũng đạt. Gutenberg #46 KF8 (715038 byte, SHA 11ac9e05b4875a7439a93f607ae48b9cdf354f7c0606c10b6492a17012d00cb7) bị từ chối với lỗi “KF8: thiếu cặp offset/length”; fixture tự dựng đạt nhưng không đủ chứng minh tương thích AZW3 thực tế. Không giảm assertion, không fallback mất nội dung. 

Checkpoint P5.3 B, **chưa đóng toàn bộ P5.3**: bước C ưu tiên phân tích tag/value INDX của KF8 thực tế, tái tạo ca tối thiểu độc lập, sửa và chạy lại corpus nguyên vẹn; tiếp theo ma trận tài liệu phức tạp, NCX/link/CSS flow Kindle, DOCX ảnh thực tế và HTML companion assets theo hợp đồng. Gate corpus phải đạt trước khi công bố hỗ trợ KF8. Không dùng sample tự dựng thay corpus độc lập. 4G.1 đạt 4 lần trên A/B và hai transport, nhưng chưa sửa nguyên nhân lật trang; tiếp tục diagnostic khi tái hiện. Full trước P5.3 còn 125/380 đỏ (100 historical, 25 new observations; xem review/testing/P53_REGRESSION_LEDGER.md), chưa có full trên SHA B. Ưu tiên lỗi mất dữ liệu/chặn đọc, rồi lật/anchor/scroll, rồi thẩm mỹ và hiệu năng. CI không thay được kiểm chứng cảm giác UI trên thiết bị thực; ảnh/trace bị quota, không tuyên bố đã nghiệm thu. Không merge/deploy; tiếp tục trên codex/keyv-p5.


## 21/12/2026 · P5.3 mốc B: DOCX ảnh nội tuyến, KF8 bounded reconstruction

[Quick 50730308956](https://github.com/gitvcloudd/KeyV/actions/runs/50730308956) SHA `af038c0`: unit 83/83, build, HTML 10/10, HTTP 10/10, PWA 2/2. 4G.1 đạt cả hai transport, chưa kết luận lỗi lật đã hết. Corpus 3/4: hai EPUB P5.2 đạt; DOCX độc lập (31773 byte, hash fba1c76b66ff30982e5281941ca1111eaeaeb092abb6dfbe1730bed3774f40b6, 2 blocks, 47 chữ, so XML oracle và SHA Blob) đạt. Gutenberg #46 legacy MOBI (704608 byte, hash 5304c0c1854dccd6ac3bc36b88514d1682795e9bf3032b1de43a7bf4c5326254) tạo book nhưng marker cuối không đạt. Chưa nghiệm thu MOBI thực tế và không xem tệp đã nhập là pass. Phát hiện rủi ro thẻ `mbp:pagebreak/>` ở HTML không-void nuốt nội dung nếu bỏ qua cây con; chuẩn hóa marker tự đóng, vẫn duyệt con, thêm fixture đoạn cuối ngay sau marker. Corpus giữ marker, chỉ chuẩn hóa whitespace và không in cả sách vào log; xác minh lại. Artifact quota vẫn chặn.

Mốc B: DOCX nhận một ảnh PNG/JPEG/GIF nội tuyến thông qua relationship nội bộ, giữ chữ trước/sau ảnh, alt; từ chối ảnh ngoài, vị trí nổi, cắt xén và bảng có ảnh. Giữ nguồn byte và không tái tạo bố cục Word. KF8 độc lập version 8 có dựng INDX/TAGX/IDXT skeleton/fragment giới hạn 512 phần, 8192 entries, 16 MiB nội dung, 64 MiB work ghép, kiểm tra offset/varint, FDST flow đầu, bao phủ fragment; không fallback hybrid, DRM, fixed-layout, HUFF/CDIC. Không đem runtime/renderer Foliate vào; tham khảo cấu trúc MIT (blob 20c77a83db677cc01a0549bc8dad073ab7e9f030), lưu license. Tạo fixture KF8 đầy đủ container để check unit/browser, thêm mẫu Gutenberg #46 KF8 từ URL chính thức. Chưa chứng minh tương thích thực tế KF8, không công bố hỗ trợ hoàn chỉnh. HTML/Kindle chỉ chiếu subset nội dung và ảnh raster, chưa giữ NCX/filepos/kindle:pos/CSS flow; cần bổ sung trong P5.3. Unit 85/85 và build local đạt trước bản sửa marker (sẽ chạy lại). Smoke giữ 10 ca/transport và corpus 5 ca; chưa rõ kết quả SHA B. Không merge/deploy.

Full 50728285311 trước P5.3 kết thúc HTML 131/190, HTTP 124/190, 255/380 tổng, 125 fail trong đó 100 historical + 25 new observation; quota cả 4 shard. Xem [ledger](review/testing/P53_REGRESSION_LEDGER.md) (đường dẫn từ gốc repo). Không suy ra 25 lỗi đều do P5.3 (run trước P5.3). Ưu tiên dữ liệu/mốc và lật trang theo bằng chứng, không chặn phát triển adapter độc lập.


## 21/12/2026 · P5.3 mốc A: mở rộng adapter và gate nhập nhiều

Đầu nhánh P5.2 `abb56c4`; mốc này triển khai, chưa nghiệm thu browser. HTML/HTM độc lập dùng cây template inert, chiếu chữ/định dạng trực tiếp, tiêu đề, quote, code, bảng đơn giản, ảnh raster data URI; không thực thi mã/CSS/URL. DOCX là subset WordprocessingML transitional thân văn bản: metadata, đoạn/run, heading, table đơn giản; từ chối drawing/ảnh, field, note reference, tracked change, nhóm/nội dung không hiểu. MOBI/PRC/AZW legacy BOOKMOBI (version 2–7, PalmDOC hoặc không nén, UTF-8/Windows-1252, giới hạn, metadata EXTH, ảnh record raster) giữ nguồn và không tái tạo NCX/filepos; từ chối DRM, hybrid, KF8/AZW3, HUFF/CDIC. Không coi AZW3 đã được hỗ trợ. Gói 32 MiB; không thêm dependency, schema hay mạng runtime. Import nhiều khóa chống đợt nhập chồng, cập nhật từng kết quả khi đang nhập, giữ 16 tệp và chống trùng SHA. Không tự bỏ qua tệp hỏng. Còn phải mở rộng KF8, DOCX ảnh/chú thích, HTML asset liên quan, tùy kết quả corpus và phạm vi lộ trình.

Test cục bộ 83/83, build đạt; smoke kiểm kê 10 ca/transport (giữ 9 cũ thêm một mixed batch), corpus 4 ca gồm hai EPUB P5.2 và hai mẫu độc lập mới: Gutenberg #46 Older Kindles và python-docx test.docx (đọc độc lập XML oracle từ file tải thật). Không commit sách nguồn, runner temp, SHA in log; không đổi expected failure/retry. Chờ Actions thực chạy. Nguồn tham chiếu cấu trúc: https://wiki.mobileread.com/wiki/MOBI ; https://learn.microsoft.com/en-us/office/open-xml/word/structure-of-a-wordprocessingml-document ; https://github.com/python-openxml/python-docx/blob/master/tests/test_files/test.docx ; https://www.gutenberg.org/ebooks/46 .

Nợ UI: Full run 50728285311 SHA e165820 đã có shard 1 kết thúc HTML 36/49, HTTP 38/49; các lỗi gồm lật, cảm ứng, anchor, table/scroll, WebGL. Không coi đã giải quyết. Điều tra 4G.1: title face phụ thuộc spread và layout; bổ sung diagnostic khi thiếu h1 (phase, live title, data-blank, page-first, các face/chapter/ink) giữ nguyên assertion; chưa có căn cứ sửa mã lật. Nếu diagnostic chỉ ra nguyên nhân, sửa riêng và chạy hồi quy. Tiếp tục P5.3, không merge/deploy.


## 21/12/2026 · CHỐT P5.2 Engine, sẵn sàng tiếp P5.3 độc lập

[Quick CI 50728834401](https://github.com/gitvcloudd/KeyV/actions/runs/50728834401), SHA `61deef2`: unit 81/81, build/launch, HTML 9/9, HTTP 8/9, PWA 2/2, **corpus 2/2**. Tất cả 4 ca Engine P5 (ingest + 3 EPUB, gồm SVG raster và từ chối SVG phức tạp/URL ngoài, liên kết/mốc/font) qua cả hai transport. Gutenberg #46 đúng hash vòng trước, 4 spine, marker mở ở phần 2 và cuối phần 3; IDPF Moby-Dick đúng hash vòng trước, 144 spine, marker phần 7 và 142. Cả hai qua hash tính lại Blob, metadata, spine/TOC, mở lại ngoại tuyến từ UI. Không nhúng hai sách vào repo. Corpus chạy 1 lần mỗi ca, không retry. Lỗi HTTP duy nhất 4G.1 desktop lật bìa/trang: `.reader-paper-turn .reader-title-page h1` expected 1, got 0 ở dòng 33, có data-direction; HTML đạt. Không sửa/giảm assertion hoặc nhận đã hết lỗi lật. Artifact vẫn không upload được do quota; ảnh/trace không có trên GitHub, log vẫn đọc được. Full regression [50728285311](https://github.com/gitvcloudd/KeyV/actions/runs/50728285311) của `e165820` đang chạy, ít nhất một shard HTML báo đỏ; chưa có kết luận tổng hợp hay phân loại đầy đủ. Full của SHA cuối chưa chạy; không xem Quick là full/UI nghiệm thu.

Kết luận: **hoàn tất phạm vi triển khai và gate Engine P5.2** (KVB/TXT/MD cơ bản, EPUB2/3 reflow theo subset có bằng chứng, bảo toàn nguyên byte, cấu trúc, ảnh raster gồm wrapper SVG đơn, chú thích, TOC, liên kết, CSS ngữ nghĩa, phông nhúng theo sách, offline). Không đồng nghĩa hỗ trợ tất cả EPUB, full Markdown/CSS, SVG vector, DRM/obfuscated, fixed-layout hay đa rendition; giới hạn là chủ ý và cần thông báo. Không xem P5.2 là nghiệm thu phát hành UI. P5.3 được phép bắt đầu công việc độc lập theo chủ trương không chặn vì debt giao diện: MOBI/PRC ebook/AZW/AZW3 không DRM, HTML/DOCX, quy trình import nhiều; lập ma trận format và mẫu độc lập trước, không thêm tuyên bố hỗ trợ nếu chưa pass. Nợ lật desktop và full regression so baseline phải theo dõi ở tích hợp, sửa sớm nếu có lỗi dữ liệu, crash hoặc chặn đọc. Chưa merge, deploy, chưa triển khai P5.3 trong mốc này.


## 21/12/2026 · Corpus vòng 1: Moby-Dick đạt, sửa bìa SVG của Gutenberg

[Quick CI 50728285262](https://github.com/gitvcloudd/KeyV/actions/runs/50728285262), SHA `e165820`: unit/build/launch đạt, HTML 9/9, HTTP 9/9, PWA 2/2, corpus 1/2. IDPF Moby-Dick (1.628.868 byte, SHA-256 `81bc079841a38e91a02a7776d04786a2fc311cfd300064e9fc533ce7c54cf7b4`) nhập 144 spine, đầu chương 7/cuối 142; hash tính lại bản lưu, TOC và đọc ngoại tuyến đạt. Gutenberg #46 (641.217 byte, SHA-256 `8557960c8d5e62e23ebfeedacad8ad0a4ebf8d056c1ad37210b2a528c2a2d6cb`) bị từ chối vì SVG. Cả tải nguồn đều đạt. Artifact vẫn lỗi quota. Full regression [50728285311](https://github.com/gitvcloudd/KeyV/actions/runs/50728285311) đang chạy với SHA trước sửa.

Sửa hẹp: SVG có đúng một image raster nội bộ và title/desc thuần chữ được chuyển thành figure từ tài nguyên gốc; không đưa cây SVG vào DOM, không CSS/mã nội dung, không URL ngoài, fragment, path, ảnh nhiều lớp hay thuộc tính ngoài danh sách cho phép. Giữ nguồn SVG nguyên byte và cảnh báo khác biệt bố cục. Fixture bổ sung wrapper hợp lệ, SVG phức tạp và URL ngoài bị từ chối; test giữ nguyên kiểm tra toàn vẹn, không nới gate. Chờ CI xác minh mẫu Gutenberg và hồi quy mới, chưa chốt P5.2. Không merge/deploy.


## 21/12/2026 · P5.2: gate phông đạt, mở kiểm thử EPUB độc lập

[Quick CI 50725276071](https://github.com/gitvcloudd/KeyV/actions/runs/50725276071), SHA `3774e5d`: unit 81/81, build, launch, HTML 9/9, HTTP 9/9, PWA 2/2 đều đạt. Phông nhúng tải thật và fallback đạt hai transport; job chỉ đỏ ở bước upload artifact do quota, không có ảnh/trace mới. Không tuyên bố hết lỗi UI hoặc toàn bộ EPUB tương thích.

Thêm gate corpus riêng (commit chứa `[corpus]` hoặc manual Quick CI), không làm chậm Quick thông thường. Tải 2 EPUB công khai trực tiếp vào RUNNER_TEMP: [Project Gutenberg #46 (EPUB3)](https://www.gutenberg.org/ebooks/46), [IDPF Moby Dick release 20230704](https://github.com/IDPF/epub3-samples/releases/tag/20230704). Không ghi sách vào repo, không thay thế bằng fixture nếu download lỗi. Hai ca Chromium kiểm tra upload ngoại tuyến, title/author/chapter count, TOC/spine, SHA-256 tính lại từ Blob lưu, các đoạn mở/cuối, reload rồi mở chương đọc thật; không ghi progress trước khi đọc. PG là URL sống, fingerprint được in mỗi lần; IDPF pin release. Kiểm kê đúng 2 ca, chưa chạy browser ở local. Gate độc lập có thể phát hiện cấu trúc EPUB ngoài tập hỗ trợ, cần xem lỗi và phân loại trước khi chốt P5.2. Full CI chạy ở mốc này, nợ hồi quy cũ vẫn được theo dõi. Không merge/deploy; P5.3 chưa triển khai.



## 21/12/2026 · P5.2 chọn phông nhúng EPUB theo sách

[Quick CI 50723688169](https://github.com/gitvcloudd/KeyV/actions/runs/50723688169) của `a0596ba` kết thúc: unit 78/78, build, launch, PWA 2/2; HTTP 8/8, HTML 7/8. Cả ba ca Engine EPUB/ingest (bao gồm MD) đạt trên hai transport. Ca đỏ HTML vẫn là thiếu reader-turn-ink ở test lật desktop 4G.1; HTTP đạt. Artifact quota vẫn chặn ảnh/trace mới; log và summary còn. Không nhận lỗi cũ đã hết hoặc P5 đã nghiệm thu.

Thêm lựa chọn Phông nhúng trong sách trong Tùy chỉnh đọc, chỉ hiện với EPUB có tài nguyên phông manifest hỗ trợ. Mặc định dùng phông KeyV; người đọc chọn một tệp WOFF/WOFF2/TTF/OTF riêng từng sách, ghi preference theo bookId; lựa chọn phông KeyV bỏ override. Không dùng CSS @font-face nguồn, local() hoặc URL; xác nhận SHA nguồn, giới hạn EPUB 32 MiB, phông 2 MiB, WOFF/SFNT khai báo nở tối đa 8 MiB, tối đa 12 lựa chọn, CRC khi đọc ZIP, header phù hợp MIME/extension, FontFace binary để trình duyệt kiểm định. Không nạp trước khi chọn (trừ lựa chọn đã lưu); alias do KeyV tạo, dọn khi đổi/đóng sách; fallback phông thường nếu lỗi. Không hỗ trợ DRM/obfuscated/collection, không ánh xạ nhiều mặt kiểu chữ theo CSS, không bảo đảm độ phủ glyph; giữ source nguyên byte. Chọn phông là override của thân đọc, không phải tái tạo chế bản EPUB. Không đổi schema hoặc thay mặc định.

Unit 81/81, build cục bộ đạt (vẫn cảnh báo chunk JS >500 kB). Bổ sung ca font đọc thực Chromium, dùng Literata từ dependency có OFL kèm trong fixture, phông hỏng fallback, kiểm tra alias, preference, không request URL ngoài. Quick giữ 8 ca cũ và thêm ca thứ 9 trên cả HTML/HTTP, đã kiểm kê đúng 9/transport, không nới assertion/retry. Chromium local vẫn thiếu binary; chưa có kết quả ca mới hoặc ảnh kiểm chứng UI. Chưa merge/deploy.

P5.2 gần cuối phần triển khai: KVB/TXT/MD cơ bản, EPUB reflow, mục lục, hình raster, bảng, ruby, chú thích, CSS ngữ nghĩa, link và giờ phông riêng đã có. Không mở rộng sang tái tạo full CSS/Markdown/DRM/fixed-layout ở mốc này; các giới hạn cần giữ thông báo rõ. Còn xác minh ca phông mới hai transport và mẫu EPUB hợp pháp ngoài fixture tự tạo, điều tra lỗi dữ liệu nếu tái hiện. Sau khi gate Engine đạt có thể tiếp tục P5.3 theo lộ trình (MOBI/PRC/AZW3 không DRM, HTML/DOCX, nhập nhiều), giữ nợ hồi quy/UI để nghiệm thu tích hợp, không tự nhận toàn P5 hoặc merge/deploy.


## 21/12/2026 · P5.2 MD và an toàn khởi tạo kho

[Quick CI 50716902026](https://github.com/gitvcloudd/KeyV/actions/runs/50716902026) của `a3d8737` kết thúc: unit 74/74, build, launch, PWA 2/2; HTML 7/8, HTTP 6/8. Cả hai ca EPUB HTML đạt, gồm mở liên kết riêng ngoài TOC, mốc trước và quay lại, lật giấy desktop cũng đạt hai transport. Hai ca EPUB HTTP dừng ở user_prefs trước nhập, ca ingest HTML timeout đọc chapter sau reload. Chưa đủ bằng chứng xác định nguyên nhân. Upload artifact vẫn đỏ do quota.

Đã khắc phục rủi ro tách kết nối khi init đồng thời (StrictMode): cùng promise đang chạy, chỉ dùng RAM khi IndexedDB không có hoặc bị cấm rõ ràng; lỗi bất thường/quota/version/blocked không tự tạo tủ mới, import trước khi mở kho bị từ chối. Gắn trạng thái durable/RAM và reason vào shell, ghi tên lỗi init; thông báo nhập RAM rõ là tạm thời. Test EPUB/ingest xác minh storage durable trước thao tác và trước đọc lại sau reload, giữ tất cả assertion nguồn/mốc, không tăng timeout/retry. Chưa quy kết lỗi CI cũ đã được sửa, chờ chạy mới.

MD trước đây đi qua TXT, nay có adapter riêng: ATX heading, quote một dòng, code fence đóng đúng, bảo toàn whitespace trong code và source CRLF/UTF-8/UTF-16. Các cú pháp khác (inline/bảng/link/HTML/list, fence chưa đóng) giữ literal có cảnh báo, không thực thi HTML/tải URL. Chưa phải CommonMark đầy đủ, không đổi schema/migration. Ca ingest smoke thêm MD thật bên cạnh KVB và unsupported, kiểm tra chapter đã nhập và mở lại; unit thêm 4 ca (init đồng thời, lỗi DB không fallback giả, MD projection/source, fence chưa đóng). Tổng unit 78/78, build local thành công, kiểm kê 8 ca mỗi transport giữ nguyên. Chromium local thiếu executable; CI mới chưa xác nhận. Chưa merge/deploy/P5.2 nghiệm thu. Việc tiếp theo: kiểm tra CI mới và nhóm lỗi dữ liệu, nghiên cứu font nội bộ và mẫu EPUB có quyền sử dụng; tiếp tục phần không phụ thuộc.

## 21/12/2026 · P5.2 liên kết nội bộ EPUB (bản phát triển)
 
Đã chiếu liên kết chữ nội bộ vào đích `chapterIndex + blockId + offset` đã xác minh trong spine, kể cả fragment không nằm trong TOC (tối đa 4096 liên kết được xét, nguồn nguyên byte giữ nguyên). Các liên kết ngoài hoặc thiếu đích vẫn giữ nhãn, không mở URL; chú thích vẫn ưu tiên popup. Link nội bộ khi bấm vào dùng navigation hiện có, kiểm tra revision/catalog/chapter sống, xem tạm không ghi tiến độ đích, Về câu cũ hoặc Đọc từ đây. Không thay schema IndexedDB. Chưa hỗ trợ link ảnh/bảng, không áp dụng hồi tố cho EPUB đã nhập trước mốc này; link chia nhiều run có thể có nhiều điểm focus. Đã thêm test trường đích hợp lệ/hỏng, đổi đích cùng revision, fixture EPUB 2/3 có đích riêng ngoài TOC, link hỏng/ngoài và ca mở đích/giữ tiến độ/quay về. Unit cục bộ 74/74, build và kiểm kê 8 ca mỗi transport đạt; cần chạy Chromium theo SHA mới. Không nghiệm thu UI khi chưa thấy hành vi thực, chưa merge/deploy. 


Bản CSS `c95e7b3`: [Quick CI 50716438282](https://github.com/gitvcloudd/KeyV/actions/runs/50716438282) kết thúc, unit 73/73, build, launch và PWA 2/2 đạt. HTML 6/8, HTTP 7/8: cả hai ca EPUB HTML đạt, ca EPUB đọc và computed style HTTP đạt; ca EPUB nhập HTTP timeout ở user_prefs trước khi nhập. HTML lật giấy thiếu reader-turn-ink sau hướng/title (tái hiện quick cũ), ingest timeout click Nguồn & Tệp trước nhập. Chưa xác minh nguyên nhân, không nới test. GitHub từ chối upload artifact vì hết storage quota; log và Job Summary còn, screenshot/trace chưa upload được. Không xóa artifact cũ, đổi billing hay public hóa dữ liệu. Giảm tần suất full, tiếp tục phần độc lập và cần giải quyết quota trước nghiệm thu có ảnh.

## 21/12/2026 · P5.2 bảo toàn kiểu chữ EPUB an toàn

Đã thêm `epubStyles.ts`: đọc CSS UTF-8 nội bộ liên kết từ head/manifest và style inline, dùng CSSOM tách rời (không đưa stylesheet nguồn vào DOM). Chỉ chiếu font-weight/font-style, underline/line-through, super/sub/baseline vào trường kiểu chữ có giới hạn; selector đơn giản tag/class/id, cascade theo specificity, thứ tự và important; không tự đổi phông, màu, kích thước, bố cục UI. Chặn tài nguyên ngoài gói, không theo @import/@font-face, giới hạn 256 KiB/sheet, 1 MiB tổng, 512 rule/chapter, 1 triệu so khớp/chapter và giới hạn inline; cảnh báo phần chưa hỗ trợ, giữ nguyên EPUB gốc. Không nhận hỗ trợ toàn CSS/font nhúng. Reader hiển thị kiểu chữ có ngữ nghĩa, xác minh trường dữ liệu và so sánh nguồn cả kiểu chữ, không thêm ký tự vào mốc. EPUB đã nhập trước đó giữ projection cũ, chưa có migration tái nhập.

73/73 unit cục bộ, build thành công, fixture EPUB2/3 bổ sung CSS linked/style/inline, cascade, sup/sub, cô lập CSS giữa chapter, URL ngoài không được request và computed style khi mở offline; chưa có Chromium local, cần Quick CI theo SHA. Mốc full [50652503887](https://github.com/gitvcloudd/KeyV/actions/runs/50652503887) của 04b1364 đã kết thúc: mỗi transport 136/189 đạt, 53 lỗi; EPUB 2 ca đạt hai transport, chapterLinks4f đạt cả hai, gestureModes còn slide/flip và bounds đỏ, ingestP5 HTML timeout đọc lại chapter sau reload (quick 05fa79f ca này đạt cả hai); ghi là vấn đề chưa xác minh nguyên nhân, không hạ assertion hoặc nhận đã sửa. Quick tiếp theo không chờ full mới. P5.2 còn link nội bộ thường, phông nhúng, CSS bố cục phức tạp, mẫu EPUB thực có quyền dùng; chưa nghiệm thu P5.1/P5.2, chưa merge/deploy.

## 20/12/2026 · Quick CI đầu tiên đã chạy xong

Quick CI đầu tiên trên commit `05fa79f` [run 50653247728](https://github.com/gitvcloudd/KeyV/actions/runs/50653247728) đã hoàn tất khoảng 2 phút 14 giây từ đầu log đến cuối (chưa gồm hàng đợi). Unit 70/70, build, kiểm kê 8 ca/transport, Chromium launch và báo cáo đạt. HTML 7/8, HTTP 8/8, PWA 2/2. Job đỏ đúng vì `bookSequence4g.spec.cjs` ca stable hinge/reverse desktop trên HTML: sau xác nhận hướng và mặt title, `.reader-paper-turn .reader-turn-ink` không xuất hiện trong 6 giây. HTTP đạt, ca từng đạt cả hai trong run 50650824244; chưa kết luận nguyên nhân. Summary ghi `NEW OBSERVATION`, giữ trace và screenshot; không bỏ ca này hoặc tự nới timeout. Cần audit riêng vòng lật giấy, tiếp tục Engine/CSS/font/link không phụ thuộc trong lúc triage. Full 50652503887 vẫn chạy trên SHA 04b1364, không bị quick hủy. Mốc này chỉ thay CI/tài liệu, không thay mã sản phẩm. Không nghiệm thu UI/P5 và không merge/deploy.

## 20/12/2026 · Đổi cơ chế kiểm thử: quick mỗi mốc, full ở điểm tích hợp

Chủ dự án muốn giảm thời gian đứng chờ và gom kiểm chứng UI thay vì sửa/nghiệm thu từng phiên. Đã xây [quy trình kiểm thử theo tầng](review/testing/KEYV_TEST_GATES.md): unit/build, 8 ca hợp đồng cốt lõi cố định trên mỗi HTML/HTTP + 2 ca PWA trong quick; full 4 shard chỉ chạy mốc `[full-ci]`, PR/main hoặc tay, không hủy full cũ vì quick mới. `ci-smoke` xác minh đúng danh tính và tất cả pass đúng một lần; `ci-report` tạo Job Summary so lỗi lịch sử 57 HTML/56 HTTP của 525505f, không allowlist hay chuyển lỗi thành đạt. Giữ nguyên các assertion và full suite. Các lỗi về mất dữ liệu, mốc, crash, nội dung, bảo mật hoặc phụ thuộc là blocker; phần không phụ thuộc được tiếp tục, ghi debt và đánh giá tích hợp với anh ở mốc đủ tính năng. Chưa merge/deploy.

Kiểm tra cục bộ: danh sách 8 ca mỗi transport và 70/70 unit (gồm harness/report) đạt; môi trường không có Chromium, cần xem quick run theo SHA. Run full 50652503887 của 04b1364 đang chạy độc lập; không coi kết quả cũ là kết quả quick mới. P5.2 còn CSS/font/link/mẫu hợp pháp; kế hoạch P5.3–P9 vẫn giữ, chưa nghiệm thu P5. Không chỉ chờ CI nếu có công việc độc lập.

## 20/12/2026 · P5.2 kiểm chứng EPUB thật và sửa bộ hồi quy

Mã `525505f` đã push đúng nhánh `codex/keyv-p5` sau xác nhận của chủ dự án. [Run 50650824244](https://github.com/gitvcloudd/KeyV/actions/runs/50650824244) hoàn tất bốn shard, mỗi transport 189 ca: HTML 132 đạt/57 lỗi, HTTP 133 đạt/56 lỗi; không có ca bỏ vì global timeout. Unit 66/66, build và PWA 2/2 đạt. Hai ca `epubP5` đạt trên cả HTML offline và HTTP: EPUB2/3 nhập thật, giữ SHA/byte nguồn và spine, nội dung, ảnh/bảng, chú thích, đích mục lục lồng và fragment giữa đoạn sau reload, mục không hợp lệ bị vô hiệu hóa, mở/đóng popup, chọn đúng đích. `ingestP5` KVB/TXT đạt cả hai transport. Đây là bằng chứng Chromium trên Linux, không phải nghiệm thu trực tiếp UI hoặc Android thật, chưa hoàn thành P5.1/P5.2.

So run 50627217531: 7 lỗi cũ không tái hiện và 7 tên lỗi mới (tổng hai transport vẫn 113 lỗi). Lỗi mới gồm HTML bookDefaults (frame flat/physical), lazibookHandoff (timeout), navigation4d 2.400 chương và navigator4g 1.000 dòng trên cả transport (timeout ở tìm kiếm/seed), HTTP pageFaces4e (seed timeout). Chưa quy kết nguyên nhân do CI hoặc bản sửa. Không nới timeout/assertion để làm xanh. Xem [biên bản P5](review/cloud/KEYV_P5_HANDOFF.md) để phân nhóm log và theo dõi mốc chữ.

Mốc tiếp theo đã sửa giới hạn 4096 mục TOC ngay từ lúc đọc nav/NCX, có fixture quá giới hạn và unit test biên; sửa oracle khôi phục mốc p32 kiểm tra Range grapheme thực trong viewport cả hai trục; cập nhật `gestureModes` phân biệt trang trắng, title, content và lật ngược theo trình tự 4H, giữ kiểm tra cử chỉ/công cụ. Unit cục bộ 67/67, build thành công, syntax/list 11 ca mục tiêu đạt kiểm kê. Chromium của mốc này cần kết quả CI mới theo SHA; chưa xác nhận các ca mới sửa đạt browser. Không merge/deploy, không chuyển P5.3/P6. Tiếp tục CSS/font/link an toàn cho EPUB, mẫu hợp pháp, mốc đọc và các hồi quy còn lại.

## 20/12/2026 · P5.2 tiếp quản, mục lục EPUB có đích chữ

Đầu nhánh trước sửa `5c9c2a9`, main `c2150484` (4H v8); tiếp tục trên codex/keyv-p5. Chromium cục bộ chỉ có wrapper, thiếu /opt/codex/browsers/chromium; dùng Actions, không merge/deploy. Run [50627217531](https://github.com/gitvcloudd/KeyV/actions/runs/50627217531) đã hoàn tất: 188 ca mỗi transport, HTML 132 đạt/56 lỗi, HTTP 131 đạt/57 lỗi, build/unit/PWA đạt. Ca EPUB2/3 đạt HTTP, HTML timeout khi click Nguồn & Tệp trước khi nhập. Run [50627246500](https://github.com/gitvcloudd/KeyV/actions/runs/50627246500) đối chiếu 4H chạy 60 ca mỗi transport, 53 lỗi/7 đạt; 53 tên ca lỗi trùng P5 trong mỗi transport (không chứng minh cùng nguyên nhân). HTML thêm EPUB, pagedTouchPolish và sequoiaV6 tìm kiếm. HTTP thêm sequoiaV6 tìm kiếm, hai ca bảng đọc sequoiaV3 và lật 1 trang. Có giả định cũ về số lượt qua trang trắng/giới thiệu; còn lỗi mốc chữ, viewport và điều hướng phải phân loại riêng, không hạ assertion.

Đã triển khai projection mục lục gốc EPUB2/3 vào Reader: ánh xạ fragment sang blockId và offset UTF-16 theo text đã chuẩn hóa; giữ cây nav/NCX, byte nguồn và thứ tự spine độc lập; đích chưa xác minh hiện không khả dụng, không tự chuyển về đầu chương. Danh sách các phần theo spine vẫn mở được; EPUB nhập ở mốc cũ chưa có projection giữ mục lục spine, chưa tự migration/re-import. Dùng revision nguồn và xác minh liveChapter/matchesLocation sẵn có, không đổi schema IndexedDB. Bổ sung fixture nested TOC, đích inline và đích thiếu, ca mở sách nhập thật và mở/đóng chú thích, điều hướng đúng vị trí sau reload. npm ci thành công, unit 66/66 và build TypeScript/Vite/HTML offline/PWA shell đạt (282 tài nguyên); cảnh báo chunk JS > 500 kB còn tồn tại. Chromium cục bộ chưa có binary. Chờ kết quả Actions theo SHA mã. P5.1/P5.2 chưa nghiệm thu, chưa P5.3/P6. Tiếp theo xác minh fixture, luồng UI và mốc đọc; bổ sung CSS/font/link an toàn và audit mẫu hợp pháp.

## 20/12/2026 · P5.2 nhập EPUB reflow thử nghiệm (mã 6d2cb65)

Run [50607592418](https://github.com/gitvcloudd/KeyV/actions/runs/50607592418): 187 ca hoàn tất mỗi transport, không còn ca bỏ vì global timeout. HTML 130 đạt/57 lỗi, HTTP 128 đạt/59 lỗi, PWA đạt. Ca `ingestP5` nhập KVB/TXT thực, đọc IndexedDB nguồn và mở lại đạt trên HTML và HTTP. Gate P5.1 chưa hoàn tất vì lỗi rộng phòng đọc/cảm ứng/điểm đọc/mobile/backup. Tách [run đối chiếu 4H](https://github.com/gitvcloudd/KeyV/actions/runs/50627246500) trên nhánh `codex/keyv-p5-baseline` từ main `c2150484`, chỉ thêm workflow thử các tên ca đã lỗi (61 tên phân biệt, chạy hai shard, hai transport); không thay đổi main hay sửa assertion. Phân loại theo bằng chứng thực tế; không mặc định mọi lỗi do nền cũ.

Đã đăng ký adapter EPUB 2/3 cho reflow, đọc mimetype/container/OPF, thứ tự spine, nav/NCX cây và fragment lưu trong metadata nguồn, metadata tên/tác giả, bìa raster, XHTML ngữ nghĩa, đậm/nghiêng/ruby, đoạn xuống dòng, bảng đơn giản, ảnh raster, chú thích có đích nội bộ được xác minh. Nguồn EPUB nguyên byte + SHA và metadata/cảnh báo lưu cùng transaction IndexedDB v2; không tạo sách giả. Parser XML tách khỏi DOM hiển thị, không thực thi script, không tải mạng, giới hạn XML 8 MiB/spine tối đa 512; từ chối DRM/mã hóa, fixed-layout, media/SVG/math chưa có renderer. Không áp dụng CSS/font nguồn, link thường chưa điều hướng, mục lục Reader còn theo spine tài liệu (cây/anchor vẫn lưu riêng), chú thích dạng không rõ ngữ nghĩa chưa tự suy diễn. Không xóa TOC nhúng hoặc nội dung chú thích; cảnh báo ngay kết quả nhập và lưu cùng nguồn. Chưa có audit mẫu EPUB thực quyền sử dụng hoặc nghiệm thu trực tiếp UI.

65/65 unit đạt và build local thành công, cảnh báo chunk lớn vẫn tồn tại. Browser fixture EPUB2/3 tự tạo, kiểm tra metadata, thứ tự, bitmap, bảng, note, nguồn nguyên byte, fixed/DRM từ chối và reload; [run P5 mới 50627217531](https://github.com/gitvcloudd/KeyV/actions/runs/50627217531) đang chạy, cần tra theo SHA 6d2cb65. Chưa tuyên bố EPUB đã qua browser. Tiếp theo: kiểm chứng và sửa fixture/browser, thử đường đọc + popup/mốc chữ, mở rộng EPUB TOC anchor/CSS/fonts/links an toàn, xử lý hồi quy cùng baseline, rồi P5.3. Không merge/deploy/P6.

## 20/12/2026 · P5.1 hồi quy Chromium thật; P5.2 nền ZIP EPUB

Run [50576759744](https://github.com/gitvcloudd/KeyV/actions/runs/50576759744) đã hoàn tất: Chromium install/launch, unit 60/60, build và PWA đạt. HTML 52 đạt, 24 lỗi, 111 chưa chạy; HTTP 57 đạt, 26 lỗi, 104 chưa chạy (mỗi bộ 187 ca, hết 600s). Không coi lỗi tất cả là do môi trường: có nhóm chuyển bìa/title vào content, mốc chữ, WebGL, mobile-home, backup/bookmark; cần đối chiếu 4H v8 cùng điều kiện trước khi phân loại lỗi cũ/mới. Ca P5 riêng dừng trước nhập do tên truy cập nút Nguồn & Tệp. Sửa aria-label ổn định, tách tên tệp khỏi message trong kết quả nhập, test dùng tên rõ và kiểm tra đã đến trang. Không đổi UX phòng đọc hoặc nới assertion. Chưa xác nhận sửa đã đạt browser.

CI chia 4 shard không fail-fast, mỗi shard chạy file/HTTP, PWA chỉ shard 1, artifact riêng, không retry, vẫn giới hạn 600s từng shard. Dùng runner Ubuntu hiện có (tiêu thụ hạn mức Actions kho riêng tư), không đổi billing, không merge/deploy. Mã commit `65751b9`, run mới [50607592418](https://github.com/gitvcloudd/KeyV/actions/runs/50607592418) cần đọc kết quả đủ bốn job trước khi kết luận.

Đã bắt đầu P5.2 độc lập: `src/engine/epubArchive.ts` đọc ZIP store/deflate-raw trong bộ nhớ, giới hạn 4096 entry, 32 MiB/entry, 128 MiB tổng, kiểm tra central/local header, CRC32, kích thước, path traversal, trùng/overlap, mã hóa và ZIP64 không hỗ trợ. Không giải nén đĩa hoặc tải tài nguyên mạng. Ba unit test tự tạo ZIP, CRC lỗi, kích thước khai báo sai, tên và tệp hỏng; tổng local 63/63 và build thành công trên snapshot đã đối chiếu các tệp sửa. Chưa đăng ký EPUB adapter; importer vẫn báo chưa hỗ trợ. Tiếp theo: container.xml, OPF/spine/nav/NCX, XHTML ngữ nghĩa, tài nguyên/chú thích, giới hạn an toàn XML và fixture browser; tiếp tục xử lý gate P5.1 song song. Chưa nghiệm thu P5.1/P5.2 hoặc Android thật, chưa chuyển P6. Cloud Browser cần đường truy cập bản dựng riêng tư hợp lệ, không public deploy chỉ để test.

## 20/12/2026 · Đường kiểm thử Chromium độc lập với Cloud

Đã phát hiện wrapper Chromium tồn tại nhưng binary ở /opt/codex/browsers/chromium bị thiếu; CDN cài Playwright trước đó trả 403. Dùng GitHub Actions Ubuntu tiêu chuẩn làm tuyến kiểm thử độc lập. Workflow commit 73ebc6d tự chạy khi push mã/test/config trên các nhánh chuẩn codex/keyv-pN (1–2 chữ số), tránh nhánh staging có hậu tố; không cần merge main. Run [50576759744](https://github.com/gitvcloudd/KeyV/actions/runs/50576759744) đã được nhận; tra trạng thái và job/trace theo SHA, không coi queued/in_progress là đạt. Đọc [quy trình](review/BROWSER_TESTING.md) và AGENTS.md trước mỗi mốc. Không sửa billing, deploy hoặc nới quyền mạng.

## 20/12/2026 · P5.1 bắt đầu, đã sửa đường nhập thật KVB/TXT

Đã thực thi mốc đầu: bỏ giới hạn cắt dòng 24/40 và hồ sơ/số trang/tiến độ giả; thêm adapter reflow KVB JSONL và TXT/MD dạng văn bản thuần, giữ byte nguồn và SHA-256, nhập trùng không đổi mốc, chapter preview=false. Ghi nguyên tử sách/chương/index/nguồn trong IndexedDB v2, không nâng schema. Thông báo kết quả từng file, EPUB và các định dạng chưa có adapter báo chưa hỗ trợ, không tạo hồ sơ giả.

Node unit 60/60 (54 trước + 6 ca mới); build thành công. Browser chưa chạy được do thiếu Chromium, tải Playwright Chromium bị 403, nên chưa nghiệm thu IndexedDB thật/đọc lại UI/offline, desktop/mobile. Xem [P5.1 kết quả và giới hạn](review/cloud/KEYV_P5_1_INGEST.md). Mốc tiếp theo: chạy gate browser P5.1, rồi adapter EPUB P5.2; chưa chuyển P6, chưa merge/deploy. Chưa đủ phạm vi P5.

## 20/12/2026 · Chốt KVB và Engine đa định dạng, sửa lộ trình P5–P9

Chủ dự án đồng ý: KeyV dùng KVB làm chuẩn tối ưu nội bộ nhưng mọi định dạng khác đều được hỗ trợ theo lộ trình. Engine tự động ưu tiên bảo toàn rồi chuẩn hóa an toàn, không bắt người dùng chuyển đổi file; giữ nguồn, định danh ấn bản/phiên bản và tài nguyên. Tách mô hình dữ liệu nội bộ khỏi tệp KVB v1 JSONL; giữ tương thích ngược, gói KVB phát hành tùy chọn sau này. Spedit độc lập, chỉ là một nguồn nhập khả dĩ. Không tự sửa chính tả, xóa mục lục nhúng hoặc biên tập nội dung khi nhập. Chú thích, mục lục đa cấp, liên kết, ảnh, CSS/font, thơ, bảng và bố cục cố định có tiêu chí bảo toàn.

P5 xây nền Engine và nhập ebook văn bản thật, P6 truyện tranh, P7 PDF/fixed-layout và mở rộng tương thích, P8A KeyV Editor riêng để hoàn thiện ấn bản, P8B kho sách chung, P9 nguồn/đồng bộ tùy chọn. KeyV Editor dùng chung Engine/Reader, chỉnh bản làm việc có phiên bản, kiểm tra và xuất ấn bản; không phải quy trình bắt buộc khi thêm sách cá nhân. Tham chiếu video nhập cục bộ/Drive, chú thích trong ảnh và LaziBook Editor Windows, chưa kiểm chứng nội bộ của LaziBook.

Đọc [lộ trình cập nhật](review/cloud/KEYV_ROADMAP_P5_PLUS.md) và [bàn giao P5 cập nhật](review/cloud/KEYV_P5_HANDOFF.md). Bước tiếp P5.1 kiểm kê KVB/IndexedDB, đường nhập thực, mốc đọc và hợp đồng adapter. Mã 4H v8/main không đổi; chỉ cập nhật tài liệu trên `codex/keyv-p5`, chưa thực thi tính năng, chưa chạy test/build, chưa merge/deploy. Các mục dưới là lịch sử, phạm vi cũ được thay bởi lộ trình mới.

## 19/12/2026 · Kết thúc 4H, chuyển sang P5

Chủ dự án đã xem bản 4H Sequoia v8 và phản hồi “Khá ổn rồi, em cập nhật tiến độ đi. Chúng ta nên chuyển sang phiên 5, có lẽ đợi các tính năng ghép đủ lại mới có thể có cái nhìn toàn cảnh nhất.” Ghi nhận chấp nhận UI v8 ở mức đủ để chuyển phiên. Không tiếp tục vòng chỉnh thẩm mỹ 4H riêng; giữ các điểm còn cần theo dõi để nghiệm thu lại trong sản phẩm tích hợp. Không hiểu đây là xác nhận toàn bộ kiểm thử thực tế đã hoàn tất.

Mốc mã được duyệt là `91e3372`, tài liệu và kiểm chứng tại `0332212` trên `codex/keyv-4h-sequoia`. Bản HTML `KeyV-4H-Sequoia-v8.html` có SHA-256 `5110cd40ab069cfca457a8411639147ad23ed3b3d9ed31932c879d4a11720e51`. Bắt đầu P5 trên nhánh `codex/keyv-p5` tách từ mốc chốt 4H này. Chủ dự án sau đó đã yêu cầu đưa 4H lên main. Đã hợp nhất fast-forward từ `8827d2d` đến mốc bàn giao `402e2e7`; chưa triển khai hosting. Các mốc bên dưới là lịch sử.

Đọc [kế hoạch P5 đến P9](review/cloud/KEYV_ROADMAP_P5_PLUS.md) và [điểm bắt đầu P5](review/cloud/KEYV_P5_HANDOFF.md). Ưu tiên P5.1: kiểm kê IndexedDB v2 và đường nhập KVB thực, theo dõi tính toàn vẹn của mốc ký tự khi mở lại ngoại tuyến. Đây là mốc chuyển phiên, chưa thực thi tính năng P5.

## 19/12/2026 · 4H Sequoia v8 chờ nghiệm thu

Tiếp tục trên `codex/keyv-4h-sequoia`, mã v8 `91e3372` kế thừa v7 `0565f3c`. Đọc [bàn giao v8](review/cloud/KEYV_4H_SEQUOIA_V8.md). Chưa duyệt UI, chưa merge main, chưa triển khai hoặc mở P5. Các hướng dẫn v7 và cũ hơn bên dưới ghi lại lịch sử. Không chép ZIP v7 đè lên v8.

Anh chưa hài lòng với header sáng, nhận thấy trang chủ khựng, nền trắng cắt qua nếp gấp tại đầu trang và popup thiếu chuyển động. V8 thử giữ trời liền mạch, nền toolbar hiện dần, phân biệt tìm toàn cục với lọc kho. Thông tin in thuộc từng mặt giấy. Khi đóng popup phải trả phím ngay, kể cả khi hình ảnh còn đang mờ đi. Không đổi mốc ký tự, mặc định đọc theo sách, trình tự mặt trắng và trang tên hay cách chuyển chương có chủ đích. Giữ hướng Sequoia 15.

## 19/12/2026 · 4H Sequoia v7 đang chờ nghiệm thu

Tiếp tục từ đầu nhánh `codex/keyv-4h-sequoia` trong `gitvcloudd/KeyV`. Mã v5 đến v7 đã tích hợp trên nhánh này. Đọc [bàn giao v7](review/cloud/KEYV_4H_SEQUOIA_V7.md) và [gói bàn giao gốc](review/cloud/KeyV_4H_v7_Ban_giao.zip) nếu cần phục hồi từ v4. Ưu tiên tài liệu trong nhánh hiện tại. Không chép đè gói ZIP lên nhánh.

Giữ mặt trong bìa trắng, kế tiếp là trang tên rồi giới thiệu nếu có. Lăn dọc mặc định cuộn trang chủ. Lăn ngang hoặc Shift cùng con lăn để đổi sách. Đọc thử lấy vị trí mặt bìa đang chọn, đọc tiếp giữ mốc. Chỉ một lớp số trang đứng yên trong lúc giấy di chuyển. Tôn trọng giảm chuyển động.

## 19/12/2026 · 4H Sequoia v6 đang chờ nghiệm thu

Đọc [bản v6](review/cloud/KEYV_4H_SEQUOIA_V6.md). Lăn dọc trên kệ mặc định cuộn trang. Dùng Shift hoặc lăn ngang để đổi sách. Thanh điều hướng desktop mới đã bỏ cụm giữa, giữ điều hướng dưới cho mobile. Giữ main và chờ duyệt 4H trước khi mở P5.

## 18/12/2026 · 4H Sequoia v5 chờ nghiệm thu

Đọc [bàn giao và cách kiểm tra v5](review/cloud/KEYV_4H_SEQUOIA_V5.md). Giữ mặt trong bìa trắng, đề xuất tên sách trước giới thiệu. Đã bổ sung cuộn dọc hai chiều và nút ở đầu, cuối phần, chỉnh hình dạng công cụ và sửa nền dừng khi rê chuột. Bến tàu mùa gió là bản thử tách riêng. Chưa duyệt UI, chưa mở P5. Các mục cũ là lịch sử.

## 18/12/2026 · Sequoia v4 chờ duyệt

Đọc [đối chiếu và bàn giao v4](review/cloud/KEYV_4H_SEQUOIA_V4.md). Giữ mặt trái trống ở khổ đôi, trả đúng tờ giấy khi lật ngược, tách cú cuộn chạm đáy và cú chuyển chương. Đã chỉnh công cụ nền sáng, dấu chọn sách và lịch vẽ nền. Kiểm tra A57, bàn rê và cảm giác cửa sổ macOS 15. Chưa duyệt UI, chưa mở P5, không merge hay deploy. Các mốc trước giữ làm lịch sử.

## 18/12/2026 · Sequoia v3 đã có bản thử, chờ nghiệm thu 4H

Đọc [bản thử, số đo và kiểm chứng v3](review/cloud/KEYV_4H_SEQUOIA_V3.md). Trên codex/keyv-4h-sequoia đã sửa lịch vẽ nền, giao diện, hồ sơ, Aa, mục lục, độ cong bìa mềm và bóng giấy. Kiểm tra lại cuộn kệ, cảm giác lật và A57 thật. Chưa duyệt UI, chưa mở P5, main không đổi. Mốc trước phía dưới giữ làm lịch sử.


## 18/12/2026 · Kế hoạch hợp nhất sau P4, chờ duyệt

Đọc [kế hoạch P5 đến P9](review/cloud/KEYV_ROADMAP_P5_PLUS.md) khi lập lịch hoặc giao việc. Đề xuất đưa quản lý tủ cục bộ và kiểm chứng sao lưu vào P5, hoàn tất bản đọc ngoại tuyến đa định dạng ở P7, tách kho trực tuyến P8 và Drive tùy chọn P9. Việc hiện tại vẫn là 4H Sequoia v3, chưa thực thi v3, chưa nghiệm thu 4H hay mở P5. Chỉ cập nhật tài liệu.

## 18/12/2026 · Tư liệu LaziBook PC đủ cho v3

Đã xem video desktop 16-07-18 và ba bản bổ sung về bìa, đọc và cài đặt. Đọc [chỉ mục video, timecode và hướng sửa v3](review/cloud/KEYV_LAZIBOOK_REFERENCE.md) trước khi mở video. Bản gốc còn ở Library; clip rút gọn giữ 60 fps nằm trên nhánh tư liệu riêng codex/keyv-lazibook-reference, không merge. Ưu tiên hiệu năng, header sáng/tối, hệ điều khiển chung, bảng Aa/mục lục thấp giữa desktop, lật hai chiều và phân biệt bìa cứng/mềm. Chưa thực thi v3, chưa nghiệm thu 4H, không đổi main. Chờ lượt sửa tiếp theo theo chỉ đạo của chủ dự án.

## 18/12/2026 · Phản hồi v2 trên desktop · chờ video PC

Mã v2 tại 4084a4d. Người dùng báo khựng/FPS thấp khi lia chuột, logo không cần nền trắng, cụm công cụ sáng chưa đẹp, bóng gáy/mép giấy quá mạnh, chưa rõ hiệu ứng hai loại bìa và bố cục Aa/mục lục desktop chưa đạt Sequoia. Đọc [phản hồi và chuẩn bị đối chiếu PC](review/cloud/KEYV_SEQUOIA_DEMO.md#phản-hồi-thực-tế-v2-và-chuẩn-bị-đối-chiếu-lazibook-pc). Ưu tiên kiểm chứng hiệu năng; chờ video PC cho đối chiếu bố cục phòng đọc. Chưa sửa mã hay tạo v3. Main và phạm vi sản phẩm giữ nguyên.

## 18/12/2026 · Sequoia v2 · chờ thử trên thiết bị thật

Tiếp tục trên codex/keyv-4h-sequoia từ 60a3dc8. Đổi điều hướng thành Trang chủ, Kho sách, Nguồn & Tệp. Người dùng thấy khó chịu khi lật giấy ở v1. Đọc [đối chiếu video và kiểm thử v2](review/cloud/KEYV_SEQUOIA_DEMO.md#v2) trước khi chỉnh tiếp. Chưa nghiệm thu 4H hay hợp nhất.

## 18/12/2026 · Bản thử Sequoia trên nhánh riêng

Người dùng đã giao trực tiếp làm demo bằng mã sản phẩm trên `codex/keyv-4h-sequoia`, tách từ `41167f4`. Xem [bản thử và kiểm chứng](review/cloud/KEYV_SEQUOIA_DEMO.md). Mốc nghiên cứu bên dưới là lịch sử. Chờ phản hồi trên thiết bị thật. Chưa nghiệm thu 4H, chưa sang Phiên 5, chưa merge hay deploy.

## 18/12/2026 · macOS Sequoia 15 là hướng duy nhất

- Chủ dự án chốt Sequoia 15, dừng Material 3, Minimalism, hướng kết hợp và Liquid Glass. Xem [Định hướng Sequoia](review/cloud/KEYV_SEQUOIA.md). Ưu tiên sự gọn gàng, giữ phong cảnh liền mạch, tránh khối trắng đặc cố định. Chưa duyệt chi tiết hay giao demo.
- Thanh dưới điện thoại giữ cùng vị trí trên Kệ sách, Kho sách và Nguồn. Không che nội dung hoặc nhận nhầm thao tác.
- Điện thoại dọc dùng phương án A. Màn đầu dành trọn cho trình diễn kệ B, điều hướng dưới nhóm thao tác, Tủ sách bắt đầu khi cuộn. Không để điều hướng nhận chạm thay nội dung. Giữ khả năng cuộn khi màn quá thấp hoặc phóng chữ. Desktop có thể hé Tủ sách là đề xuất còn mở.
- Khi đang đọc, công cụ có thể ẩn. Khi người đọc chủ động mở cài đặt, ưu tiên tiện dụng. Giữ các tùy chọn thường dùng dễ thấy, dễ chỉnh liên tiếp và quan sát kết quả. Giảm chi tiết trang trí không được làm tăng số bước hoặc giấu lựa chọn cần thiết.
- Chủ dự án phản ánh lật trái sang phải và phải sang trái cho cảm giác khác nhau, muốn nhất quán như LaziBook. So độ cong, nhịp, bóng, thao tác ngắt và hoàn tất theo cả hai chiều. Chưa chẩn đoán hoặc sửa. Bảo toàn vị trí đọc, dữ liệu và quyền.

## 17/12/2026 · Sau khi người dùng thử 4H

Đã nhận sáu ảnh và video, có [đối chiếu và phản biện đầy đủ](review/cloud/KEYV_4H_FEEDBACK.md). Bản thử `11327b7` chưa được duyệt. Chưa sửa sản phẩm sau đánh giá. Tiếp tục trên `codex/keyv-4h-library`. Chỉ bàn phương án khi được yêu cầu. Giữ kệ B, thanh giờ, bìa mặc định bằng mã, phòng đọc và các quyết định dữ liệu, quyền hạn.

- Điện thoại có lỗi chạm nhầm trang ở đầu Tủ sách. Cùng chiều rộng, thay chiều cao có thể chuyển vùng che từ Hiển thị sang hàng lọc. Chưa có lý do thu nhỏ toàn bộ kệ. Hồ sơ lệch cụm tác giả trên điện thoại, lệch khoảng cách dọc trên máy tính.
- Phân biệt tủ cá nhân, kho để duyệt và nguồn nhập. Tên Kho sách, cách dùng thẻ sáng, bìa rời, hàng ngang và nhu cầu thêm trang vẫn đang bàn. Không tự thêm tab hoặc nhân đôi kệ. Giữ kính cho điều khiển, ưu tiên dễ đọc ở bìa và chữ.
- Đổi trực tiếp thể loại và đóng hồ sơ đang hoạt động. Qua Nguồn rồi quay lại mất vị trí, từ khóa, lọc và thứ tự. Khả năng tìm thấy nút thuộc đánh giá giao diện. Ghi nhớ trạng thái giữa trang, phân nhóm kho thật và điều hướng danh mục ghi lại cho Phiên 8. Nhập tệp, truyện tranh, PDF, Drive vẫn lần lượt ở Phiên 5, 6, 7, 9.

## 16/12/2026 · Thử nghiệm Kho sách và Nguồn & Tệp

Ở [nhánh thử 4H](review/cloud/KEYV_4H_LIBRARY.md), Kho sách là tên thử cho Khám phá. Tủ sách vẫn dành cho các ấn bản đã lưu. Sáu hồ sơ mẫu cho phép thử tìm, lọc và sắp xếp tại máy. Lưu hồ sơ không tải chương. Không thông báo đã kết nối Drive hoặc đã sao lưu nội dung chương. Giữ kính cho điều khiển và độ tương phản cho bìa, chữ. Đợi phản hồi trước khi chốt tên, bố cục hoặc hợp nhất. Không thay đổi phạm vi các phiên nhập sách, kho trực tuyến và đồng bộ.

## 16/12/2026 · Kệ B là mặc định

Chủ dự án đã duyệt hợp nhất hướng B và ánh sáng theo giờ máy vào main. Giữ tối đa 10 cuốn, xoay vòng và căn cuốn chọn vào giữa. Tên một dòng, không quầng sáng, không ruy băng. Hệ bìa và phong cảnh hiện có bằng mã. Lối vào phòng đọc, hồ sơ và mốc lưu không đổi. Bản so sánh A/B chỉ còn dùng để đối chiếu. Không quay lại kệ cũ trong bản dựng thường. Các quy tắc đề cử, xếp theo phút đọc và tự chọn sách vẫn là phần việc sau.

## 16/12/2026 · Chọn B và đơn giản hóa ánh sáng

Giữ cuộn vòng và đưa cuốn chọn về tâm. Kệ trên bản thử mới tối đa 10 cuốn. Không gắn ruy băng, tiến độ có trong hồ sơ. Dùng một thanh kéo ghi giờ ở từng nấc, mặc định theo đồng hồ thiết bị. Bảo toàn lựa chọn thủ công đã lưu. Giữ nền và bìa bằng mã của KeyV. [Bàn giao](review/cloud/KEYV_HOME_LIGHT.md). Chưa triển khai xếp theo phút đọc, tự chọn thành viên của kệ hoặc cơ chế đề cử ngẫu nhiên.

## 16/12/2026 · Mẫu kệ tách riêng để đánh giá

Chủ dự án đã cho phép làm mẫu sau vòng nghiên cứu. [A Hàng thẳng và B Chiều sâu](review/cloud/KEYV_SHELF_AB.md) dùng cùng sách, bìa và nền KeyV. B mở đầu để tiện so sánh, chưa được chọn làm giao diện mặc định. Khi đổi cuốn, dành chỗ cho toàn bộ bề ngang đang xoay, kể cả khi đảo chiều. Giữ thao tác kéo khi trình duyệt chuyển quyền nhận cử chỉ từ nút sang hàng sách. Không đổi trang Khám phá, tủ bên dưới, phòng đọc hoặc quy tắc lưu tiến độ. Không sinh tranh mới.

## 16/12/2026 · Chốt phạm vi sau khi xem kế hoạch

Chủ dự án giữ bố cục chức năng hiện có. Khám phá và phần trưng bày sách phía dưới đã đảm nhiệm việc duyệt thư viện. Chỉ nghiên cứu cách làm kệ phía trên hấp dẫn và có bản sắc riêng. Giữ chất lượng trình bày, trải nghiệm đọc theo LaziBook và học cách tương tác trực quan với sách của Khoaverse. [Vòng hai](review/cloud/KEYV_SHELF_STUDY.md) thay cho đề xuất so ba cấu trúc trang. Ý tưởng hé bìa, nhịp xoay, độ sâu và cách dựng hình đều đang ở mức đề xuất.

## 16/12/2026 · Nghiên cứu trang chủ

Giữ LaziBook làm tham chiếu hành vi phòng đọc. Trang chủ cần nghiên cứu và so sánh luồng sử dụng trước khi quyết định hướng thiết kế. Không sinh tranh AI cho nền hoặc bìa. Tái sử dụng bìa do KeyV dựng khi chưa có bìa người dùng, có thể thử bìa chữ theo thể loại. Giữ Liquid Glass ở điều khiển. Three.js là lựa chọn để đánh giá khi có nhu cầu cụ thể. [Bằng chứng và số đo](review/cloud/KEYV_HOME_RESEARCH.md) · [Kế hoạch và điều kiện so sánh](review/cloud/KEYV_HOME_PLAN.md). Chưa duyệt phương án hay triển khai lại trang chủ.

## 15/12/2026 · Kệ sách sát gáy trên điện thoại

Vòng hai trên `codex/keyv-physical-shelf` xử lý phản hồi Android về khoảng hở giữa các sách. Bề rộng khe đi theo độ dày từng gáy, với vùng chạm tối thiểu 24 px. Giữ tay nhấc nhẹ gáy, thả tay để chọn. Vuốt ngang vẫn cuộn kệ bằng trình duyệt và hủy trạng thái nhấc. [Bàn giao và kiểm thử](review/cloud/KEYV_R4_PHYSICAL_SHELF.md#vòng-hai-trên-điện-thoại). Chờ chủ dự án thử trên Android thật.

## 15/12/2026 · Bản thử hình khối kệ sách

Nhánh `codex/keyv-physical-shelf` tách tại `4406641` để thử riêng kệ trang chủ. Sách trên kệ và trên giá dùng cùng mô hình sáu mặt, với độ dày theo kiểu đóng bìa và một mẩu ảnh bìa trên gáy. Chọn sách rút ra rồi mới xoay. Trên điện thoại, vuốt ngang để duyệt kệ. Khi đã chọn, cất sách về đúng vị trí ban đầu. Xem [biên bản](review/cloud/KEYV_R4_PHYSICAL_SHELF.md).

## 15/12/2026 · Đầu trang và điều hướng cuộn dọc

Đầu trang một trang căn phải cụm tên chương và số trang. Cụm này giữ nguyên vị trí khi bật công cụ. Nút mục lục có thể che số trang trong lúc hiện. Trong Cuộn dọc, nút quyển sách dưới nút thoát dẫn từ nội dung về giới thiệu, về bìa rồi mở lại giới thiệu. Trở lại thân sách giữ đúng mốc chữ. Cuộn vẫn nằm trong chương. Xem [biên bản](review/cloud/KEYV_R4_LAZIBOOK_FOLLOWUP.md#phản-hồi-trên-android).

## Tiếp nối đối chiếu LaziBook · 15/12/2026

Mốc làm việc tại `codex/keyv-r4-lazibook-followup` từ main `fce5d88`. Esc giữ trang và đổi trạng thái công cụ sau khi ưu tiên lớp trên. Nhãn in dùng cùng nguồn ở giấy, thanh trang và mục lục. Space lật khi vùng đọc phân trang có tiêu điểm. Bản ghi thứ tự và nguồn dữ liệu v2 được giữ. Chỉ chỉnh đầu mục thừa của mẫu Kiếm Lai nguyên trạng. Xem [kiểm thử, ảnh và giới hạn](review/cloud/KEYV_R4_LAZIBOOK_FOLLOWUP.md).

## Đối chiếu LaziBook sau khi đưa R4 lên main

[bàn giao đối chiếu KeyV và LaziBook](review/cloud/KEYV_R4_LAZIBOOK_HANDOFF.md) lưu trạng thái và bước tái hiện. Ưu tiên Esc và nhãn chương. Giữ mặc định phân trang/lật giấy, thao tác chuyển chương có chủ đích trong cuộn và bố cục công cụ desktop đã chốt. So luồng mở sách bằng EPUB có cấu trúc tương đương. Các phát hiện về Android thật vẫn chờ kiểm tra.

## Mốc phiên 4 trên main

Nguồn tiếp tục là `main` tại mốc mã `edbdb80`. Xem [ghi chép phiên 4](KEYV_R4_MAIN.md) để biết phạm vi, kết quả kiểm thử và việc còn mở. Các ghi chép bên dưới mô tả từng mốc lịch sử.

## Bìa kệ sách, Trượt và mục lục · 15/12/2026

Đã tái hiện lỗi trong video 20340 khi giữ ngón tay giữa cú vuốt ở chế độ desktop dọc. Khung cắt phải đứng yên, chỉ dịch chuyển dải chứa hai trang. Kiểm tra cả lúc đang kéo, vì khi thả tay ảnh cuối có thể đúng dù lúc kéo bị lặp trang giới thiệu. Kiểm thử ở tests/browser/slideGlass.spec.cjs.

Theo ảnh 20338, giới hạn rãnh gáy theo tỷ lệ bìa, tránh đè lên chữ. Nhãn số tập của bộ đặt dưới tên tác giả ngoài bìa. Không lặp số tập trên bìa truyện tranh. Mục lục, tìm kiếm và dấu trang dùng cùng chất liệu với Aa. Giữ thanh chọn, ô nhập và kết quả đầu trong vùng nhìn thấy khi bàn phím mở ngang. Không thay đổi dữ liệu sách, mốc đọc hoặc mặc định theo sách. Phiên 4 chờ chủ dự án duyệt UI.


## Mặc định theo từng sách · 15/12/2026

Mặc định cho sách mới trên cả điện thoại và desktop là phân trang tự động, giả lập sách, Lật giấy. Lưu mode, pageMode, motion, frame theo bookId trong keyv.reader.book.v1 trên cùng nguồn lưu trữ. Màu và phông vẫn dùng chung. Cụm nút điện thoại mở từ dấu cộng, giữ khi lật và đóng Aa, thu lại khi tắt toàn bộ công cụ. Lần hiện tiếp theo bắt đầu gọn. Không đặt hẹn giờ tự đóng. Giữ thanh công cụ trực tiếp trên desktop.


## Cử chỉ và cuộn dọc · 15/12/2026

Dùng một cụm điều khiển xuyên suốt cho bìa, trang giới thiệu và nội dung, kể cả chế độ Cuộn dọc. Trên điện thoại, mở + rồi bàn tay để thay đổi vùng chạm. Tách chạm theo vùng và vuốt theo hướng. Cho phép vuốt rõ từ giữa ở cả ba kiểu chuyển trang, ưu tiên nhận kéo giấy sát mép. Giữ cuộn trong chương và điều hướng chủ động. Kiểm tra vùng nhận thao tác trên cả màn hình ngang thấp và desktop. Xem bằng chứng và giới hạn ở đầu START_HERE.md.



## Lật theo góc, kính và tối hệ thống · 15/12/2026

- Vùng lật tăng từ 15%/56 px lên 23%/100 px. Mép tự do cong theo góc và giấy yên khi vuốt ở giữa. Chuyển động thuận/ngược dựng riêng theo cạnh đang lật. Giữ nhịp 620 ms và tùy chọn giảm chuyển động.
- Kính của nút và popup dùng viền phản sáng, lọc nền cục bộ và nền dự phòng. Khi giảm độ trong theo hệ thống, giữ nền đặc rõ. Icon dùng hộp cố định.
- Tự động lưu biến thể sáng/tối riêng và theo màu hệ thống. Chọn mẫu giấy trong Tự động vẫn ở Tự động. Giữ nguyên lựa chọn rõ Sáng/Tối và cấu trúc dữ liệu.
- Build và ảnh có ở đầu START_HERE.md. Chưa xác nhận cảm giác lật, hiệu năng lọc kính và Tiết kiệm pin trên Android thật.


## Tinh chỉnh sau video Android 02:08 · 15/12/2026

- Trạng thái hover lưu sau chạm làm nút mở rộng lẫn vào bìa. Nút này dùng nền kính trung tính rõ màu; khung Aa giữ nguyên khi đổi tab.
- Khung tạm của số trang dùng hình học ở trang thật. Vùng lật là dải sát mép, giữa trang vẫn gọi/thu công cụ bằng chạm. Một lượt lật trọn dùng 620 ms, tay kéo trực tiếp vẫn điều khiển tiến độ. Giữ hướng điều khiển và luồng cuộn dọc.
- Ảnh trước/sau và điều kiện kiểm thử ở đầu START_HERE.md. Chưa kiểm chứng bản sửa trên Android thật.


## Đồng nhất công cụ phân trang · 15/12/2026

- Video và ảnh của chủ dự án cho thấy các nút đổi hẳn bố cục khi KeyV đi từ bìa vào chương. Nhánh hiện dùng một nhóm công cụ chung cho ba mặt sách trên điện thoại và giữ vị trí các nút chính ở desktop. Nhóm mở rộng giữ trạng thái trong lúc lật. Cuộn dọc giữ cách dùng cũ.
- Lần đầu phân trang trên điện thoại, hiện nhóm cơ bản và để nhóm mở rộng đóng. Dùng chạm giữa hoặc F2 để ẩn/hiện, mép/vuốt và phím để lật. Chỉ sách có dữ liệu thật hiện nút Dấu trang. Kết quả tìm kiếm từ bìa hoặc giới thiệu vẫn có điểm quay về đúng pha ban đầu.
- Dữ liệu và mốc vị trí dùng schema v2. Ảnh và kết quả từng nền tảng có trong mục đầu của START_HERE.md. Chưa kiểm tra trên Android thật.


## Nguồn và trạng thái

- Nhánh bàn giao trước khi cập nhật main là `codex/keyv-r4-paper-glass`. Nguồn `src/` nối tiếp bản R4 đầu vào tại `89d40cc` trên `codex/keyv-r4-cloud-handoff-20261214`. Xem [START_HERE.md](START_HERE.md) để lấy mốc mã, kết quả hiện hành và việc mở.
- main tại aaa7bb7 là mốc trước bàn giao; nhánh Dot 4B/4F và tài liệu cũ không phải nguồn tiếp tục.
- Bản R4 đầu vào build `28e9203708c148770d00335f` qua 50 đơn vị, 113 Edge file, 113 Chrome HTTP và 2 PWA trên Windows. UI chưa được duyệt. Chưa kiểm tra bản hiện hành trên Android thật, chưa deploy.
- Bàn giao đầy đủ ở CLOUD_HANDOFF.md. Lịch sử nguyên văn trước dọn ở review/history/LOCAL_MEMORY_PRE_CLOUD.md.

## Những quyết định phải giữ

- Kế thừa HTML cũ và tham chiếu LaziBook về cách dùng; visual được sáng tạo nhưng vị trí, tương quan và hành vi đã chốt phải giữ.
- Desktop/mobile tối ưu đồng thời. Công cụ ẩn không ăn diện tích giấy; không kéo khổ trên điện thoại. Trang giới thiệu không tự hiện toolbar.
- Lần đầu từ bìa, đọc tiếp vào đúng mốc hợp lệ kể cả 0%. Preview không ghi tiến độ thật. Dữ liệu v2 và mốc ký tự phải an toàn qua reflow, đổi hướng, đóng/mở, tìm kiếm.
- Cùng canvas bìa–giới thiệu–nội dung, chuyển động nhẹ; cứng quay cánh, mềm cong. Không thêm nút bỏ qua để né lỗi.
- Điều khiển Liquid Glass có nền trung tính, nhận nhẹ sắc của giấy hiện tại. Chế độ giảm độ trong dùng nền rõ, không lọc cảnh phía sau.
- Bảng Trình bày dùng danh sách 15 phông của `references/KeyV-legacy-3.html`, tiếp sau là Georgia và Times New Roman từ R4. 14 họ có bản nhúng Latin và tiếng Việt. Palatino dùng phông máy hoặc Georgia/serif dự phòng.
- Mặc định R4 giãn dòng 1,60, cách đoạn .25 em, cỡ 19 px; giá trị đã lưu thắng mặc định.
- Local-first, đủ dùng miễn phí; tài khoản/sync kho người dùng chưa được xây. Không thêm backend trả phí.
- Notebook để sau, bỏ audio/TTS, KeyV Editor và SPEDIT là công việc/chat tương lai.

## Vòng chỉnh khổ sách, mép trang và kính · Cloud · 14/12/2026

- Nhánh `codex/keyv-r4-paper-glass` từ R4 `89d40cc`. Trên desktop, dải mép nhô ra ngoài mặt giấy và dày theo số trang đã đọc. Ở 1707×944, mặt giấy vẫn rộng 1.402 px và dải mép bên phải đầu chương khoảng 29 px. Ở 390×670, mặt giấy giữ bề ngang khoảng 376 px, giảm chiều cao từ 656 xuống 616 px. Khoảng thở dọc áp dụng cho sách vật lý trên màn hình dọc từ 375×600 trở lên. Màn hình nhỏ hơn giữ khoảng đệm cũ. Bìa, trang giới thiệu và nội dung dùng chung khổ. Khoảng hở dùng cho chuyển động bìa trừ vùng an toàn của hệ thống.
- Trắng dịu dùng `#FCFCFB` trên nền xám đá ấm. Thanh công cụ và popup lấy sắc nhẹ từ giấy. Chromium áp dụng khúc xạ tại mép bằng bộ lọc SVG trên cảnh web phía sau, có nền rõ cho chế độ giảm độ trong và hiệu ứng làm mờ cho trình duyệt chỉ hỗ trợ blur.
- Đối chiếu cùng chương Biên giới Khoa học, chữ Literata 19 px, trên Chromium Cloud. Bản HTML và ảnh trước/sau ở `/workspace/scratch/keyv-r4-paper-glass`. Màn hình điện thoại là mô phỏng. Chờ duyệt giao diện và kiểm tra trên thiết bị thật.
- Build Cloud `981a51bdc922e8abd9ad9ddb`, 50 unit test, 11 ca hồi quy HTML và 2 ca PWA đạt. Bộ HTTP đạt 112/114 trong lượt ba worker. Hai ca chạm thời hạn 30 giây về WebGL trang chủ và đọc tiếp sau xoay đều đạt khi chạy riêng, với thời gian 15,7 và 14,8 giây. Đã mở chính tệp bàn giao trong phiên Chromium ngắt mạng, qua bìa, trang giới thiệu và nội dung, thử toàn màn hình, đổi giấy và đóng cài đặt trả tiêu điểm về Aa.
- Thay đổi màu và hình học hiển thị dùng cấu hình hiện có, không cần chuyển đổi dữ liệu. Mốc quay lui là `89d40cc` trên nhánh bàn giao R4.

## Sửa bốn điểm sau video Chrome Android · 14/12/2026

- Từ `8cf2b02` trên nhánh `codex/keyv-r4-paper-glass`. Ở Chromium mô phỏng touch desktop 980×390, tâm dock ngang từ x=230 thành x=490. Bảng Trình bày tận dụng hai cột khi đủ rộng và giữ vùng cuộn trong popup, kể cả khi xoay lúc đang mở.
- Đo cùng tựa Tam Thể tại 390×670. Trước sửa, tiêu đề và tóm tắt dịch 10,5 px dọc giữa khung mở bìa và khung mở xong. Bản sửa đặt chung lề trang giới thiệu cho mặt thật và mặt lật, giữ vị trí qua cả hai hướng. Nạp trước ký tự Literata của trang tên và giữ độ cuộn của trang giới thiệu khi dựng bản sao.
- Trắng dịu đổi thành `#FCFCFC`, bàn và kính mặc định dùng xám/trắng trung tính. Kính vẫn nhận sắc của giấy có màu. Khôi phục tên, thứ tự và các phông nhúng theo HTML cũ, dùng cùng bản Fontsource 5.1.0. Giấy, cỡ chữ, độ giãn dòng và lựa chọn phông đã lưu tiếp tục đi qua cấu hình hiện có. HTML độc lập khoảng 5,9 MiB sau khi nhúng thêm phông.
- Hai ca hồi quy mới tái hiện lỗi trên bản trước và đạt trên bản sửa. Build Cloud `cb519d71096e0b675bf20fb9`, 50 unit test, 19 ca HTML, 27 ca HTTP và 2 ca PWA đạt. Kiểm tra tệp bàn giao khi ngắt mạng, gồm xoay lúc mở bảng cài đặt và nạp Source Serif 4 tiếng Việt. HTML và ảnh đối chiếu ở `/workspace/scratch/keyv-r4-reader-fixes`. Video do người dùng cung cấp ghi trên Android, bản sửa mới được xác minh trên Chromium Cloud mô phỏng. Mốc quay lui là `8cf2b02`.

## Chiều sâu quyển sách · 14/12/2026

- Từ `9129810`. Đối chiếu ảnh LaziBook desktop/mobile do người dùng cung cấp với cùng đoạn Tam Thể trên hai bản KeyV. Rãnh gáy cũ có dải sáng đột ngột sát khe và bóng tiếp xúc đáy nhạt. Bản mới mô phỏng độ cong bằng dải chuyển sáng bất đối xứng quanh gáy, cho mép giấy khuất dưới tờ trên cùng, và đổ một bóng từ toàn bộ chồng giấy ra mặt bàn. Bản một trang có phần gáy trái. Giấy tối dùng vùng bóng riêng, không phủ ánh sáng trắng lên mặt giấy.
- Ở 1707×944, ảnh Trắng dịu có phần tối trong rãnh giảm từ khoảng 203 xuống 150 trên thang sáng 0–255. Khoảng sáng tăng dần từ vùng sát đáy ra mặt bàn. Tại 390×670, viền gáy hiện rõ phía trái trong khi chiều ngang mặt giấy vẫn khoảng 376 px. Hồi quy lấy mẫu ảnh render, kiểm tra kích thước trang và giữ mốc chữ qua lật, xoay và toàn màn hình.
- Hiệu ứng dùng CSS ở chế độ sách vật lý. Chế độ Trang phẳng giữ lề cũ và không nhận bóng của cuốn sách. Không có thay đổi dữ liệu hay cách phân trang. Mốc quay lui là `9129810`.
- Build `6cfac45e41d9bde068f1cdd1`: 50 unit test, 20 ca HTML, 28 ca HTTP và 2 ca PWA đạt. HTML độc lập đã được mở trong Chromium ngắt mạng và dùng chụp các mẫu Trắng dịu, Giấy cũ và Đêm than. HTML và ảnh đối chiếu ở `/workspace/scratch/keyv-r4-book-depth`. Ảnh LaziBook dùng tác phẩm khác và chỉ làm mốc hình khối, ánh sáng. Điện thoại KeyV trong ảnh là mô phỏng, chưa kiểm tra Android thật.

## Công việc tiếp theo

Theo danh sách việc mở trong [START_HERE.md](START_HERE.md). Hồ sơ đối chiếu chiều sâu nằm trong [ảnh trước/sau](review/cloud/images/keyv-r4-depth-comparison.jpg).

Nợ cần theo dõi: cascade CSS nhiều lớp, Android GPU chưa kiểm; paginator vẫn đo DOM/CSS columns mặc dù source/mốc lưu độc lập DOM. Chỉ hợp nhất khi có ảnh hồi quy, không viết lại vì khẩu hiệu 350 dòng.

## 23/12/2026 · Trình bày EPUB
Giữ nguyên spine, khóa chương, neo và nguồn. Chỉ bỏ trang ảnh đầu trong thứ tự đọc thông thường khi trùng ảnh bìa và có phần tiếp theo hợp lệ. Dàn trang thật và trang đo dùng chung nhận diện tiêu đề. Chữ mở đầu nằm cùng dòng với thân bài. Mục lục giữ đích con khi bỏ bìa và không ghép các neo khác nhau. Không đặt lại lựa chọn đầu hoặc chân trang của người đọc.

## 23/12/2026 · Tiêu chí bổ sung P5 theo phản hồi đọc EPUB thật

P5 chưa được nghiệm thu về trải nghiệm đọc. Người dùng xác nhận các vấn đề nổi bật: bìa lặp, phân loại trang đầu/cuối sách, mục lục nguồn chất lượng thấp, dàn chữ, chữ cái đầu, khoảng ngắt đoạn và khoảng nghỉ chuyển cảnh. Lấy ebook thật từ kho Drive đã cấp quyền để khảo sát đa dạng loại sách và nguồn đóng gói, không đưa ebook cá nhân lên GitHub. Đối chiếu ảnh cùng ấn bản khi có; không coi số test là bằng chứng chất lượng dàn trang.

- Nhận diện vai trò bằng metadata EPUB, nội dung thực và dấu hiệu tiêu đề. Phân biệt bìa, nhan đề, thông tin xuất bản, giới thiệu/lời tựa, phần/quyển/chương, tiểu mục, phân cảnh và đoạn văn. Bỏ qua trang bìa trùng đã xác nhận; giữ trang ảnh, trang thông tin và mọi nội dung chưa đủ căn cứ. Giữ spine, khóa, liên kết, mốc ký tự, file gốc.
- Mục lục ưu tiên cấu trúc và thứ bậc nav/NCX có đích hợp lệ; bổ sung phần bị bỏ sót từ nội dung/spine có căn cứ, ghi rõ nguồn bổ sung. Không tự đặt chương hoặc bẻ liên kết, không xóa nhãn gốc chưa giải quyết được. Giữ khả năng xem các phần theo thứ tự nguồn.
- Bố cục phân biệt nhan đề, trang xuất bản, tiêu đề phụ và thân bài. Chữ đầu lớn chỉ đặt ở đoạn văn phù hợp; tránh chồng ký tự, làm vỡ từ hoặc đổi dòng giữa bản đọc và mặt lật. Giữ ngắt dòng có nghĩa, đoạn riêng, ngắt cảnh, thơ, trích dẫn và ghi chú. Không chỉnh sửa văn bản gốc theo suy đoán.
- Hỗ trợ phong cách dàn trang theo từng cuốn sách (văn học cổ điển, tiểu thuyết hiện đại, phi hư cấu, truyện mạng là nhóm khởi đầu). Bộ phong cách gồm phông, chữ đầu, căn chữ, giãn dòng, cách đoạn/thụt đầu và trình bày tiêu đề. Chữ đầu màu accent là một lựa chọn, không ép mọi thể loại. Người đọc có thể tùy chỉnh; giữ mặc định/thiết lập cũ, không nhầm lựa chọn phong cách với sửa ebook. Tính năng biên tập nguồn thuộc P8A.
- Nghiệm thu ở desktop và Galaxy A57, cỡ 360/430 px; kiểm tra cuộn, phân trang, lật hai chiều, đổi phong cách/font/cỡ chữ, mục lục, quay về bìa và phục hồi đúng mốc. Tôn trọng cài đặt tiêu đề và số trang; mặc định cùng đầu phải trên chế độ một trang, nếu người đọc chuyển số xuống chân thì tiêu đề vẫn cùng lề chữ.

Đợt triển khai 1323055 đã qua 107 kiểm thử đơn vị, Quick 21/21 mỗi transport, Full 197/197 mỗi transport, PWA 2/2, 6 mẫu công khai; 6 mẫu EPUB riêng đối chiếu 6312 mốc không mất và một mẫu SVG phức tạp vẫn chưa hỗ trợ. Không nghiệm thu UI thay người dùng. Chi tiết và link HTML đúng phiên bản trong review/cloud/KEYV_P5_EPUB_PRESENTATION.md.

## 23/12/2026 · Quy tắc chuyển chế độ phòng đọc P5

- Cuộn dọc bắt buộc Trang phẳng, tắt hiệu ứng chuyển trang kể cả với thiết lập cũ lưu Khung sách/Lật giấy. Khóa nút Khung sách; ẩn nhóm hiệu ứng lật và lựa chọn bìa/cử chỉ phân trang. Cuộn dọc vẫn có đường về thông tin và bìa sách.
- Mỗi lần chuyển từ Cuộn dọc sang Phân trang, mặc định Khung sách. Trong Phân trang có thể chọn Trang phẳng và dùng Lật giấy, Trượt hoặc Tắt. Giữ lựa chọn hiệu ứng phân trang trước đó; không ghi đè thành Tắt khi cuộn dọc. Đổi số cột hoặc mở lại sách đang ở Phân trang không đặt lại khung đã chọn. Hiệu ứng phóng từ kệ tới bìa là hiệu ứng riêng, giữ như trước.
- Giữ mốc đọc và cài đặt khác. Áp dụng chung cho nút chọn chế độ trên thanh công cụ và trong bảng tùy chỉnh. Kiểm thử hồi quy yêu cầu trạng thái hiển thị, lựa chọn bị khóa, lưu theo sách và mở lại, không chỉ kiểm tra nút.

## 24/12/2026 · Tiêu chí P5 sau ảnh Tam Thể

Trang thông tin xuất bản/ebook cần có bố cục riêng, không thụt lề luân phiên giữa nhãn và giá trị. Phân biệt khoảng trắng lặp lại do cách xuất ebook với ngắt cảnh có nghĩa. Phần chữ đầu, tiêu đề, đoạn và mốc ký tự phải đồng nhất giữa bản đọc, bản đo và mặt giấy lật. Lật giấy cần có vùng cong theo vị trí chạm, đầu trang/chân trang in trên mặt giấy và di chuyển cùng mặt đó, không cố định phía trên lớp lật; mặt sau một trang thể hiện bóng chữ nhẹ của tờ hiện tại, không phải nội dung trang đích lặp lại. Gáy, viền, mép bìa cứng/bìa mềm phải nhìn khác rõ ngay trên sách import, giữ khổ và mốc đọc khi đổi kiểu. Giữ quyền lựa chọn Trang phẳng và hiệu ứng trên Phân trang; Cuộn dọc vẫn bắt buộc phẳng.

Mẫu Tam Thể lấy từ Drive riêng (không xác nhận cùng ấn bản ảnh) chạy prepareBook với DOM XML thay thế, 42 mục spine và SHA-256 nguồn khớp; nhận diện phần 2 gồm 32 block ngắn là thông tin, 38 mục có khoảng nghỉ lặp dày. Không đưa ebook, văn bản, ảnh hoặc ID nguồn vào GitHub. Không coi đây là kiểm thử trực quan.

## 24/12/2026 · Chốt định dạng EPUB theo sách và yêu cầu nhận diện (P5)

- Mặc định với EPUB là **Định dạng KeyV**. Trong chế độ này, KeyV nhận diện cấu trúc và mức độ biên tập của ebook: sách thuần chữ hoặc CSS tạp nham được dàn lại theo phong cách KeyV; các điểm nhấn thiết kế có chủ đích và có căn cứ (tiêu đề có nền/viền, chữ đầu lớn, trang nhan đề hoặc thông tin, hộp trích dẫn, hình minh họa, bảng, thơ, phân cách cảnh, căn chỉnh có ý nghĩa) được bảo toàn hoặc diễn giải tương đương khi phù hợp. Không tự đổi hẳn chế độ của sách theo phán đoán, không phân loại dựa vào tên nhóm làm sách, số dòng CSS hay tên class riêng một ấn bản. Sách nhiều hình/bố cục phức tạp cần có đường xem nguyên bản. Trường hợp không chắc, ưu tiên giữ thông tin và cấu trúc, không xóa hoặc tự sửa văn bản.
- Thêm mục **Sách này** hoặc nhóm cài đặt riêng cho sách trong phòng đọc, có lựa chọn Định dạng KeyV (mặc định) và Nguyên bản EPUB. Nguyên bản ưu tiên các kiểu trình bày an toàn có trong nguồn, không tự thêm tiêu đề, chữ đầu hoặc họa tiết KeyV; vẫn hỗ trợ kích thước màn hình, chế độ đọc và tương phản cần thiết. Lưu theo ID sách; đổi qua lại không phải nhập lại, không đổi sách khác, không thay tệp nguồn, không mất vị trí đọc theo nội dung, dấu trang, mục lục, liên kết và kết quả tìm kiếm. Tùy chỉnh font/giãn dòng/phong cách cá nhân trong KeyV giữ khả năng hoạt động. Không thêm audio/TTS.
- Năng lực nhận diện và chất lượng dàn trang KeyV là ưu tiên cao nhất. Đánh giá theo vai trò thật của nội dung (bìa, trang nhan đề, thông tin xuất bản, mục lục, tiêu đề/cấp chương, thân bài, ngắt cảnh, đối thoại, thơ, chú thích, hình, bảng). Chuẩn hóa kiểu lỗi như thụt lề lộn xộn, khoảng trắng do xuất file, chữ đầu đè chữ; giữ ngắt đoạn có nghĩa và trang có thiết kế riêng. Không biến mọi phần spine thành chương, không lặp bìa, không đổi nghĩa liên kết. Phong cách KeyV phải đủ đẹp với ebook thuần chữ và không phụ thuộc vào thiết kế gốc.
- Mẫu Tam Thể Yêu Kindle do chủ dự án gửi (khác ấn bản EFF kiểm trước đó): tiêu đề chương có nền xanh và chữ trắng, chữ đầu đen cỡ 5em thả nổi bên trái thực sự nằm trong CSS nguồn. Dùng làm ca đối chiếu bảo toàn điểm nhấn; thêm EPUB có CSS sơ sài/tạp nham và EPUB giàu hình/bố cục để đánh giá nhận diện. Không ghi ebook thật, ảnh riêng hay nội dung văn bản vào GitHub. Không kết luận qua test tổng hợp hoặc một mẫu duy nhất.
- Điều hướng nội bộ thống nhất “Về chỗ cũ” và “Đọc từ đây”. Quay về đúng vị trí/nguồn trước khi nhảy (mục lục trong EPUB, mục lục KeyV, liên kết, chú thích, tìm kiếm), kiểm chuỗi nhiều lần nhảy và không thay tiến độ chính khi chỉ xem tạm. Vuốt ngang trên liên kết/mục lục không được kích hoạt nhầm đích, vuốt dọc cuộn đúng; hủy click khi đã di chuyển, kể cả kéo rồi trả về; giữ thao tác chọn chữ và kích hoạt bàn phím.
- Ba hạng mục còn chưa đạt theo đánh giá người dùng: bảo toàn thiết kế EPUB/dàn trang, hiệu ứng lật giấy, giả lập bìa cứng/mềm. Đầu/chân trang phải lật cùng giấy, tiến/lùi nhất quán, vùng cong và bóng hợp lý, không khựng khi thả tay. Bìa cứng và mềm khác rõ ở gáy/viền/mép, màu có thể lấy từ bìa sách, lựa chọn lưu theo sách; giữ bố cục và mốc đọc. Giữ toàn bộ quy tắc phân trang và cuộn dọc ngày 23/12. Nghiệm thu thực tế trên mobile (Galaxy A57) và desktop, chưa coi P5 đạt.

- Phân nhóm cài đặt đã chốt: **Trang** giữ phong cách dàn trang và loại bìa (cứng/mềm), cùng các tùy chỉnh trình bày hiện có. **Sách này** đặt lựa chọn Định dạng KeyV (mặc định) / Nguyên bản EPUB và các tùy chọn riêng liên quan đến dữ liệu sách. Không chuyển phong cách dàn trang hoặc loại bìa sang Sách này; vị trí điều khiển không đổi quy tắc ghi nhớ theo từng sách.

## 25/12/2026 · UI và hình học bìa

Phản hồi độc giả về UI P5 chưa tích cực. Chủ dự án yêu cầu nghiên cứu LiquidGlassTabBars, xử lý header chìm vào cảnh nền, cải thiện hình học bìa/mặt cắt như chất lượng tham chiếu LaziBook/Khoaverse, giữ nguyên tỉ lệ bìa import và không cắt lẹm. Nghiên cứu và tiêu chí thử A/B/C ở [KEYV_P5_UI_RESEARCH.md](review/cloud/KEYV_P5_UI_RESEARCH.md). Chưa duyệt hướng UI mới, chưa triển khai mã. Giữ P5 Engine và quy tắc Trang/Sách này đã chốt.
