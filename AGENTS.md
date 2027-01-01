# KeyV · hướng dẫn hiện hành từ P5

Làm việc ở gốc có package.json. Đọc START_HERE.md, CLOUD_HANDOFF.md và KEYV_PROJECT_MEMORY.md. Mã v8 của 4H đã được chấp nhận để chuyển P5. Nguồn tiếp tục là đầu nhánh `codex/keyv-p5` theo START_HERE.md; các hướng dẫn 2.3.9/4B/Dot cũ trong review chỉ là lịch sử.

## Phạm vi

- Tự hoàn tất công việc đã giao và sửa lỗi có bằng chứng. Không dừng ở kế hoạch/biên bản khi người dùng yêu cầu thực hiện. Không tự chuyển người dùng sang agent hoặc chat khác để né việc.
- UI là tiêu chí nghiệm thu chính, kiểm thử phục vụ UI và dữ liệu. Mở HTML cũ và ảnh LaziBook, dùng thực trên desktop/mobile trước khi kết luận. Ảnh mô phỏng không phải Android thật. UI 4H v8 đã được chấp nhận để chuyển P5 ngày 19/12/2026; tiếp tục đánh giá trải nghiệm trên bản tích hợp.
- Giữ vị trí, tương quan và hành vi đã chốt. Visual được sáng tạo trong các ràng buộc của bàn giao. Theo [bàn giao P5 và UI](review/cloud/KEYV_P5_NEXT.md), Sequoia chỉ dùng để đối chiếu lịch sử. Quyết định 01/01/2027 thay các hướng dẫn UI cũ. Dừng cả macOS Sequoia và Liquid Glass làm chuẩn. Chưa chọn phong cách mới. Bảo toàn tương tác đã duyệt, đánh giá bố cục, độ dễ đọc và chi phí hiển thị trước khi chọn. Giữ serif ở nội dung và công cụ nổi không lấy chỗ giấy. Chỉ làm mẫu hoặc sửa sản phẩm khi được giao.
- Giữ local-first, IndexedDB v2, mốc ký tự; lần đầu từ bìa, đọc tiếp vào nội dung ở mốc hợp lệ kể cả 0%; preview không ghi tiến độ thật. Tôn trọng reduced motion và hủy thao tác.
- TS/TSX/CSS 350 dòng là ngưỡng xem xét, không phải giới hạn cứng. Tách theo trách nhiệm, không nén mã cho vừa số dòng và không đại tu chỉ vì vượt ngưỡng.
- Theo lộ trình cập nhật 20/12/2026: KVB là chuẩn nội bộ tối ưu, file gốc giữ nguyên, adapter theo định dạng, Engine bảo toàn trước chuẩn hóa sau. Không ép chuyển KVB, không bịa trạng thái nhập, không tự sửa nội dung. Spedit độc lập; Engine thuộc P5, KeyV Editor riêng ở P8A trước kho chung P8B. Notebook làm sau, không audio/TTS trong nhiệm vụ phòng đọc. Không tự triển khai, public hóa dữ liệu hoặc đổi thanh toán. Push bàn giao đã được cho phép; merge/deploy cần ủy quyền riêng.

## Nghiệm thu trải nghiệm bắt buộc, độc lập với kiểm thử kỹ thuật

Áp dụng khi làm mẫu, triển khai, sửa hoặc đánh giá bất kỳ thay đổi nào ảnh hưởng tới cách người dùng nhìn, đọc và thao tác, kể cả thay đổi Engine. Người thực hiện phải tự làm trước khi trình chủ dự án.

