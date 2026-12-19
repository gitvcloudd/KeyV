# KeyV · Bàn giao và mở Phiên 5

Ngày 19/12/2026, chủ dự án đã chấp nhận 4H Sequoia v8 để chuyển sang P5. Mục tiêu là ghép đủ tính năng trước khi đánh giá toàn cảnh UI. Không coi đây là duyệt phát hành sản phẩm.

## Nguồn chuẩn và trạng thái

| Phạm vi | Trạng thái |
| --- | --- |
| 4H | Kết thúc vòng nghiệm thu riêng; mã v8 ở 91e3372 và biên bản ở 0332212 |
| P5 | Đã mở phiên; chưa sửa mã chức năng |
| Nhánh phát triển | codex/keyv-p5, kế thừa toàn bộ đầu nhánh 4H tại commit chốt |
| main | Đã hợp nhất 4H v8 theo lệnh của chủ dự án; mốc mã `402e2e7` |
| P6–P9 | Chờ các mốc phụ thuộc; theo kế hoạch hiện hành |

Kết quả v8 đã có: 54 kiểm thử đơn vị, 31 ca HTML, 15 ca HTTP, 2 ca PWA và kiểm tra trang chủ đạt trên Linux. Chưa có xác nhận toàn bộ kiểm thử trên Windows, macOS hoặc Galaxy A57 thật. Không suy ra đã hết lỗi UI. Xem [v8](KEYV_4H_SEQUOIA_V8.md) để tra bằng chứng, số đo và giới hạn.

## Phạm vi P5

Theo [lộ trình P5–P9](KEYV_ROADMAP_P5_PLUS.md), thực hiện theo thứ tự: P5.1 kiểm kê dữ liệu và đường nhập KVB; P5.2 nhập KVB, TXT, EPUB đầy đủ; P5.3 nhập nhiều, hủy/thử lại và phục hồi lỗi; P5.4 quản lý tủ trên thiết bị; P5.5 sao lưu, khôi phục và nối mốc. Chưa triển khai truyện tranh CBZ, PDF, kho trực tuyến hay Drive của các phiên sau.

Việc đầu tiên: đọc `src/types/keyv.ts`, `src/db/storageAdapter.ts`, `src/db/bookMutations.ts`, `src/store/fileIngestActions.ts` và kiểm thử dữ liệu hiện có. Lập mẫu hợp lệ có kết quả kỳ vọng, kiểm tra nhập KVB đến đọc, đóng và mở lại ngoại tuyến, giữ đúng mốc ký tự kể cả tiến độ 0%, dấu trang và chế độ riêng từng sách. Xác định khoảng trống trước khi chọn thay đổi schema. Dùng dữ liệu thử được phép sử dụng; không ghi đè dữ liệu thật.

## Điều giữ từ 4H

Giữ phong cách Sequoia 15, kệ B và ba khu vực Trang chủ, Kho sách, Nguồn & Tệp. Giữ trải nghiệm sách liên tục, mặc định phân trang/giả lập/lật giấy theo từng sách, công cụ nổi thống nhất, chuyển động popup và hỗ trợ giảm chuyển động. Giữ local-first, IndexedDB v2 và mốc chữ; chỉ nâng schema nếu có căn cứ và kiểm chứng di trú. Đọc thử không làm đổi tiến độ.

Đưa các vấn đề về độ mượt trên thiết bị thật, độ rõ header sáng/tối, cảm giác lật giấy, popup và tương tác cảm ứng vào hồi quy khi tích hợp chức năng mới. Chỉ sửa sớm nếu gây cản trở chức năng, mất dữ liệu hoặc lỗi rõ. Đánh giá thẩm mỹ toàn cảnh cùng chủ dự án trên bản tích hợp. Không làm lại giao diện từ đầu.

Sau mỗi phần cập nhật START_HERE.md và KEYV_PROJECT_MEMORY.md, ghi kết quả thực tế, môi trường và việc còn lại. Không tự merge main hay deploy. 
