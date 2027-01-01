# KeyV · Bàn giao A2 và B2 · 01/01/2027

## Bắt đầu khi không còn lịch sử hội thoại

Kho [gitvcloudd/KeyV](https://github.com/gitvcloudd/KeyV/tree/codex/keyv-p5), nhánh `codex/keyv-p5`. Kiểm tra HEAD và thay đổi cục bộ. Đọc [AGENTS](../../../AGENTS.md), [START_HERE](../../../START_HERE.md), [CLOUD_HANDOFF](../../../CLOUD_HANDOFF.md), [ghi nhớ](../../../KEYV_PROJECT_MEMORY.md), [P5 còn mở](../KEYV_P5_NEXT.md), [nghiên cứu UI](../KEYV_P5_UI_RESEARCH.md) và [lộ trình](../KEYV_ROADMAP_P5_PLUS.md). Ghi chú này nối tiếp 0eae5b8. Mã ứng dụng vẫn ở F2 2bf450e. Mẫu nằm riêng trong review, chưa thay mã phát hành. Chưa chọn A2 hoặc B2. Chưa merge hay deploy.

KeyV là thư viện cá nhân tiếng Việt, miễn phí, ưu tiên đọc ngoại tuyến. Tối ưu cho việc mở sách hằng ngày và kho cá nhân có thể nhiều sách. Không đặt trần số sách theo quy mô người dùng. Định danh và kết nối cloud riêng là tùy chọn ở P9. Giữ sao lưu bằng tệp và quyền sử dụng khi mất mạng. Không xây dịch vụ bán sách, TTS hay lưu kho tập trung trong đợt này.

## Các quyết định cần giữ

- Dừng Sequoia và Liquid Glass làm đích thiết kế. LaziBook là tham chiếu tổ chức tác vụ, Khoaverse gợi ý kệ tương tác. C đã loại khỏi các phương án. Không phục hồi C chỉ vì chức năng tìm kiếm của nó hữu ích.
- A vòng đầu đẹp nhưng các thành phần chưa gắn kết. A2 thử một cảnh liền với bìa, lời dẫn ngắn, chuyển cảnh theo sách và lưới trong Kho sách. Màu và cảnh hiện gán thủ công. Cần thử khi thiếu lời dẫn, không được tự viết thành siêu dữ liệu gốc.
- B vòng đầu có cách trình bày bìa đáng giữ. B2 dùng bìa nguyên cạnh ở giữa, gáy hai bên, chọn trực tiếp hoặc duyệt vòng, kho dạng danh sách. Chiều cao và độ dày là tham số trình diễn. Chưa suy ra số trang, chất liệu hoặc màu từ sách. Cần kiểm tên dài, gáy khuất và cạnh bìa hẹp.
- Giữ tên sách và tác giả ngoài ảnh bìa. Ưu tiên bìa người đọc chọn, sau đó bìa tệp, rồi mới đến bìa dự phòng. Không coi việc công cụ che tạm chữ là lỗi chặn. Nút phải dễ thấy, chạm, đóng và giữ nguyên chỗ đọc.
- Cả hai dùng chung ba đích Trang chủ, Kho sách, Nguồn & tệp. Nút mũi tên A2/B2 chỉ dùng so sánh. Hai mẫu dùng chung cơ chế đọc thử để thay đổi giao diện mà giữ dữ liệu trong phiên.

## Mở và kiểm tra lại

Mở [KeyV_A2_B2.html](KeyV_A2_B2.html) từ bản checkout bằng trình duyệt. Có thể chạy HTTP tại thư mục này bằng `python -m http.server 8000 --bind 127.0.0.1` rồi mở http://127.0.0.1:8000/KeyV_A2_B2.html. Không cần tài khoản hoặc máy chủ ứng dụng. Tệp này chứa tám sách hư cấu, bìa SVG, văn bản thử và phông dự phòng hệ thống. Dùng dữ liệu thử khi chưa có kho riêng. Không đưa sách, ảnh, video cá nhân hoặc liên kết cấp quyền vào kho mã.

1. Ở A2 chọn mũi tên, vuốt hoặc dùng phím trái phải. Mở bìa, lưu sách, đọc thử và chuyển trang. Mở Aa, đổi cỡ chữ, đóng Aa, quay lại rồi đọc tiếp. Đối chiếu đoạn chữ thay vì chỉ số trang.
2. Trong Kho sách gõ `tac gia mau 1`, kiểm hai kết quả. Thử chuỗi không khớp. Mở kết quả, quay lại bằng nút trong mẫu và kiểm bộ lọc, truy vấn, vị trí cuộn. Thử Đã lưu, bỏ lưu và trạng thái trống.
3. Sang B2, chọn gáy, lăn chuột trên kệ, vuốt, đảo chiều, kiểm vòng từ đầu về cuối. Thử rút ngẫu nhiên. So sánh lưới và danh sách khi tìm cùng một cuốn. Nhấn Escape để thoát lớp đang mở trên PC.
4. Trong Nguồn & tệp chọn sách, thử Chọn bìa bằng JPEG, WebP hoặc PNG cục bộ tối đa 8 MiB, ảnh ngang, ảnh hỏng rồi Dùng bìa gốc. Tải lại xóa mọi thay đổi mẫu. Mục này chỉ thử thao tác bìa, chưa nhập ebook, duyệt Drive hay sao lưu.

Bài kiểm tra độc lập [verify.py](verify.py) sử dụng Python Playwright. Cài trong môi trường riêng bằng `python -m pip install playwright`, `python -m playwright install chromium`, rồi `python verify.py`. Có thể đặt biến CHROMIUM trỏ đến tệp thực thi có sẵn. Không thay đổi phụ thuộc ứng dụng. Kiểm thử ứng dụng F2 dùng quy trình Node trong CLOUD_HANDOFF.

## Kết quả và giới hạn

Chromium 143 Linux. Bài kiểm tra mẫu độc lập đạt ở 1440×900, 430×691 và 360×740. Bao gồm tìm kiếm, đọc tiếp, Aa, giảm chuyển động, duyệt vòng, mở đủ tám mục, kiểm tràn vùng chữ và so chuỗi sau khi bỏ khoảng trắng. Đã thử HTTP ở 390×844. Điện thoại đều mô phỏng. Không dùng các kết quả này để nghiệm thu F2, PWA, Windows hoặc Android thật.

Đã xem ảnh trọn màn hình và chuỗi khung hình video ở PC và mobile. Trong lượt 430 px, khoảng 00:00–00:03 quan sát chuyển cảnh A2, 00:07–00:13 kiểm Aa và quay lại, 00:14–00:18 kiểm đổi gáy B2. Ở PC đối chiếu kệ khoảng 00:13–00:16. Đã giảm nền sau tiêu đề, sửa tràn thanh điều hướng trên điện thoại, chỉnh chữ gáy và tách Aa khỏi phép đo trang. B2 vẫn khó quét nhiều tên dọc, đặc biệt khi tên dài. A2 mất nhiều chiều cao cho cảnh đầu, cần cuộn để thấy hết hàng sách. Chưa kết luận về độ mượt trên máy thật.

Trong HTML, samples tạo dữ liệu, homeA và homeB dựng hai trang chủ, library và grid lọc kho, detail và back giữ ngữ cảnh, replaceCover chỉ dùng URL cục bộ tạm, paginate và jump chia đoạn ngắn theo mốc ký tự. Bộ mẫu cố định tám mục, chuyển động mô phỏng và đọc một trang. Nút quay lại trong giao diện chưa tích hợp lịch sử trình duyệt. Không tái sử dụng trực tiếp bộ chia trang hoặc cấu trúc dữ liệu thử cho ứng dụng. Không nội suy dữ liệu nhập ngoài vào HTML. Khi tích hợp phải dùng đường dựng nội dung an toàn của KeyV.

## Việc tiếp theo

**UI.** Đánh giá A2 và B2 độc lập. Thử bìa thật nhiều tỷ lệ, kho trống, tên rất dài, không ảnh, danh sách lớn, chạm nhanh, hủy vuốt, xoay máy, phím Back Android, giảm chuyển động và độ tương phản. Xác định độ ưu tiên của đọc tiếp so với khám phá. Trước khi tích hợp phải đối chiếu kệ liên tục, tách gáy, một dòng tiêu đề, công tắc nền, ánh sáng theo giờ, hiệu ứng lật, mục lục và đường về. Các hạng mục chưa có trong mẫu vẫn mở. Tự xem ảnh và video trước khi trình.

**Engine.** A1–F2 có bằng chứng riêng, P5 chưa đóng. Nếu quay về Engine bắt đầu G1 theo KEYV_P5_NEXT, tiếp đến G2 sách lớn, G3 dữ liệu và phục hồi, G4 EPUB, G5 sử dụng lâu, G6 tích hợp. Không hạ kiểm tra ZIP để tăng tỷ lệ mở. Giữ IndexedDB v2, nguồn gốc, mốc hợp lệ kể cả 0%, xem thử không ghi tiến độ thật. KeyV mặc định và nguyên bản EPUB tùy theo sách. Phân trang và cuộn dọc có quy tắc riêng trong ghi nhớ. Không chuyển bộ đọc thử này thành động cơ sản phẩm.

**Mở phiên mới.** Có thể bắt đầu bằng câu “Tiếp nhận gitvcloudd/KeyV nhánh codex/keyv-p5. Đọc START_HERE.md và review/cloud/a2-b2/README.md cùng các tài liệu được dẫn. Phân biệt mã F2, mẫu A2/B2 và việc còn mở, kiểm tra HEAD trước khi làm.”
