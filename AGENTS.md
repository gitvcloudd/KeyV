# KeyV

Làm việc tại gốc kho chứa `package.json`. Đọc [START_HERE.md](START_HERE.md) và phần hiện hành của [KEYV_PROJECT_MEMORY.md](KEYV_PROJECT_MEMORY.md). Với phòng đọc, xem thêm [kế hoạch Phiên 4](review/PHIEN_4_REVIEW.md). Các đường dẫn Windows, bản ZIP và nhật ký cũ chỉ để đối chiếu.

## Phạm vi

- Trong nhiệm vụ đã giao, tự chọn cách làm, kiểm tra kết quả và sửa lỗi. Khi một bước bị chặn, tiếp tục phần độc lập và nêu rõ phần còn thiếu. Hỏi trước khi thay đổi kết quả cần giao hoặc mở rộng phạm vi. Khi được giao Phiên 4, theo [bàn giao Dot](review/PHIEN_4_DOT.md), tiếp tục từ nhánh 4B đến hết 4F. Codex review sau 4F.
- Giữ local-first, mục tiêu miễn phí, dữ liệu v2 và các quyết định giao diện đã chốt. Giữ luồng bìa 2.3.9 và tinh chỉnh mobile của 4B, đọc lần đầu từ bìa, đọc tiếp tại mốc hợp lệ kể cả 0%. Bản thử không ghi tiến độ thật. Giữ hỗ trợ giảm chuyển động và hủy an toàn.
- Với TS, TSX và CSS, 350 dòng là ngưỡng xem xét. Khi vượt ngưỡng, giải thích ngắn vì sao giữ chung hoặc tách theo trách nhiệm. Không nén mã cho vừa số dòng.

## Kiểm chứng và bàn giao

Chạy `npm ci`, `npm test` và `npm run build`. Với thay đổi giao diện, trình đọc, lưu trữ hoặc kiểm thử trình duyệt, làm theo [hướng dẫn Playwright](review/BROWSER_TESTING.md) cho cả HTML ngoại tuyến và HTTP. Ghi rõ commit, môi trường, kết quả và giới hạn. Phân biệt thiết bị thật với mô phỏng và nghiệm thu thẩm mỹ với kiểm tra tự động.

Sau mỗi mốc, cập nhật trạng thái hiện hành và ghi vào nhật ký các thay đổi, bằng chứng, ảnh hưởng dữ liệu, cách quay lui. Giữ nguyên bản ZIP 2.3.9.

## Bảo mật và quyền hạn

Giữ kho, sách mẫu và báo cáo kiểm thử riêng tư. Dùng hồ sơ thử riêng. Tuân thủ phạm vi mạng, quyền cài đặt và quyền đọc của CI trong [hướng dẫn kiểm thử](review/BROWSER_TESTING.md). Không tự triển khai, công khai dữ liệu hay thay đổi thanh toán.
