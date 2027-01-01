# KeyV · Phần còn mở của P5

Ngày 01/01/2027. [Bàn giao F2](../../CLOUD_HANDOFF.md) · [Phạm vi tổng](KEYV_ROADMAP_P5_PLUS.md) · [Tiêu chí A1 đến F2](KEYV_P5_REPAIR_PLAN.md).

A1 đến F2 đã chạy trên Chromium Linux. P5 còn mở theo tiêu chí P5.1 đến P5.5. G1 đến G6 là kế hoạch đề xuất để hoàn thiện, chưa có mã G. Không dùng G thay các mốc P6 đến P9.

## Thứ tự xử lý khi được giao tiếp tục

| Phiên | Việc cần làm | Bằng chứng để đánh giá |
|---|---|---|
| G1 · Độ phủ định dạng | Đối chiếu [tiêu chí Engine](KEYV_P5_CORE_AUDIT.md) với từng adapter. Ưu tiên mẫu PRC và AZW gốc không DRM. Thêm MOBI, AZW3, TXT nhiều bảng mã, MD, HTML, KVB/JSONL và DOCX có hình, bảng, trường Word. | Ma trận từng biến thể, tệp thật hoặc tự tạo, mở lại ngoại tuyến, nội dung mất hoặc biến đổi và cảnh báo. Không dùng bản đổi đuôi thay mẫu gốc. |
| G2 · Sách lớn | Đo giới hạn nhập 32 MiB/tệp, hàng đợi hỗn hợp, bộ nhớ cực đại, hủy, thiếu chỗ, thử lại và cách xử lý theo phần. | Đo trước và sau trên cùng tệp, thử sát ngưỡng hai phía. Không chỉ tăng trần. Kiểm lại nguồn và kho sau lỗi. |
| G3 · Dữ liệu | Kiểm tìm kiếm có và không dấu, trạng thái kệ qua ba trang, gỡ nội dung và xóa hồ sơ. Tái hiện mất tùy chỉnh HTML khi tải lại, đóng hẳn, đổi tên, nâng bản và mở hai tab. Kiểm sao lưu hồ sơ và kèm nguồn, giới hạn 64 MiB nguồn và 128 MiB bản sao. | Thử phục hồi vào kho trống và kho có dữ liệu, hủy giữa chừng, thiếu nguồn, xung đột, hỏng tệp, nhập lại hai lần. So byte nguồn, mốc 0%, dấu trang, dữ liệu cũ. Đề xuất cách chia bản sao lớn có kiểm chứng. |
| G4 · EPUB | Kiểm EPUB 2/3, nav/NCX thiếu hoặc nhãn lệch, OPF chung chung, nhiều chương cùng tệp và ngược lại, bảng, thơ, chú thích chéo, phông, chữ đầu và ảnh. | So văn bản, đích và ảnh cùng đoạn ở hai chế độ. Kiểm hai gói ZIP lỗi vẫn bị từ chối an toàn. Phân biệt giới hạn định dạng với lỗi nguồn. |
| G5 · Sử dụng lâu | Lật nhiều trang, chuyển sách lớn, nhập lô, đổi kiểu, đo mở sách, tìm kiếm, hủy và bộ nhớ sau đóng. | Lặp ít nhất ba lượt cùng điều kiện, ghi trung vị và khoảng dao động. Tách chi phí quay video khỏi đo hiệu năng. |
| G6 · Tích hợp | Kiểm kho cũ và mới, mô phỏng và máy thật, video bìa, lật, cuộn, quay lại, giảm chuyển động, đổi hướng. | Quick và Full đúng SHA, HTML, HTTP, PWA riêng. Ghi rõ ca chưa thể kiểm. Chưa nghiệm thu Windows và Galaxy A57 thật. |

Bắt đầu G1 bằng việc kiểm kê từng dòng P5 trong lộ trình và tạo danh sách mẫu có quyền dùng. Nếu thiếu mẫu, ghi rõ rồi làm phần độc lập. Lỗi mất dữ liệu, mở nhầm sách, sai mốc hoặc báo thành công giả ưu tiên trước các bước phụ thuộc.

## Giới hạn phạm vi

P5 xử lý dữ liệu cục bộ và khả năng chuyển máy qua tệp. Định danh trực tuyến và đồng bộ cloud thuộc P9. [Thiết kế giao diện mới](KEYV_P5_UI_RESEARCH.md) là luồng riêng chưa chọn phong cách. Không tự đóng P5, chuyển mốc định dạng, triển khai cloud hoặc merge.
