# KeyV · lưu bằng chứng kiểm thử 0đ

21/12/2026. Chủ dự án đã thiết lập Google Apps Script Web App riêng và hai repository Secrets `KEYV_DRIVE_URL`, `KEYV_DRIVE_TOKEN`. Không commit hoặc in credential; không dịch vụ trả phí, không public tệp, không gửi sách người dùng. Chỉ gửi thư mục đầu ra của các bộ test có fixture công khai/tự dựng. Endpoint Apps Script có thể được gọi không cần Google login, nhưng doPost xác thực token trước khi ghi vào thư mục cố định; rủi ro lạm dụng quota endpoint vẫn tồn tại. Owner có thể thu hồi deployment hoặc đổi token bất cứ lúc nào. Không xem đây là cơ chế sao lưu dữ liệu người dùng.

## Workflow

- Chỉ push/workflow_dispatch ở `refs/heads/codex/keyv-p5` mới truyền Secrets vào bước gửi. PR và nhánh khác không gửi Drive, dùng GitHub artifact fallback.
- Probe gửi token sai (phải bị từ chối) rồi tệp văn bản có commit/run (receipt xác minh tên, byte, id). Không in endpoint/token/response tùy ý.
- Quick và full shard dùng prefix riêng; gom đúng `test-results/` và `playwright-report/` thành tar.gz, chia phần tối đa 3 MiB, tối đa 24 MiB nén/job, manifest SHA-256 cho archive và từng phần. Khi vượt giới hạn, ưu tiên tệp chẩn đoán JSON, MD, TXT và ảnh PNG trong ngân sách. Đọc coverage.partial trong manifest và cảnh báo của job để phân biệt gói rút gọn. Gói này có thể thiếu trace, video hoặc ảnh. Nếu không đóng gói được, gặp lỗi tải lên hoặc timeout, dùng fallback GitHub Artifact giữ 1 ngày. Không tự xóa artifact hiện có hoặc Drive file.
- Tải các phần theo thứ tự manifest, nối byte, xác minh hash, giải nén. Manifest chỉ được gửi sau khi mọi phần đã được tiếp nhận; nếu upload lỗi có thể có phần rời chưa có manifest. Không retry tự động ghi trùng. Link riêng tư lưu trong Actions Job Summary.
- Storage probe/upload và GitHub fallback là bước phụ `continue-on-error`; không thay test assertion/status, không thay retries. Cả hai thất bại thì cảnh báo và giữ logs/Job Summary, không nhận đã có ảnh/trace. CI xanh không đồng nghĩa evidence tồn tại.
- Không mở full regression chỉ để kiểm tra lưu trữ. Kiểm tra quick run thật trước. Không xoá dữ liệu và không mở rộng quyền cho nhánh khác nếu chưa được phép.

### Readback
Drive root validated: [KeyV Artifacts](https://drive.google.com/drive/folders/1Vqsst6QNoICmRleq2nUszp-SS2paMekv). Files inherit private owner permissions. Use connector metadata SHA-256 where available; a successful receipt alone does not prove content integrity. Download manifest and all listed parts through Drive (not anonymous link), then reconstruct in listed order. Example on Linux with all parts in one directory:

```bash
cat quick-<sha>-evidence.tar.gz.part* > evidence.tar.gz
sha256sum evidence.tar.gz  # compare to manifest sha256 before extracting
tar -tzf evidence.tar.gz    # inspect entries
mkdir -p evidence
tar -xzf evidence.tar.gz -C evidence
```

Windows can concatenate binary parts using a script or copy /b; for a one-part archive simply rename the file to evidence.tar.gz. Never store credentials in evidence or expose the Apps Script deployment URL. Drive space is still finite: future retention cleanup requires explicit owner approval, or an independently authorized retention policy.

## Verified pilot
Quick run [50836303511](https://github.com/gitvcloudd/KeyV/actions/runs/50836303511) at `c4ad1455f3a08f6f39f4345aaf1307c4f8423811`: probe and archive upload successful, fallback skipped. 88 unit, 10 file, 10 HTTP, PWA passed, corpus/full skipped. [Run folder](https://drive.google.com/drive/folders/1NIE-EAoBPsDPfYlC9ZLyGHbbRfdOovTP) contains private probe, manifest and archive part. Readback actual archive 1,075,606 bytes and SHA-256 f7ca2b1bcebd29d09c7691adffd551476108fed73d6239cfbbcb45a3171a8d35 matched manifest; opened tar and checked JSON reports, HTML reports and PWA TAP. No full-run load or real fallback test yet.
