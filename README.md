# KeyV · R4 Cloud handoff

Đọc [START_HERE.md](START_HERE.md) trước. [Bàn giao](CLOUD_HANDOFF.md) là hướng dẫn hiện hành; tài liệu review/history chỉ để tra lịch sử.

React 18 / TypeScript / Vite, local-first IndexedDB v2, phòng đọc cuộn và phân trang, PWA. Chưa triển khai, UI chờ duyệt.

- Chạy ngay: KeyV-Phien-4-R4.html. index.html là entry của Vite, phải chạy qua dev/build server.
- Chạy mã nguồn: npm ci, npm run dev.
- Build: npm run build; dist/KeyV-preview.html là HTML ngoại tuyến, dist/index.html là bản HTTP/Vercel.
- Cloud setup: bash scripts/setup-codex-cloud.sh.
- Kiểm chứng: npm test; npm run test:browser; npm run test:browser:http; npm run test:pwa.

Ảnh: review/cloud/COMPARE.html. Mốc phòng đọc: references/KeyV-legacy-3.html. KVB mẫu: references/sample_blocks.kvb.jsonl.
