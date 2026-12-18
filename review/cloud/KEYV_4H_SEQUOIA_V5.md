# KeyV 4H · Sequoia v5

Bản chờ nghiệm thu tiếp theo 5e3dffb trên codex/keyv-4h-sequoia. Giữ main, chưa triển khai, chưa mở P5. Chủ dự án yêu cầu đồng bộ popup, mặt trong bìa trắng, chuyển hai chiều ở chế độ dọc và sửa nền ngừng khi rê chuột.

## Thứ tự đầu sách đề xuất

Mặt trong bìa trắng, trang tên, giới thiệu nếu có tóm tắt, sau đó chương 1. Người đọc nhận diện tác phẩm và tác giả ngay ở trang phải khi mở khổ đôi. Lần lật tiếp theo có thể đọc giới thiệu ở trái và chương đầu ở phải. Khổ đơn dừng riêng trên mặt trắng rồi mới tới trang tên. Không chèn văn bản tóm tắt vào các khối KVB. Phần giới thiệu dùng cột riêng, có mặt trên lá giấy khi lật và lúc đo trước chương liền kề. Giữ mốc theo ký tự, không tạo mốc đọc cho mặt trắng. Vào thẳng chương từ mốc đã lưu vẫn được ưu tiên.

## Cuộn dọc

Dùng bìa tĩnh, trang tên và giới thiệu riêng. Có nút đi ngược ở đầu và đi tiếp ở cuối phần. Không tạo nút chương kế khi đọc trích hoặc ở chương cuối. Vẫn kiểm tra dữ liệu sẵn có trước khi chuyển chương. Khi chạm ranh giới trong cùng thao tác thì dừng. Lần lăn mới sau 210 ms có thể qua ranh giới. Ngưỡng tổng theo điểm ảnh quy đổi là 60 cho đầu sách và 160 cho chương. Đổi hướng bắt đầu nhịp mới. Vuốt phải bắt đầu ngay ranh giới, dọc ít nhất 52 hoặc 78 px tương ứng. Giữ hành vi chọn chữ, bảng, hộp thoại và thu phóng. Trên màn hình hẹp, cuộn trong chương sẽ thu công cụ nổi. Chạm giữa trang để gọi lại. Kiểm tra trên A57 và bàn rê thật, đặc biệt quán tính và đoạn giới thiệu dài.

## Điều khiển và nền

Các bảng nổi dùng bán kính 13 px, nhóm 9 px, trường nhập và nút 7 px. Thống nhất trạng thái chọn và nút đóng, làm mảnh thanh cuộn theo khả năng trình duyệt. Bỏ điều kiện dừng vẽ 240 ms sau đầu vào. Chỉ theo dõi sự kiện cuộn để điều tiết nhịp, vẫn vẽ khi rê chuột. Giữ giảm chuyển động, chế độ tĩnh và tạm nghỉ khi ẩn. Kiểm thử WebGL đếm lần vẽ giữa các sự kiện con trỏ liên tiếp, không chứng nhận tốc độ khung hình thiết bị.

## Tái hiện

Chạy npm run build, đầu ra dist/KeyV-preview.html. Dùng npm test và npm run test:pwa. Kiểm tra Chromium với bookSequence4g, sequoiaV5, scrollFrontMatter, readerFollowup và turnContinuity4g. Khi đối chiếu tiêu đề dùng phần tử trực tiếp trong .reader-right-page vì hiệu ứng còn có bản sao tạm thời. Các bài cũ giả định một lần lật từ bìa khổ đơn đi thẳng tới tiêu đề hoặc lăn mạnh lên ở đầu chương không chuyển phần cần đối chiếu lại. Chưa chạy toàn bộ kho kiểm thử và chưa có bằng chứng trên macOS hoặc Samsung thật.

Bản phụ Bến tàu mùa gió gồm ba chương ngắn do trợ lý viết để kiểm tra nút và cử chỉ. Dùng một bản sao riêng của mã v5, chạy git apply review/cloud/KEYV_4H_V5_DEMO.patch rồi npm run build. Bản thử dùng riêng IndexedDB keyv_demo_v5_ben_tau, các tùy chọn chung trong localStorage có thể cùng nguồn với bản chính. Không áp dụng bản vá này vào sản phẩm. Đã thử trên Chromium 430 × 691 và 1440 × 900, mở bìa tới chương 1, bấm sang chương 2, lăn mạnh tới chương 3, bấm quay lại chương 2.
