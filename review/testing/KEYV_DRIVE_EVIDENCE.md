# KeyV · lưu bằng chứng kiểm thử 0đ

21/12/2026. Chủ dự án đã thiết lập Google Apps Script Web App riêng và hai repository Secrets `KEYV_DRIVE_URL`, `KEYV_DRIVE_TOKEN`. Không commit hoặc in credential; không dịch vụ trả phí, không public tệp, không gửi sách người dùng. Chỉ gửi thư mục đầu ra của các bộ test có fixture công khai/tự dựng. Endpoint Apps Script có thể được gọi không cần Google login, nhưng doPost xác thực token trước khi ghi vào thư mục cố định; rủi ro lạm dụng quota endpoint vẫn tồn tại. Owner có thể thu hồi deployment hoặc đổi token bất cứ lúc nào. Không xem đây là cơ chế sao lưu dữ liệu người dùng.

## Workflow

- Chỉ push/workflow_dispatch ở `refs/heads/codex/keyv-p5` mới truyền Secrets vào bước gửi. PR và nhánh khác không gửi Drive, dùng GitHub artifact fallback.
- Probe gửi token sai (phải bị từ chối) rồi tệp văn bản có commit/run (receipt xác minh tên, byte, id). Không in endpoint/token/response tùy ý.
- Quick và full shard dùng prefix riêng; gom đúng `test-results/` và `playwright-report/` thành tar.gz, chia phần tối đa 3 MiB, tối đa 24 MiB nén/job, manifest SHA-256 cho archive và từng phần. Nếu quá giới hạn, lỗi hoặc timeout, dùng fallback GitHub Artifact giữ 1 ngày. Không tự xóa artifact hiện có hoặc Drive file.
- Tải các phần theo thứ tự manifest, nối byte, xác minh hash, giải nén. Manifest chỉ được gửi sau khi mọi phần đã được tiếp nhận; nếu upload lỗi có thể có phần rời chưa có manifest. Không retry tự động ghi trùng. Link riêng tư lưu trong Actions Job Summary.
- Storage probe/upload và GitHub fallback là bước phụ `continue-on-error`; không thay test assertion/status, không thay retries. Cả hai thất bại thì cảnh báo và giữ logs/Job Summary, không nhận đã có ảnh/trace. CI xanh không đồng nghĩa evidence tồn tại.
- Không mở full regression chỉ để kiểm tra lưu trữ. Kiểm tra quick run thật trước. Không xoá dữ liệu và không mở rộng quyền cho nhánh khác nếu chưa được phép.
