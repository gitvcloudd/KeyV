# KeyV · Bàn giao phòng đọc

## 14/12/2026 · Kiểm độc lập 4G trên Windows

Nhánh kiểm tra `codex/keyv-4g-windows-review` tiếp nối Dot `b00b0ceb1fa94f57870cb0d7d465aa7d21d28265`. [Biên bản Windows](review/PHIEN_4G_WINDOWS.md). Giữ nguyên nhánh Dot, chưa hợp nhất, chưa triển khai. Chờ kiểm Galaxy A57 ở tab và PWA, cùng quyết định duyệt UI của chủ dự án. Không dùng HTML ngoại tuyến để kết luận cài đặt PWA.

## Đọc trước: Phiên 4G

Phòng đọc đã chuyển sang các mốc 4G.0–4G.8 theo kế hoạch chủ dự án giao sau audit của Codex Windows. Dùng nhánh riêng `dot/keyv-phien-4b-20261213` và [biên bản 4G](review/PHIEN_4G_VERIFICATION.md). Các chỉ dẫn dừng ở 4F bên dưới là lịch sử. Bản HTML đối chiếu chỉ dùng sách thử, không phải bản cài PWA. Chưa hợp nhất hoặc triển khai; chờ vòng nghiệm thu độc lập trên Windows và Galaxy A57.

## Mốc 4A–4F trước Phiên 4G

- [Kế hoạch 1.3](review/PHIEN_4_REVIEW.md) và [bàn giao Dot](review/PHIEN_4_DOT.md) thay hướng dẫn cũ về điểm bắt đầu. Mã main vẫn là 2.3.9. Tiếp tục trên HEAD của `dot/keyv-phien-4b-20261213` sau `ceca0488`. Dot sửa tồn đọng rồi làm hết 4C–4F khi được giao. Codex review sau 4F, chưa merge, chưa deploy.
- Loại hoàn toàn sách nói, TTS, tạo và xuất âm thanh khỏi định hướng dài hạn. Giữ trợ năng.
- [Ổn định 4A theo 1.3](review/PHIEN_4A_1_3_VERIFICATION.md): bảo toàn chỉ mục và mốc khi nội dung đổi.
- [Ổn định 4B theo 1.3](review/PHIEN_4B_1_3_VERIFICATION.md): chống nhấp nháy khi chỉnh khổ, giữ khổ riêng và đúng ký tự khi qua biên chương. Đã nghiệm thu trên máy Dot; còn chờ xác minh viền bìa trên Edge Windows và thiết bị Android thật.
- [Phiên 4C: chữ, giấy và trình bày nội dung](review/PHIEN_4C_1_3_VERIFICATION.md). Bản chạy thử trên nhánh Dot giữ mặc định cuộn dọc và mốc ký tự.
- [Phiên 4D: đọc tập trung và điều hướng](review/PHIEN_4D_1_3_VERIFICATION.md). Các công cụ thu/gọi không dàn lại chữ; tìm và dấu trang tách khỏi việc ghi tiến độ.
- [Phiên 4E: chuyển động bìa và lật giấy](review/PHIEN_4E_1_3_VERIFICATION.md). Cuộn dọc vẫn mặc định; khi phân trang, chọn Lật giấy/Trượt/Không chuyển động trong Aa → Trang.
- [Phiên 4F: PWA và bàn giao](review/PHIEN_4F_1_3_VERIFICATION.md). Đã kiểm cập nhật bị gián đoạn, mở lạnh khi mất mạng và giữ dữ liệu v2. Nhánh tiếp nối sẵn cho tổng duyệt Codex; chưa merge hoặc triển khai. Còn ca cài PWA standalone trên thiết bị thật.

Đọc [AGENTS.md](AGENTS.md) và [ghi nhớ](KEYV_PROJECT_MEMORY.md) ở gốc kho có package.json. 4A và 4B đã ổn định trên nhánh Dot; xem biên bản về giới hạn thiết bị và trình duyệt. Không dùng nhánh cũ, bản ZIP hoặc đường dẫn Windows làm điểm xuất phát. Không công khai dữ liệu thử.

Kiểm thử Cloud/Linux đã chuẩn hóa tại review/BROWSER_TESTING.md. Dùng npm ci, npm run test:browser:install, npm run test:browser:check, npm test, npm run build, npm run test:browser và npm run test:browser:http. Playwright là devDependency đã chốt phiên bản; không cần mô-đun toàn cục. Nếu Cloud bị chặn cài browser, dùng workflow KeyV browser regression trên GitHub Actions Ubuntu và đọc artifact ảnh/báo cáo của chính commit đang kiểm tra. Script thiết lập môi trường: bash scripts/setup-codex-cloud.sh. Xem [biên bản hồi quy sau hợp nhất](review/BROWSER_239_VERIFICATION.md) và [CI Ubuntu 90336e7](https://github.com/gitvcloudd/KeyV/actions/runs/49025628604).

Với PWA, sau khi build chạy `npm run test:pwa`, hoặc `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` trên hồ sơ thử riêng. Không chuyển dữ liệu giữa file.html và origin web bằng cách mở cùng tên sách.
