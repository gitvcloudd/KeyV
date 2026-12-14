# KeyV · bắt đầu từ R4

Nguồn hiện hành là src/ trên nhánh codex/keyv-r4-cloud-handoff-20261214. Không quay lại main 2.3.9 hoặc nhánh Dot cũ. R4 chưa được chủ dự án nghiệm thu UI, chưa deploy.

1. Đọc [bàn giao đầy đủ](CLOUD_HANDOFF.md): yêu cầu, đánh giá, sai lầm cần tránh, bước làm tiếp và giới hạn.
2. Mở [HTML R4 độc lập](KeyV-Phien-4-R4.html), [phòng đọc HTML cũ](references/KeyV-legacy-3.html), [ảnh đối chiếu](review/cloud/COMPARE.html).
3. Đọc [ghi nhớ hiện hành](KEYV_PROJECT_MEMORY.md), [kiểm chứng R4](review/PHIEN_4_R4.md), [thiết lập kiểm thử](review/BROWSER_TESTING.md).
4. Dùng [lời nhắn mở task Cloud](CLOUD_PROMPT.md).

Gói này gồm mã để build, lockfile, 113 ca trình duyệt, 50 đơn vị, kiểm tra PWA, HTML chạy ngay, mốc HTML cũ, KVB mẫu, ảnh gốc chọn lọc và logs. Không gồm node_modules, hồ sơ người đọc hay video lớn.

Trên môi trường mới chạy bash scripts/setup-codex-cloud.sh, npm test, npm run build. Sau đó tự mở trải nghiệm desktop/mobile trước khi kết luận. Chromium phải thực chạy được; nếu cài bị chặn, xử lý theo CLOUD_HANDOFF.md, không chuyển câu trả lời thành vòng giải thích.

Trạng thái đã xác nhận: build 28e9203708c148770d00335f, Windows 50 đơn vị + 113 Edge HTML + 113 Chrome HTTP + 2 PWA đạt. Chưa Android thật. Hạ tầng Cloud mới cần kết quả riêng, không gọi kết quả Windows là kết quả Linux.
