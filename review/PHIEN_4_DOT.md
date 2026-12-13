# KeyV · Bàn giao Phiên 4 cho Dot

13/12/2026 · Đi cùng [kế hoạch 1.3](PHIEN_4_REVIEW.md). Đây là phần bổ sung cho các tiêu chí gốc. Khi có khác biệt về thứ tự, phạm vi và phân công, ưu tiên bản 1.3 và quyết định mới nhất của chủ dự án.

## Bắt đầu đúng bản

- [Nhánh thực hiện](https://github.com/gitvcloudd/KeyV/tree/dot/keyv-phien-4b-20261213) là `dot/keyv-phien-4b-20261213`. Lấy HEAD mới nhất, kiểm tra có mốc `ceca0488` và tài liệu này. Giữ lịch sử nối tiếp, không khởi tạo lại từ main hoặc ZIP. Nếu cần nhánh con, tạo từ HEAD đã cập nhật và ghi rõ nhánh tiếp nối.
- `main` giữ mã 2.3.9 sau PR #1, #2. Đối chiếu theo thứ tự 4A `b3b4379` → trang chủ `609791e` → mobile v2 `6d9649c` → bìa và vùng đọc `d2bdc91` → 4B Lề Thoáng `ceca0488`. Các nhánh trước là mốc lịch sử. Không cần hợp nhất từng nhánh.
- Chủ dự án sẽ giao Dot làm đến hết 4F. Khi nhận việc, Dot tự triển khai, kiểm tra và sửa trong phạm vi Phiên 4, lưu từng mốc, không cần chờ Codex duyệt giữa các bước. Dùng máy và trình duyệt của Dot, không chuyển tác vụ sang Work, Codex Cloud hay máy Windows của chủ dự án. Có thể dùng Actions theo [hướng dẫn](BROWSER_TESTING.md). Khi bị chặn, ghi rõ và tiếp tục phần độc lập. Codex kiểm tra độc lập sau 4F. Không tự merge, deploy, mở quyền hay gửi dữ liệu riêng ra ngoài.
- Loại hẳn sách nói, TTS, tạo âm thanh, xuất M4B, hàng đợi nghe và cài đặt giọng đọc khỏi mọi phiên. Vẫn giữ khả năng truy cập bằng trình đọc màn hình. Notebook để sau. Không tích hợp SPEDIT, Editor, dịch, nhập PDF hoặc dịch vụ trực tuyến trong đợt này.

## Việc cần xử lý trước khi chốt nền 4B

Bản `ceca0488` chưa được duyệt cuối. Dot báo 24/24 unit, 28/28 HTML, 28/28 HTTP. Audit Windows có HTML trùng SHA-256, 24/24 unit, Chrome HTTP 28/28, Edge HTML 27/28. Các số này chỉ thuộc bản 4B cũ. Thêm ca hồi quy trước khi sửa, giữ các ca đã đạt.

| Vấn đề | Cách tái hiện và yêu cầu |
|---|---|
| Chỉ mục cũ chặn chuyển chương | Giả lập tab cũ ghi thân chương 1 từ r sang r2 cùng khóa, bỏ qua chỉ mục, chương 2 hợp lệ. Tải lại, vào chương 1 từ hồ sơ rồi đi tiếp. Mốc cũ báo mục lục thay đổi mãi. Kiểm tra và sửa đúng bản ghi bị lệch trong giao dịch, thử lại có giới hạn. Nếu thân chương thay đổi khi đang đọc, bảo toàn mốc và yêu cầu mở lại. Không bỏ kiểm tra phiên bản, không quét mọi thân chương. Kiểm tra cả hai tab, chương thiếu và lỗi ghi. |
| Nhấp nháy khi kéo | 1440 × 900, cỡ mặc định, Tự động, kéo liên tục 696 → 694 → 696 px không nhả. Trước đây cột đổi 2 → 1 → 2. Duy trì hai ngưỡng ngay trong một lần kéo, thử cả hai bên, hủy, xoay và thả. |
| Mất khổ trang đơn do Dot ghi nhận | Thu hẹp trang đơn, chọn trang đôi, quay về đơn rồi tải lại. Phục hồi khổ đã chọn từng chế độ. Không ghi đè sở thích khi tự chuyển cột hoặc tạm thu cửa sổ. Nhấp đúp đặt lại khổ đang chỉnh. |
| Viền bìa cứng | Edge HTML, 384 × 662 DPR 2, 500 ms khi đóng. Ca coverMotion trượt 2/6 lượt tính cả chạy riêng. Chưa biết do viền thật hay so ảnh. Lưu cặp ảnh, vùng khác biệt và khung lân cận, so hai lần khi không đổi lớp để kiểm soát nhiễu. Không che lỗi bằng retry. Nếu thiếu Edge, ghi trạng thái chờ Codex kiểm lại trên Windows. |
| Chi phí lưu tiến độ | Đây là rủi ro cần đo. Dùng 2.400 chương có tiến độ thật trong hồ sơ thử, chuyển 100 lượt, ghi số lần đọc, độ trễ ghi trung vị và p95, hàng đợi, bộ nhớ, thoát nhanh rồi mở lại. So cùng môi trường. Bản đọc thử bỏ qua ghi nên không thay thế phép đo này. |

## Đích trải nghiệm cho 4C–4F

Giữ luồng lần đầu dừng ở bìa, đọc tiếp đúng câu kể cả 0%, mục lục vào trực tiếp, bản thử không ghi. Cuộn dọc vẫn mặc định. HTML phòng đọc cũ (3) là mẫu hành vi, khác HTML 2.3.1 và nguồn 2.3.9. Giữ cách sách chiếm sân khấu trên desktop, gáy nhẹ, chữ ngoài vùng bóng, công cụ sát cạnh, tiêu đề chạy và dấu trang gọn. Trên điện thoại ưu tiên vùng chữ, chạm thuận tay và khoảng trống cho hệ thống. Không làm lại trang chủ trong đợt này. Giữ kệ cuộn tự nhiên, mô tả trong Hồ sơ khi dọc, công tắc chuyển động nền trong cài đặt và giảm chuyển động hệ thống.

### 4C · Chữ và giấy

- Giữ 15 nền và các tiêu chí 4C ở kế hoạch chính. Nhóm Giao diện quản lý giấy, chữ và lề. Nhóm Trang quản lý cuộn/phân trang, số cột, khung sách, kiểu bìa và đầu/chân trang. Chỉ hiện tùy chọn áp dụng được. Tách khung vật lý và trang phẳng khỏi chuyển động lật. Chuyển đổi không xóa lựa chọn trước đó.
- Khi bật khung trên dọc 390 px, lấy khoảng ngoài 17 px của 4B để so. Lề chữ tính riêng. Cho ẩn hoặc đặt tiêu đề chạy và số trang ở đầu/chân. Giữ tiêu đề nội dung khi ẩn tiêu đề chạy. Thử trang mở quyển, chương, phụ đề, thơ, chú thích và chữ tiếng Việt. Chỉ trang trí khi có dữ liệu phù hợp, không tự tạo nội dung. So Literata 400, cỡ 18, giãn dòng 1,55 với mặc định hiện có.
- Web giả lập Android 390 × 844 tại cỡ 19, vùng dàn chữ LaziBook 342 × 754, KeyV 4B 324 × 682. Khung 390 × 704 tương ứng 342 × 614 và 324 × 542. Đây là mốc so sánh, không đặt cứng CSS. So cùng văn bản trước và sau, ghi số dòng trọn vẹn, kiểm tra không cắt dấu và không dồn chữ sát mép.

### 4D · Đọc và điều hướng

- Khi đọc tập trung, thu điều khiển. Chạm giữa gọi lại, cạnh chuyển trang ở chế độ phân trang. Cho gọi bằng bàn phím. Trên mobile dùng bảng mở từ dưới cho cài đặt và mục lục. Trên desktop tận dụng hai bên sách. Gọi hoặc đóng công cụ không làm dàn lại, nhảy câu hay lưu thêm mốc. Kiểm tra bàn phím ảo, vùng chạm, nút quay lại và trả tiêu điểm.
- Mục lục phân cấp, lọc tiêu đề riêng với tìm toàn văn. Kết quả có văn cảnh, làm nổi tạm thời tại đích. Thử gõ rồi hủy, chọn kết quả, trở lại câu cũ. Không ghi tiến độ do chỉ xem kết quả. Dấu trang bám mốc nguồn. Không tạo tab nghe hoặc tab ghi chú rỗng.

### 4E · Chuyển động

- Bìa cứng xoay nguyên tấm, mềm cong nhẹ, giữ nhịp 650 ms. Giấy ruột có ba lựa chọn lật giấy, trượt và không chuyển động. Giữ giảm chuyển động của hệ thống. Không thêm nút mở tức thì riêng cho bìa.
- Tham khảo video mobile ngày 13/12, đoạn 0–4 giây mở bìa, 5–14 giây lật từ góc, 15–26 giây tìm kiếm và 27–40 giây chỉnh phông rồi đọc tiếp. Nền đứng yên, bóng đi theo nếp, mặt sau mờ chỉ khi chuyển động. Kiểm tra kéo chậm, đổi ý, hủy giữa chừng, gập rồi xoay, thoát nhanh, khung cuối sạch cả hai chiều. Không đưa tài sản LaziBook vào KeyV.

### 4F · PWA và bàn giao

- Từ 4C thử khung ngắn, thanh địa chỉ thay đổi và vùng an toàn. Đến 4F so tab thường với PWA standalone, phân biệt chế độ toàn màn hình. Thử cài, cập nhật, mất mạng, khởi động lạnh, xoay, bàn phím, khôi phục câu và giữ dữ liệu v2. Không xóa dữ liệu người dùng khi đổi cache. HTML ngoại tuyến không thay thế kiểm thử service worker.
- Mỗi mốc ghi commit, phép đo, ảnh trước/sau riêng tư, tác động dữ liệu, giới hạn và cách quay lui. Chụp desktop 16:10, dọc, ngang, trạng thái đọc và gọi công cụ. Ghi rõ A57 thật hay giả lập. Không coi ảnh app tham chiếu là bằng chứng KeyV đã đạt.
- Kết thúc 4F để một nhánh tích hợp có thể kiểm tra so với main. Ghi vào START_HERE và KEYV_PROJECT_MEMORY nhánh, SHA mã đã thử, liên kết diff, kết quả unit/HTML/HTTP/PWA, các ca chưa chạy và lỗi tồn. Nếu đã có PR thì ghi liên kết. Để Codex review tổng thể trước khi chủ dự án quyết định hợp nhất.
