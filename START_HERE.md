# KeyV · Tiếp tục công việc trên Cloud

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

## 25/12/2026 · Nghiên cứu UI P5 và bìa

[KEYV_P5_UI_RESEARCH.md](review/cloud/KEYV_P5_UI_RESEARCH.md) ghi kết quả đối chiếu repo LiquidGlassTabBars, CSS KeyV, hình học bìa và Khoaverse, tiêu chí thử nghiệm UI trên nhánh riêng. Chưa thay mã hoặc nghiệm thu; tiếp tục các việc Engine P5 đã mở.

## 24/12/2026 · Quyết định P5 về hai chế độ trình bày EPUB

Chủ dự án chốt **Định dạng KeyV là mặc định**, ưu tiên nhận diện cấu trúc và dàn sách tốt cho EPUB thô/tạp nham, giữ điểm nhấn có chủ đích của ấn bản đã biên tập. Người dùng có thể chọn Nguyên bản EPUB trong cài đặt riêng “Sách này”, lưu theo từng sách, không nhập lại hay mất mốc. Phong cách dàn trang và loại bìa vẫn thuộc cài đặt Trang. Đây là quyết định thiết kế, chưa triển khai hai chế độ trong mã. Các tiêu chí cập nhật ở cuối KEYV_PROJECT_MEMORY.md. Mẫu Tam Thể Yêu Kindle đã xác nhận nền tiêu đề xanh/chữ trắng và chữ đầu đen kích thước 5em đến từ CSS của EPUB; không nhầm với ấn bản EFF. Mở tiếp các việc dàn trang/nhận diện, bảo toàn CSS an toàn, điều hướng “Về chỗ cũ”, chống vuốt nhầm liên kết, cải thiện lật giấy và khác biệt bìa cứng/mềm. P5 chưa được nghiệm thu.

## 24/12/2026 · P5 chỉnh dàn trang, mặt giấy lật và bìa import

