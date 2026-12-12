# KeyV · 2.3.9 · 13/12/2026

Nguồn phát triển là gốc kho GitHub chứa `package.json`. Xem [AGENTS.md](AGENTS.md) và trạng thái hiện hành ở đầu [KEYV_PROJECT_MEMORY.md](KEYV_PROJECT_MEMORY.md). Các đường dẫn Windows cũ chỉ để đối chiếu.

Kiểm thử Cloud/Linux đã chuẩn hóa tại review/BROWSER_TESTING.md. Dùng npm ci, npm run test:browser:install, npm run test:browser:check, npm test, npm run build, npm run test:browser và npm run test:browser:http. Playwright là devDependency đã chốt phiên bản; không cần mô-đun toàn cục. Nếu Cloud bị chặn cài browser, dùng workflow KeyV browser regression trên GitHub Actions Ubuntu và đọc artifact ảnh/báo cáo của chính commit đang kiểm tra. Script thiết lập môi trường: bash scripts/setup-codex-cloud.sh. Báo cáo baseline đã đạt tại review/BROWSER_239_VERIFICATION.md; dùng nhánh codex/keyv-browser-testing hoặc main sau khi PR #1 đã merge.

Đọc review/PHIEN_4_REVIEW.md bản 1.2, các mốc mới nhất của KEYV_PROJECT_MEMORY.md và review/LAZIBOOK_WEB_2026-12-13.md. Chưa bắt đầu 4A. Xác minh bằng npm ci, npm test, npm run build. Nếu Node không mở rộng wildcard khi chạy test trên Linux, chạy node --test tests/*.test.cjs trong shell. Kiểm thử trình duyệt riêng cần Playwright và browser tương thích.

Sau khi chủ dự án yêu cầu triển khai, bắt đầu 4A. Giữ dữ liệu v2, luồng bìa và đọc tiếp 2.3.9. Cập nhật ghi nhớ và lưu thay đổi sau mỗi mốc. Chưa triển khai Vercel, chưa tích hợp SPEDIT, KeyV Editor hoặc Notebook. Kho riêng vì nguồn có chương đọc thử. Không công khai sách mẫu.