1. Mở đúng bản dựng và dùng liên tục như độc giả trên cả PC và điện thoại. Tối thiểu kiểm 1440 × 900 bằng chuột, bàn phím và 430 × 691 bằng chạm, vuốt, thêm 360 px cho chỗ hẹp. Ghi rõ máy thật hay mô phỏng. Dùng sách thật có quyền sử dụng khi liên quan đến thư viện hoặc phòng đọc. Thử từ lúc tìm hoặc nhập, mở, đọc, đi tới mục khác, quay lại, thoát và đọc tiếp. Thử cả lối đi dễ nhầm và trạng thái lỗi liên quan.
2. Tự mở và nhìn ảnh chụp trọn màn hình ở kích thước đọc được trên cả hai nền tảng. Xem tổng thể trước khi soi chỗ sửa. Đánh giá thứ bậc, tỷ lệ, mật độ, khoảng trống, tương phản, nhãn, vùng chạm, thông tin bị che, hành động tiếp theo và khả năng trở về đúng ngữ cảnh. So trước và sau trên cùng nội dung, trạng thái và kích thước khi có thay đổi.
3. Quay và tự xem lại video luồng thực trên cả hai nền tảng. Xem diễn tiến, dừng ở đầu, giữa, cuối và lúc đảo hoặc hủy thao tác. Ghi mốc thời gian của vấn đề. Ảnh tĩnh, chỉ lưu video, đọc DOM hay đếm ca đạt đều không thay thế bước này. Nếu chỉ xem được chuỗi khung hình, ghi rõ giới hạn và chưa kết luận độ mượt.
4. Khi dùng mẫu tham khảo, đặt cạnh kết quả ở tác vụ tương ứng, so bằng chứng cụ thể và chỉ rõ điều chưa đạt. Không tự nhận đã tiếp thu qua mô tả. Tự loại phương án yếu. Trong phạm vi được giao sửa, sửa rồi tự kiểm lại trước khi bàn giao. Nếu chỉ được giao đánh giá, giữ nguyên sản phẩm và chuyển phát hiện thành tiêu chí thử cho UI mới.
5. Báo riêng kết quả kỹ thuật và nhận xét trải nghiệm, kèm phiên bản, thiết bị, thao tác, ảnh hoặc mốc video, tác động tới độc giả và phần chưa kiểm. Thiếu bằng chứng thì để mở nghiệm thu, không chuyển việc kiểm đầu tiên cho chủ dự án. Không đưa nội dung sách, ảnh tài khoản hoặc video riêng lên Git hay CI.

## Kiểm chứng và tiến độ

Môi trường mới: npm ci, browser install/check theo review/BROWSER_TESTING.md. Từ 20/12/2026 áp dụng [kiểm thử theo tầng](review/testing/KEYV_TEST_GATES.md): unit/build và smoke trên mọi push phase, full ở mốc `[full-ci]`, PR/main hoặc chạy tay. Nếu Chromium launch không được và CDN bị chặn dùng Actions; không cần merge main. Không bắt chủ dự án nghiệm thu từng sửa nhỏ; tiếp tục phần độc lập, ghi debt, gom đánh giá tích hợp. Chặn lỗi dữ liệu, crash, sai nội dung/mốc và blocker phụ thuộc; không coi smoke pass là nghiệm thu full/UI. Tra run theo SHA, xem từng bước và artifact; không báo đạt khi CI chưa hoàn thành. Không lặp tải browser vô ích hoặc lách chính sách mạng. Sau sửa mã chạy test/build và hồi quy liên quan; thay UI/dàn trang phải xem ảnh và thao tác desktop/mobile, hỗ trợ cả HTML và HTTP. PWA dùng kiểm tra riêng. Không rebuild xóa dist khi suite đang chạy. Không dùng retry hoặc nới kiểm tra giữ mốc chữ để làm xanh kết quả.

Sau mỗi mốc cập nhật START_HERE.md với trạng thái và việc mở, ghi thêm quyết định cần giữ trong KEYV_PROJECT_MEMORY.md. Đưa ghi chú và bằng chứng được phép lưu lên nhánh bàn giao cùng mã để Cloud sau lấy được. Phân biệt kết quả Windows, Linux, mô phỏng và máy thật. Không dùng số test để nhận UI được duyệt. Không xóa nguồn ZIP gốc hoặc dữ liệu thật. Khi môi trường bị chặn, hoàn tất phần độc lập và báo đúng lý do.
