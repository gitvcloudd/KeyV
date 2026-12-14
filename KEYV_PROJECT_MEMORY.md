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
- Điều khiển Liquid Glass có nền trung tính, nhận nhẹ sắc của giấy hiện tại. Chế độ giảm độ trong dùng nền rõ, không lọc cảnh phía sau.
- Sáu serif trong picker, ba họ được đóng gói; legacy font registry chỉ tương thích lựa chọn đã lưu. Không mở lại danh sách 30 phông.
- Mặc định R4 giãn dòng 1,60, cách đoạn .25 em, cỡ 19 px; giá trị đã lưu thắng mặc định.
- Local-first, đủ dùng miễn phí; tài khoản/sync kho người dùng chưa được xây. Không thêm backend trả phí.
- Notebook để sau, bỏ audio/TTS, KeyV Editor và SPEDIT là công việc/chat tương lai.

## Vòng chỉnh khổ sách, mép trang và kính · Cloud · 14/12/2026

- Nhánh `codex/keyv-r4-paper-glass` từ R4 `89d40cc`. Trên desktop, dải mép nhô ra ngoài mặt giấy và dày theo số trang đã đọc. Ở 1707×944, mặt giấy vẫn rộng 1.402 px và dải mép bên phải đầu chương khoảng 29 px. Ở 390×670, mặt giấy giữ bề ngang khoảng 376 px, giảm chiều cao từ 656 xuống 616 px. Khoảng thở dọc áp dụng cho sách vật lý trên màn hình dọc từ 375×600 trở lên. Màn hình nhỏ hơn giữ khoảng đệm cũ. Bìa, trang giới thiệu và nội dung dùng chung khổ. Khoảng hở dùng cho chuyển động bìa trừ vùng an toàn của hệ thống.
- Trắng dịu dùng `#FCFCFB` trên nền xám đá ấm. Thanh công cụ và popup lấy sắc nhẹ từ giấy. Chromium áp dụng khúc xạ tại mép bằng bộ lọc SVG trên cảnh web phía sau, có nền rõ cho chế độ giảm độ trong và hiệu ứng làm mờ cho trình duyệt chỉ hỗ trợ blur.
- Đối chiếu cùng chương Biên giới Khoa học, chữ Literata 19 px, trên Chromium Cloud. Bản HTML và ảnh trước/sau ở `/workspace/scratch/keyv-r4-paper-glass`. Màn hình điện thoại là mô phỏng. Chờ duyệt giao diện và kiểm tra trên thiết bị thật.
- Build Cloud `981a51bdc922e8abd9ad9ddb`, 50 unit test, 11 ca hồi quy HTML và 2 ca PWA đạt. Bộ HTTP đạt 112/114 trong lượt ba worker. Hai ca chạm thời hạn 30 giây về WebGL trang chủ và đọc tiếp sau xoay đều đạt khi chạy riêng, với thời gian 15,7 và 14,8 giây. Đã mở chính tệp bàn giao trong phiên Chromium ngắt mạng, qua bìa, trang giới thiệu và nội dung, thử toàn màn hình, đổi giấy và đóng cài đặt trả tiêu điểm về Aa.
- Thay đổi màu và hình học hiển thị dùng cấu hình hiện có, không cần chuyển đổi dữ liệu. Mốc quay lui là `89d40cc` trên nhánh bàn giao R4.

## Công việc tiếp theo

Tự trải nghiệm R4 và mốc HTML cũ trên desktop/mobile, xem ảnh LaziBook. Xử lý sai lệch cụ thể còn tái hiện được và giao HTML + ảnh trước/sau. Không dừng ở audit kỹ thuật hoặc chỉ ghi nhớ để làm sau. Không tự mở Phiên 5.

Nợ cần theo dõi: cascade CSS nhiều lớp, Android GPU chưa kiểm; paginator vẫn đo DOM/CSS columns mặc dù source/mốc lưu độc lập DOM. Chỉ hợp nhất khi có ảnh hồi quy, không viết lại vì khẩu hiệu 350 dòng.
