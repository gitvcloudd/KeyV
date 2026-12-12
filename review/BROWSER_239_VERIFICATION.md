# Hồi quy KeyV 2.3.9 trước Phiên 4A

Ngày 13/12/2026, múi giờ Asia/Bangkok. Đã hoàn tất hạ tầng kiểm thử độc lập Windows và kiểm chứng bằng GitHub Actions Ubuntu. Chưa triển khai 4A.

## Nguồn chuẩn sau hợp nhất PR #1 và #2

Dùng nhánh `main`. [Lượt chạy sau hợp nhất](https://github.com/gitvcloudd/KeyV/actions/runs/49025628604) trên commit `90336e7bfbafa2042f6d16f2ff3bb95292526165` đạt 24/24. GitHub Actions Ubuntu 24.04, Node 24 và Chromium 160.0.8195.19 đã cài sạch, khởi động trình duyệt và build thành công. Cả 12 unit test, 6 ca HTML ngoại tuyến và 6 ca HTTP đều đạt ngay lần đầu. Không bỏ qua ca nào. [Lượt kiểm tra nhánh đồng bộ](https://github.com/gitvcloudd/KeyV/actions/runs/49025592964) cũng đạt.

Ca thoát nhanh đo từ ArrowRight đến yêu cầu lưu đầu tiên, không đo thời gian hoàn tất ghi đĩa. Cả hai lần đều dưới giới hạn 220 ms.

| Chế độ | Yêu cầu lưu | Escape | Trạng thái khi Escape | Tải lại |
|---|---:|---:|---|---|
| HTML ngoại tuyến | 55,3 ms | 90,0 ms | closing | p34 |
| HTTP | 60,8 ms | 93,2 ms | closing | p34 |

Đã đối chiếu hai báo cáo JSON và SHA-256 của [gói ảnh và báo cáo riêng tư](https://github.com/gitvcloudd/KeyV/actions/runs/49025628604/artifacts/16638796559) với GitHub. Gói keyv-browser-49025628604-1 có 20.146.243 byte, SHA-256 `1a28bb8b4eca77aebbd05634ce34a36ea718d07292807048dc91e69e4f4f6115`, hết hạn lúc 04:03:28 ngày 16/12/2026 theo giờ Việt Nam.

Cloud đối chiếu đủ 92 tệp với commit hợp nhất, chạy npm ci, 12/12 unit test và build. Cả 63 tệp src và SHA-256 HTML trùng mốc gốc bên dưới. Không đổi quyền CI hoặc dữ liệu. Các giới hạn về thiết bị thật và nghiệm thu thị giác vẫn áp dụng. Commit ghi biên bản sau lượt này chỉ sửa tài liệu. Xem [ghi nhớ](../KEYV_PROJECT_MEMORY.md) để quay lui.

## Lịch sử PR #1 tại 437d3bd

Nguồn sản phẩm: 6fec9d8350e5fbe937d3c8b940081be4ef9aae9a. Commit hạ tầng đã được CI kiểm chứng: 437d3bdd7d40737748435d427a862c4834da97d1. Các cập nhật biên bản sau commit này chỉ sửa tài liệu, không sửa runner/test hoặc src.

Workflow đạt: https://github.com/gitvcloudd/KeyV/actions/runs/49024149977

Artifact: https://github.com/gitvcloudd/KeyV/actions/runs/49024149977/artifacts/16637448718

| Kiểm tra trên Ubuntu 24.04 / Node 24 | Kết quả |
|---|---|
| npm ci | Đạt |
| Cài Chromium và dependencies hệ thống | Đạt |
| Check khởi động browser thật | Đạt, Chromium 160.0.8195.19 |
| npm test | 12/12 đạt |
| npm run build | Đạt |
| HTML tự chứa, ngoại tuyến sau nạp fixture | 6/6 đạt, không retry |
| Web build qua localhost HTTP | 6/6 đạt, không retry |
| Upload ảnh và báo cáo | Đạt, 20.145.175 byte, giữ 3 ngày |

Artifact keyv-browser-49024149977-1 có SHA-256 9211d24cd5cd0a479be1a3099ea0705064c6a44dec8e95fd28739ab384656f05. Hết hạn theo GitHub: 16/12/2026 lúc 03:48:28, giờ Asia/Bangkok. Báo cáo kết quả này vẫn nằm trong Git sau khi artifact hết hạn.

## Các luồng đã kiểm chứng

Ở cả hai cách chạy: đọc tiếp p32 với 0%; di chuyển và lưu p34; gập bìa, xoay 390×844 sang 844×390 rồi mở lại đúng p34; phiên giảm chuyển động gập/xoay/thoát/tải lại đúng p34; thoát nhanh sau di chuyển khi đang gập; chọn chương từ hồ sơ và quay lại đúng hồ sơ/tiêu điểm; lần đầu chờ ở bìa cho tới thao tác mở; đọc thử không ghi đè tiến độ cũ.

Các ca dùng context mới và IndexedDB thật của Chromium, chương 70 đoạn tự tạo. Không nối vào hồ sơ người đọc. Có ảnh thành công ở các mốc và ảnh/trace nếu thất bại. Đã xem ảnh p34 được khôi phục sau đổi hướng; không dùng ảnh này để tuyên bố hoàn thành nghiệm thu thị giác.

## Điều chỉnh runner sau lượt đầu

Lượt 49023475205 ở commit beb582b8b61e6570bc38b40f604148b6e0ad936a đạt 5/6 file và 3/6 HTTP. Ca gập/xoay/mở lại p34 đã đạt ở cả hai transport. Những ca thất bại chờ nút đọc tiếp hoặc gặp chương mẫu thay vì chương đầy đủ.

Nguyên nhân ở thứ tự nạp fixture: thư viện có thể render từ INITIAL_BOOKS khi storageAdapter.init vẫn đang ghi dữ liệu mẫu. Runner ghi chương/tiến độ trong khoảng đó nên có thể bị vòng khởi tạo ghi đè. Đã chờ bản ghi user_prefs, được ghi sau vòng khởi tạo chapters/progress, trước khi ghi fixture. Đồng thời chờ tên cuốn đã chọn trước khi mở và đặt timeout thao tác rõ ràng. Không sửa mã sản phẩm hoặc nới lỏng kỳ vọng p34. Lượt CI mới đạt cả 12 ca browser, không dùng retry để che lỗi.

## Bảo toàn sản phẩm và giới hạn

Đã so blob SHA của đủ 63 tệp trong src với bản bàn giao: không thay đổi. Bản build cục bộ sau thêm devDependency có SHA-256 KeyV-preview.html vẫn là 04cf18670f19a7eae261e8c62df9d3839ded111c582a8234bf6831d2f80db805, trùng mốc tiếp nhận. Không sửa giao diện, hành vi đọc, schema IndexedDB hoặc dependencies runtime. Giữ phiên bản sản phẩm 2.3.9 và quy ước 350 dòng.

Cloud hiện tại chạy npm ci, unit tests, build và liệt kê runner được, nhưng chưa có browser: chuyển root để cài thư viện thất bại, CDN tải browser trả 403. Đã chuẩn bị scripts/setup-codex-cloud.sh và hướng dẫn cấu hình/publish môi trường tái sử dụng; chưa thay đổi hoặc publish môi trường bằng công cụ phiên này. GitHub Actions là nơi thực chạy browser độc lập, không phải máy Windows local.

Project Chrome/Edge và lệnh cũ tương thích đã được liệt kê hợp lệ; chưa chạy Chrome/Edge Windows trong vòng này. Chưa kiểm thử Android vật lý, Firefox, khung ChatGPT Desktop, PWA hoặc toàn bộ ma trận Phiên 4. Sáu ca mỗi transport là baseline 2.3.9, chưa thay thế nghiệm thu 4A hoặc 4B.

## Bàn giao tại thời điểm PR #1 chưa hợp nhất

Đọc review/BROWSER_TESTING.md và START_HERE.md để cài/chạy. Nhánh làm việc codex/keyv-browser-testing, PR https://github.com/gitvcloudd/KeyV/pull/1. Sau hợp nhất, dùng main theo mục nguồn chuẩn ở đầu tệp.

Commit chốt báo cáo dùng [skip ci] vì chỉ sửa tài liệu sau khi mã/test đã đạt tại commit ghi trên. Không coi head tài liệu là một lượt kiểm thử mới. Nếu sau này bật required checks cho mọi head, cần bỏ skip và chạy lại theo quy tắc kho. Không dùng skip cho thay đổi mã, test, lockfile hoặc workflow.

Chưa bắt đầu 4A. Khi triển khai, giữ bộ hồi quy này làm baseline, bổ sung các ca 4A riêng. Quay lui hạ tầng bằng revert các commit kiểm thử/tài liệu trên nhánh; không cần rollback dữ liệu vì không có migration. Không merge hoặc deploy tự động trong nhiệm vụ này.
