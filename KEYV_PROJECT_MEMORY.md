# KeyV · ghi nhớ hiện hành · 14/12/2026

## Nguồn và trạng thái

- Nhánh: codex/keyv-r4-cloud-handoff-20261214. Nguồn src/, R4 nối tiếp bundle NEW DONE PHASE 4.
- main tại aaa7bb7 là mốc trước bàn giao; nhánh Dot 4B/4F và tài liệu cũ không phải nguồn tiếp tục.
- Sản phẩm đã qua Windows 50 đơn vị, 113 Edge file, 113 Chrome HTTP, 2 PWA; build 28e9203708c148770d00335f. UI chưa được duyệt, chưa Android thật, chưa deploy.
- Bàn giao đầy đủ ở CLOUD_HANDOFF.md. Lịch sử nguyên văn trước dọn ở review/history/LOCAL_MEMORY_PRE_CLOUD.md.

## Những quyết định phải giữ

- Kế thừa HTML cũ và tham chiếu LaziBook về cách dùng; visual được sáng tạo nhưng vị trí, tương quan và hành vi đã chốt phải giữ.
- Desktop/mobile tối ưu đồng thời. Công cụ ẩn không ăn diện tích giấy; không kéo khổ trên điện thoại. Trang giới thiệu không tự hiện toolbar.
- Lần đầu từ bìa, đọc tiếp vào đúng mốc hợp lệ kể cả 0%. Preview không ghi tiến độ thật. Dữ liệu v2 và mốc ký tự phải an toàn qua reflow, đổi hướng, đóng/mở, tìm kiếm.
- Cùng canvas bìa–giới thiệu–nội dung, chuyển động nhẹ; cứng quay cánh, mềm cong. Không thêm nút bỏ qua để né lỗi.
- Liquid Glass trung tính cho điều khiển, không lấy màu giấy làm màu popup. Giấy không phải kính.
- Sáu serif trong picker, ba họ được đóng gói; legacy font registry chỉ tương thích lựa chọn đã lưu. Không mở lại danh sách 30 phông.
- Mặc định R4 giãn dòng 1,60, cách đoạn .25 em, cỡ 19 px; giá trị đã lưu thắng mặc định.
- Local-first, đủ dùng miễn phí; tài khoản/sync kho người dùng chưa được xây. Không thêm backend trả phí.
- Notebook để sau, bỏ audio/TTS, KeyV Editor và SPEDIT là công việc/chat tương lai.

## Công việc tiếp theo

Tự trải nghiệm R4 và mốc HTML cũ trên desktop/mobile, xem ảnh LaziBook. Xử lý sai lệch cụ thể còn tái hiện được và giao HTML + ảnh trước/sau. Không dừng ở audit kỹ thuật hoặc chỉ ghi nhớ để làm sau. Không tự mở Phiên 5.

Nợ cần theo dõi: cascade CSS nhiều lớp, Android GPU chưa kiểm; paginator vẫn đo DOM/CSS columns mặc dù source/mốc lưu độc lập DOM. Chỉ hợp nhất khi có ảnh hồi quy, không viết lại vì khẩu hiệu 350 dòng.