Phản hồi Tam Thể: metadata không căn thống nhất, khoảng cách đoạn bị cộng dồn, lật giấy chưa tự nhiên, bìa cứng/mềm không rõ. Phân loại metadata có căn cứ, quy về lề nhất quán; giảm khoảng nghỉ lặp dày, không sửa block gốc; lớp lật lấy typography đã đo và bóng chữ/header in lật trên verso một trang, cong theo điểm chạm trên/dưới; clip verso một trang cố định để giảm công việc vẽ. Tách viền cứng/mềm với cùng độ ưu tiên CSS. Unit 109/109, build đạt, Quick chọn chính xác 27 ca/transport. Mẫu EPUB riêng 42 spine, SHA nguồn khớp, metadata phần 2 và 38 phần có khoảng nghỉ lặp; kiểm bằng DOM XML thay thế, không phải Chromium. Quick 51225535317 của 92cbc6e đã pass; Full 51225535375 còn một ca/transport vì test cũ đòi lề khung vật lý khi chuyển cuộn dọc, sửa tiêu chí thành trang phẳng sát mép và không tràn, không bỏ ca. Mã 788516a. [Quick 51419092404](https://github.com/gitvcloudd/KeyV/actions/runs/51419092404), [Full 51419092208](https://github.com/gitvcloudd/KeyV/actions/runs/51419092208) đã khởi chạy, chưa có kết quả tại thời điểm bàn giao. [HTML độc lập KeyV_v2.3.9_P5_ReaderPolish_788516a_2026-12-24.html](https://drive.google.com/file/d/14jp5u0TY4Tq-ojW_RWRX9Jq2H_n3Sjfs/view?usp=drivesdk), 6287334 byte, SHA-256 328f76bcbbc04c1ed76f58bbd472bf3a990fa9fc5d48434e932e0ad762dc69c9. Chưa xác nhận độ mượt trên Android thật, chưa merge/deploy.

## 23/12/2026 · Ràng buộc chế độ đọc P5

Cuộn dọc luôn Trang phẳng, hiệu ứng phân trang tắt; khi quay lại Phân trang đặt Khung sách và khôi phục hiệu ứng đã chọn. Vẫn chọn được Trang phẳng trong Phân trang. Quy tắc chi tiết cuối KEYV_PROJECT_MEMORY.md. Unit 108/108 và build đạt; danh sách Quick 23 ca mỗi transport, bổ sung hai ca kiểm chế độ đọc và lưu cấu hình sách. Mã 92cbc6e; Chromium cục bộ thiếu binary. [Quick 51225535317](https://github.com/gitvcloudd/KeyV/actions/runs/51225535317) và [Full 51225535375](https://github.com/gitvcloudd/KeyV/actions/runs/51225535375) đang chạy tại thời điểm bàn giao. [HTML độc lập KeyV_v2.3.9_P5_ReadingMode_92cbc6e_2026-12-23.html](https://drive.google.com/file/d/1lO8wPrlRV7jfRZe4GMzx12rcp_7mi4B2/view?usp=drivesdk), 6284202 byte, SHA-256 291bd3c13365465895212a8f904969efceccef8fa1a42b3bf96c8dd18bb014b5. Chưa nghiệm thu Android thật, chưa merge/deploy.

## 23/12/2026 · P5 mở rộng cấu trúc EPUB và phong cách dàn trang

Theo phản hồi người dùng, chưa chốt P5. Tiêu chí nằm cuối KEYV_PROJECT_MEMORY.md. Bản kế tiếp bổ sung metadata vai trò và cấp tiêu đề, phục hồi mục lục từ phần/tiêu đề thực có đích, phân biệt ngắt dòng văn xuôi và thơ, giữ khoảng nghỉ và phân cảnh, bốn phong cách tự chọn theo sách. Mã 1323055: 107 unit, build; [Quick 51211103709](https://github.com/gitvcloudd/KeyV/actions/runs/51211103709) đạt 21/21 HTML, 21/21 HTTP, PWA 2/2 và corpus công khai 6/6; [Full 51211103723](https://github.com/gitvcloudd/KeyV/actions/runs/51211103723) đạt 197/197 HTML, 197/197 HTTP. Chi tiết ở [review/cloud/KEYV_P5_EPUB_PRESENTATION.md](review/cloud/KEYV_P5_EPUB_PRESENTATION.md). Bản trước 19d5541: Full thành công, Quick lỗi một ca HTML do promise animation bị hủy trước kiểm tra hình học; HTTP thành công. Ảnh 430 px ca mới đã được xem từ bằng chứng Quick (HTML và HTTP); chưa nghiệm thu máy thật. Đã gửi KeyV_v2.3.9_P5_EPUB_1323055_2026-12-23.html lên Drive, không merge/deploy.

## 23/12/2026 · P5 sau phản hồi phòng đọc EPUB

Bản sửa bỏ qua trang trùng ảnh bìa, tách nhan đề và đoạn mở đầu, làm gọn cây mục lục và căn đầu trang trên điện thoại. Giữ khóa nguồn, thiết lập số trang và vị trí đã lưu. Đã qua 102 unit và build. Đối chiếu run theo SHA mới cho HTML, HTTP và PWA. Kiểm tra thêm lật trang trên Android thật. Kết quả ở dưới thuộc bản trước.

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

Trọng tâm nghiệm thu là header sáng khi cuộn, độ mượt của kệ, tiêu đề và số trang trên mặt giấy khi lật, hiệu ứng mở và đóng bảng đọc. Dựng bằng `npm ci`, `npm run build`, mở `dist/KeyV-preview.html`. Tiếp nhận phản hồi của anh trên Windows và A57.

## 19/12/2026 · 4H Sequoia v7 đang chờ nghiệm thu

Tiếp tục từ đầu nhánh `codex/keyv-4h-sequoia` trong `gitvcloudd/KeyV`. Mã v5 đến v7 đã tích hợp trên nhánh này. Đọc [bàn giao v7](review/cloud/KEYV_4H_SEQUOIA_V7.md) và [gói bàn giao gốc](review/cloud/KeyV_4H_v7_Ban_giao.zip) nếu cần phục hồi từ v4. Ưu tiên tài liệu trong nhánh hiện tại. Không chép đè gói ZIP lên nhánh.

Đọc [CLOUD_HANDOFF.md](CLOUD_HANDOFF.md) để tiếp tục. Chưa duyệt UI, chưa merge main, chưa mở P5. Các mục bên dưới ghi lại lịch sử, không dùng nhánh cũ làm điểm bắt đầu.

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

Đọc [Định hướng Sequoia](review/cloud/KEYV_SEQUOIA.md), AGENTS.md, CLOUD_HANDOFF.md và KEYV_PROJECT_MEMORY.md. Đã kết thúc so sánh các hướng. Chỉ nghiên cứu và ghi nguyên tắc, chưa giao demo tiếp, chưa sửa sản phẩm, chưa nghiệm thu 4H. Mọi chỉ dẫn thiết kế cũ trái với mốc này là lịch sử.

## 17/12/2026 · Tiếp tục từ phản hồi 4H

**Đang chờ thảo luận phương án, chưa duyệt sửa.** Trên GitHub dùng đầu nhánh `codex/keyv-4h-library` chứa tài liệu này. Mã thử đã đánh giá ở `11327b7`, nguồn chuẩn `main` ở `8827d2d` tại thời điểm bàn giao. Kiểm tra thay đổi mới hơn trước khi làm tiếp. Không quay về mốc R4 cũ, không hợp nhất hay triển khai.

Đọc [AGENTS](AGENTS.md), [bàn giao Cloud](CLOUD_HANDOFF.md), [ghi nhớ](KEYV_PROJECT_MEMORY.md), [bản thử 4H và cách chạy](review/cloud/KEYV_4H_LIBRARY.md), rồi [phản hồi, số đo, video và việc để sau](review/cloud/KEYV_4H_FEEDBACK.md). Lỗi ưu tiên là thanh điều hướng nhận nhầm thao tác Hiển thị và lọc khi vào Kệ sách. Đối chiếu cả hồ sơ, Kho sách, Nguồn & Tệp, nút và hộp thoại. Chưa qua Phiên 5. Các mốc dưới đây là lịch sử.

## 16/12/2026 · Bản thử 4H trên nhánh riêng

Nhánh `codex/keyv-4h-library` tách từ `main` tại `8827d2d`. Đọc [bàn giao 4H và ảnh kiểm tra](review/cloud/KEYV_4H_LIBRARY.md). Chạy `npm run build`, mở `dist/KeyV-preview.html` rồi chọn Kho sách hoặc Nguồn & Tệp. Cần chủ dự án xem bố cục, tên mục Kho sách và thử cảm ứng trên Galaxy A57 thật. Chưa duyệt giao diện, chưa hợp nhất, chưa triển khai. Kệ B vẫn là mặc định.

## 16/12/2026 · Trang chủ chính thức trên main

Chủ dự án đã chọn kệ B và thanh giờ tại mốc `2e1ac86` làm hướng phát triển tiếp theo. Dùng `main` làm gốc. `npm run dev` và `npm run build` mở thẳng B với tối đa 10 cuốn, không có bộ chuyển A/B. Sau build, `npm run test:home` kiểm tra chính `dist/KeyV-preview.html`. Xem [hướng dẫn kiểm tra và phạm vi](review/cloud/KEYV_HOME_LIGHT.md). Những mục bên dưới là lịch sử. Không tự triển khai lên hosting.

## 16/12/2026 · Trang chủ B và thanh giờ

Trên `codex/keyv-home-research`, dùng `npm run build:home` rồi mở `dist-home/KeyV_Anh_Sang.html`. Xem [bàn giao và ảnh kiểm tra](review/cloud/KEYV_HOME_LIGHT.md). Dùng `npm run test:home` để kiểm tra thanh giờ và vòng đọc. Bản so sánh A/B vẫn có lệnh riêng. Chưa hợp nhất vào main, chưa triển khai.

## 16/12/2026 · Thử trực tiếp hai cách xếp sách

Trên `codex/keyv-home-research`, đọc [bàn giao kệ A/B](review/cloud/KEYV_SHELF_AB.md). Dùng `npm run build:shelf` để tạo `dist-shelf/KeyV_Ke_Sach_AB.html`. Mở ở B, chuyển sang A ngay trên cuốn đang chọn. Bản dựng thường giữ kệ R4. Chờ đánh giá cảm giác vuốt và độ dễ đọc trên Galaxy A57 thật trước khi chọn hướng. Chưa hợp nhất hoặc triển khai.

## 16/12/2026 · Lịch sử nghiên cứu cách trình diễn sách

Đọc [nghiên cứu vòng hai](review/cloud/KEYV_SHELF_STUDY.md) trước khi tiếp tục. Giữ trang Khám phá, tủ phía dưới và tham chiếu phòng đọc LaziBook. Bỏ đề xuất lấy thư viện làm trung tâm, không tiếp tục so ba cấu trúc trang chủ trong kế hoạch cũ. Phạm vi là một hàng sách. Đã thử trực tiếp Khoaverse trên desktop và tính bề ngang khi đổi cuốn. Chưa làm mẫu, chưa chốt hiệu ứng hay công nghệ. A, B, C mới là ba cách trình diễn cùng hàng sách.

## 16/12/2026 · Lịch sử nghiên cứu vòng đầu

Đọc [nghiên cứu kèm ảnh](review/cloud/KEYV_HOME_RESEARCH.md) rồi [kế hoạch so sánh ba bố cục](review/cloud/KEYV_HOME_PLAN.md). Nhánh `codex/keyv-home-research` tách tại `8574715`, giữ phòng đọc R4 và kệ vật lý. Chưa chọn hướng, chưa đổi mã sản phẩm. Không dùng phiên bản hồ trên núi hoặc sinh tranh AI. `main` vẫn là nguồn chuẩn.

## 15/12/2026 · Kệ sách sát gáy trên điện thoại

Vòng hai trên `codex/keyv-physical-shelf` xử lý phản hồi Android về khoảng hở giữa các sách. Bề rộng khe đi theo độ dày từng gáy, với vùng chạm tối thiểu 24 px. Giữ tay nhấc nhẹ gáy, thả tay để chọn. Vuốt ngang vẫn cuộn kệ bằng trình duyệt và hủy trạng thái nhấc. [Bàn giao và kiểm thử](review/cloud/KEYV_R4_PHYSICAL_SHELF.md#vòng-hai-trên-điện-thoại). Chờ chủ dự án thử trên Android thật.

## 15/12/2026 · Bản thử hình khối kệ sách

Nhánh `codex/keyv-physical-shelf` tách tại `4406641` để thử riêng kệ trang chủ. Sách trên kệ và trên giá dùng cùng mô hình sáu mặt, với độ dày theo kiểu đóng bìa và một mẩu ảnh bìa trên gáy. Chọn sách rút ra rồi mới xoay. Trên điện thoại, vuốt ngang để duyệt kệ. Khi đã chọn, cất sách về đúng vị trí ban đầu. Xem [biên bản](review/cloud/KEYV_R4_PHYSICAL_SHELF.md).

## 15/12/2026 · Đầu trang và điều hướng cuộn dọc

Đầu trang một trang căn phải cụm tên chương và số trang. Cụm này giữ nguyên vị trí khi bật công cụ. Nút mục lục có thể che số trang trong lúc hiện. Trong Cuộn dọc, nút quyển sách dưới nút thoát dẫn từ nội dung về giới thiệu, về bìa rồi mở lại giới thiệu. Trở lại thân sách giữ đúng mốc chữ. Cuộn vẫn nằm trong chương. Xem [biên bản](review/cloud/KEYV_R4_LAZIBOOK_FOLLOWUP.md#phản-hồi-trên-android).

## 15/12/2026 · Esc, nhãn chương và phím lật trang

Nhánh `codex/keyv-r4-lazibook-followup` tách từ main `fce5d88`. [Biên bản thực thi và kiểm thử](review/cloud/KEYV_R4_LAZIBOOK_FOLLOWUP.md) ghi tái hiện trước sửa, hành vi mới và giới hạn. [PR #4](https://github.com/gitvcloudd/KeyV/pull/4) là bản dành cho rà soát, main vẫn là nguồn chuẩn. Khi tiếp nối, kiểm trạng thái PR trước.

## Vòng đối chiếu LaziBook cần tiếp tục

Đọc [bàn giao đối chiếu KeyV và LaziBook](review/cloud/KEYV_R4_LAZIBOOK_HANDOFF.md) trước khi triển khai. Audit chạy với bản hiện hành trên main. Hai vấn đề có cách tái hiện rõ nhất là Esc thoát phòng đọc và nhãn chương ở hai vị trí hiển thị khác nhau. Vòng audit chưa thay đổi mã.

## Mốc phiên 4 trên main

Nguồn tiếp tục là `main` tại mốc mã `edbdb80`. Xem [ghi chép phiên 4](KEYV_R4_MAIN.md) để biết phạm vi, kết quả kiểm thử và việc còn mở. Các ghi chép bên dưới mô tả từng mốc lịch sử.

## 15/12/2026 · Bìa, trượt ngang và mục lục

Build `b225e6626b22fb1645638fc8`. [Trước và sau ở cùng vị trí kéo 60%](review/cloud/images/title-slide-comparison.jpg) · [Kệ và mục lục tối](review/cloud/images/shelf-index.jpg). Đã xem ảnh 20338 và video 20340. Tách khung cắt cố định khỏi dải trang đang dịch chuyển, thu rãnh sát gáy, đưa nhãn bộ xuống ngoài bìa, bỏ lặp số tập và chỉnh minh họa thủy mặc. Đồng bộ mặt kính, nút đóng, tab, ô lọc và chương hiện hành. Với bàn phím ngang chỉ còn 176 px, thu lề và giữ dòng kết quả, thông báo số lượng vẫn đọc được bằng trình đọc màn hình.

Đã thử giữ ngón giữa cú vuốt, thả, lùi về trang giới thiệu trên Chromium Linux ở 360 × 740, 980 × 1668 và 1366 × 768. Đã thử lọc không dấu trong 1.000 mục, tìm kiếm và dấu trang sau khi đổi phông. Cập nhật ca kiểm thử cũ để mở cụm + trước Aa và chọn lại tab Dấu trang khi mở mục lục. Tổng kết gồm cả ca này chạy riêng sau khi cập nhật. 23 ca HTML, 7 HTTP, 50 đơn vị và 2 PWA đạt. Android thật và UI vẫn chờ chủ dự án duyệt. Chưa merge hoặc deploy.


## 15/12/2026 · Cụm công cụ và tùy chọn theo sách

Build `81a757021effd3f17dea4378`. UI phiên 4 vẫn chờ duyệt. [Ảnh trước, giữa và sau khi mở](review/cloud/images/reader-launcher.jpg). Khung giữa dừng chuyển động ở 100 ms.

Đã đối chiếu trực tiếp Kiếm Lai trên LaziBook ở Chromium 390 × 760 cảm ứng giả lập và 1366 × 768. Trên điện thoại KeyV, bốn nút bung lần lượt từ dấu cộng, cách tâm 56 px như mẫu. Đã thử để yên 11 giây, chuyển bìa qua trang giới thiệu vào nội dung, đóng Aa và ẩn rồi hiện lại công cụ. Cụm mở giữ nguyên cho tới khi đóng hoặc ẩn toàn bộ công cụ. Desktop KeyV vẫn dùng các nút trực tiếp. Tôn trọng giảm chuyển động.

Sách chưa tùy chỉnh mở phân trang tự động, giả lập sách và Lật giấy. Kiểm tra đổi qua lại Tam Thể và Kiếm Lai, tải lại trang. Khóa chung cũ không có thông tin chủ sách nên không dùng để suy ra thiết lập từng cuốn. Không đổi IndexedDB hay tiến độ.

Linux Chromium đạt 24 ca HTML cùng hai kiểm tra bổ sung về diện tích trang và cài đặt, 9 ca HTTP, 50 kiểm tra đơn vị và 2 PWA. Chưa xác nhận trên Android thật. Cần duyệt cảm giác chuyển động và kiểm tra khả năng lưu khi mở file qua content:// trên máy thật. Chưa merge hoặc deploy.


## 15/12/2026 · Chạm, vuốt và điều khiển cuộn dọc

Build `b9f3e9e0a9df165e849944aa`. UI chờ duyệt. [Bìa, phân trang, cuộn và cử chỉ](review/cloud/images/gesture-modes.jpg) · [Bốn trạng thái desktop](review/cloud/images/gesture-desktop.jpg).

Đã mở trực tiếp [LaziBook](https://book.lazidi.vn/library) với Kiếm Lai trong Chromium 1366 × 768 và 390 × 760 giả lập cảm ứng. Đối chiếu thêm video desktop, video chạm điện thoại, ảnh 20332 và trình xử lý touchend trong HTML (3). LaziBook cho vuốt giữa ở cả Slide lẫn Page curl, giữ các nút khi đổi Scroll và có tùy chỉnh chạm riêng. Đã thử mở bìa, di chuyển bằng con lăn, phím, vuốt, bật tắt công cụ, mở mục lục, tìm “Bình An”, vào kết quả, đổi nền tối và đổi cách đọc. Không đăng nhập hoặc ghi dữ liệu tài khoản.

KeyV áp dụng vùng chạm cho thao tác ngắn đứng yên. Trượt và Tắt nhận vuốt ngang từ giữa. Lật giấy cũng nhận vuốt giữa có chủ đích, cần quãng dài hơn so với kéo từ mép. Bắt đầu kéo ở bìa và trang giới thiệu dùng cùng cách phân biệt hướng. Khi chạm mép trong chương, truyền đúng độ cao ngón tay cho hiệu ứng. Góc đối diện được giữ yên lúc nhấc góc giấy. Trên điện thoại, mở + rồi biểu tượng bàn tay để đổi mép trên/dưới, tăng độ rộng hoặc đảo hướng chạm. Không đổi chiều vuốt. Giữ mục lục phía trên dấu trang khi vào chương. Khắc phục Aa đè tìm kiếm ở desktop và thanh điều hướng che nút thoát ở màn hình ngang thấp.

Giữ quy tắc riêng của KeyV về cuộn trong chương, chuyển chương chủ động bằng nút hoặc phím, mốc chữ và giới hạn đọc thử. Giữ mặc định trước đây khi chưa có lựa chọn trên điện thoại là cuộn dọc, desktop tự chọn phân trang. LaziBook trong lần mở mới trên mobile dùng Slide. KeyV vẫn có lối riêng cho xem trước kết quả, công cụ desktop đặt trực tiếp, không có phát audio hoặc mời tải ứng dụng. Không xác nhận giống hoàn toàn hoặc đã đo trên Android thật.

Đã kiểm tra 50 ca đơn vị. Vòng Chromium trước chỉnh cuối có 28 ca HTTP đạt, HTML đạt 35/36, phát hiện phần chỉnh lề dưới bảng Aa bị khuất 41 px. Sửa chiều cao bảng Aa desktop và giữ nút Aa sẵn sàng nhận lại tiêu điểm khi đổi khổ. Trên bản cuối, chạy lại các ca liên quan, đạt 13/13 HTML, 4/4 HTTP (bao gồm ca Aa trước đó) và 2/2 PWA. Đã kiểm tra tâm nút ở 1440 × 900, 844 × 390, 740 × 346 và 320 × 568. Kiểm tra bằng Chromium Linux, chưa có Android thật.



## 15/12/2026 · Nếp lật, kính và giao diện hệ thống

Build `63ad673413a29511538596ab`. Vùng lật rộng 23% mỗi mép, giới hạn 100 px CSS. Ở phần giữa, thao tác đọc và bật/thu công cụ không bị biến thành lần lật. Đối chiếu video LaziBook cho thấy góc gần tay nhấc trước và mép tự do cong khi qua gáy. KeyV dùng vị trí chạm để thay đổi góc gấp, làm cong mép lá và làm dịu đường bóng. Các chiều và vị trí kéo có hình khác nhau. Nhịp lật trọn vẫn 620 ms. [Ba hướng kéo trên mobile mô phỏng](review/cloud/images/paged-corner-fold.jpg)

Nút dùng icon SVG hoặc chữ Aa căn giữa, nền kính có viền sáng, bóng nhẹ và lọc nền nếu được hỗ trợ. Tự động theo giao diện hệ thống khi đang mở hoặc quay lại thẻ, ghi nhớ riêng màu giấy sáng/tối. Lựa chọn Sáng/Tối rõ ràng vẫn được giữ. Khi hệ điều hành đổi tối vì tiết kiệm pin, KeyV nhận qua tùy chọn màu hệ thống mà trình duyệt báo. [Ảnh kính trước và sau](review/cloud/images/paged-glass-light-dark.jpg)

10 ca HTML và 10 ca HTTP chọn lọc đạt trên Chromium Linux. Chưa đo độ mượt hoặc xác minh Tiết kiệm pin trên Android thật. Bước đầu phiên sau là thử góc trên và dưới, lật đi/lùi, kính và chuyển sáng/tối trên thiết bị của chủ dự án. Mốc quay lui là `e230b2e`.


## 15/12/2026 · Tinh chỉnh thao tác chạm và lật

Build `2811ed2185169c86269850e4`. Giữ màu nền nút mở rộng trên bìa cả khi trình duyệt giữ trạng thái hover sau chạm. Khung bảng Aa và hàng tab đứng yên trong khi phần tùy chọn cuộn riêng. Số trang trên lớp lật dùng cùng chiều cao và lề như trang thật. Vùng chạm và kéo lật nằm ở mép, tối đa 56 px CSS và 15% bề ngang mỗi bên. Tăng thời gian lật trọn một trang từ 460 lên 620 ms. Xem [ảnh đối chiếu trước và sau](review/cloud/images/paged-touch-polish.jpg).

8 ca Chromium mở HTML đạt. Bộ HTTP chọn 14 ca, 13 đạt lượt đầu. Ca bản lề dùng đồng hồ giả lập vẫn chờ theo tốc độ cũ. Sau khi cập nhật thời gian mô phỏng, ca bản lề đạt riêng ở cả hai cách mở. Ca mới kiểm cả hover, vị trí tab, vùng chạm, số trang 1 và thời gian chuyển động. Chưa kiểm lại trên Android thật. Bước đầu phiên sau là duyệt bốn điểm này trên Android dọc/ngang, dùng HTML mới hoặc dựng bằng `npm run build`. Mốc quay lui là `3d59db9`.


## 15/12/2026 · Công cụ phân trang xuyên suốt

Build `2d8e7239d3057e20e9d1d8a0` từ mã mới trên nhánh này. Trong chế độ phân trang trên điện thoại, bìa, trang giới thiệu và chương dùng chung bộ công cụ nổi. Chạm giữa mặt sách để hiện hoặc thu công cụ, chạm mép hoặc vuốt để lật. Nút + mở nhóm toàn màn hình, Aa, tìm kiếm và ẩn công cụ. Trên desktop Aa, mục lục và tìm kiếm cùng vị trí qua ba mặt. Cuộn dọc giữ luồng trước đó. Có thể xem kết quả tìm kiếm từ bìa rồi quay về bìa mà không ghi mốc.

Ảnh Chromium Cloud [điện thoại dọc](review/cloud/images/paged-tools-mobile.jpg) và [desktop](review/cloud/images/paged-tools-desktop.jpg). Kiểm tra thao tác ngoại tuyến ở 390 × 704, 844 × 390, 1440 × 900 và cuộn dọc 390 × 704 bằng `node review/cloud/check-paged-tools.cjs` sau build. Hai ca PWA và ca tìm kiếm từ bìa đạt. Bản duyệt HTML được gửi riêng, có thể dựng lại bằng `npm run build`.

Bước đầu phiên sau là xác nhận vị trí nút, chạm giữa, vuốt và xoay khi mở Aa trên Chrome Android thật. Hiện mới có Chromium mô phỏng, UI chờ người dùng duyệt. Mốc quay lui của vòng này là `92ae087`. Hướng dẫn về R4 đầu vào nằm bên dưới.


**Kho riêng `gitvcloudd/KeyV` · nhánh `codex/keyv-r4-paper-glass` · mốc mã R4 `9f6bb71` · 14/12/2026**

Dùng mã trong `src/` trên nhánh này. Mốc trước các chỉnh sửa Cloud là `89d40cc` trên nhánh `codex/keyv-r4-cloud-handoff-20261214`. [AGENTS.md](AGENTS.md) ghi quy tắc làm việc. [KEYV_PROJECT_MEMORY.md](KEYV_PROJECT_MEMORY.md) lưu quyết định và lịch sử. [CLOUD_HANDOFF.md](CLOUD_HANDOFF.md) ghi bối cảnh của mốc R4 đầu vào.

## Tiến độ đã xác minh

| Mốc mã | Đã thực hiện |
| --- | --- |
| `8cf2b02` | Cân lại khổ sách và mép trang. Thanh công cụ và popup Liquid Glass nhận sắc nhẹ từ giấy. Chromium có khúc xạ ở mép kính, với phương án dự phòng theo khả năng trình duyệt. |
| `9129810` | Căn giữa thanh công cụ khi xoay ngang ở chế độ trang web cho máy tính. Ổn định vị trí chữ trang giới thiệu khi lật qua lại. Đổi Trắng dịu thành `#FCFCFC` trên nền trung tính. Khôi phục danh sách và thứ tự phông từ HTML cũ, kèm phương án dự phòng Palatino. |
| `9f6bb71` | Tăng chiều sâu bằng chuyển sáng ở gáy, mép chồng giấy và bóng tiếp xúc với mặt bàn. Kiểm tra cả bố cục hai trang và một trang. Chế độ Trang phẳng giữ lề cũ. |

Bản dựng `6cfac45e41d9bde068f1cdd1` trên Cloud Linux đạt 50 kiểm thử đơn vị, 20 ca HTML, 28 ca HTTP được chọn cho hồi quy và 2 ca PWA. Đã mở HTML độc lập ngoại tuyến trên Chromium và kiểm tra desktop, điện thoại mô phỏng, giấy sáng, sẫm và cổ điển. Kết quả Windows trong bàn giao cũ thuộc mốc `89d40cc`. R4 **đang chờ người dùng duyệt giao diện**. Bản hiện hành chưa được kiểm chứng trên Android thật; chưa merge hoặc deploy.

## Việc mở đầu tiên

1. Dựng từ main theo lệnh bên dưới. Tái hiện hai lỗi ưu tiên trong [bàn giao đối chiếu KeyV và LaziBook](review/cloud/KEYV_R4_LAZIBOOK_HANDOFF.md) trước khi chỉnh.
2. Đối chiếu bìa, giới thiệu và chương bằng EPUB có đủ cấu trúc. Kiểm tra cuộn, phím và mục lục trong các chế độ viewport đã nêu. Android thật vẫn cần xác minh.
3. Cập nhật ghi chú kiểm thử và dự án sau khi thực thi trong nhánh làm việc. Phiên 5, merge mới và deploy cần chỉ đạo riêng.

## Dựng trên Cloud mới

Dùng bản mới nhất của `main` và làm việc ở thư mục chứa `package.json`. Tạo nhánh làm việc từ mốc này cho thay đổi mới.

Với Node 24 trên Cloud có thư viện Chromium hệ thống:

```sh
npm ci --cache .npm-cache
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.npm-cache/playwright"
npm exec -- playwright install chromium
env -u KEYV_BROWSER_EXECUTABLE npm run test:browser:check
npm test
npm run build
```

Nếu thiếu thư viện hệ thống hoặc bị chặn tải Chromium, dùng hướng dẫn trong [BROWSER_TESTING.md](review/BROWSER_TESTING.md). Giữ cùng giá trị `PLAYWRIGHT_BROWSERS_PATH` khi chạy test trình duyệt. Bản HTML mới nằm ở `dist/KeyV-preview.html`. Mở bằng Chromium để kiểm tra ngoại tuyến. Bản HTTP kiểm tra bằng `npm run preview -- --host 127.0.0.1 --port 5173`. Tệp HTML R4 ở gốc kho thuộc mốc ban đầu.

## Cập nhật khi kết thúc một mốc

- Sửa mục tiến độ và việc mở trong tệp này. Ghi commit mã, phạm vi đã làm, lệnh và kết quả thực tế, thiết bị đã dùng, phần chưa kiểm chứng và việc cụ thể để phiên sau bắt đầu.
- Ghi thêm quyết định hoặc diễn biến cần giữ trong [KEYV_PROJECT_MEMORY.md](KEYV_PROJECT_MEMORY.md). Liên kết bằng chứng bằng đường dẫn trong kho. Đường dẫn `/workspace/scratch` trong ghi chép cũ thuộc phiên đã tạo ra chúng.
- Commit mã, ghi chú và bằng chứng được phép lưu, rồi push nhánh bàn giao. Xác nhận GitHub có commit mới trước khi đóng phiên. Giữ token, hồ sơ trình duyệt, video riêng và tiến độ đọc cá nhân ngoài Git.

[Lời nhắn mở Cloud mới](CLOUD_PROMPT.md)
