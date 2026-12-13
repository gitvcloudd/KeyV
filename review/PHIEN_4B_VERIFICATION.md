# KeyV · Phiên 4B: dàn trang và khổ sách

## Phạm vi

Nhánh thử tiếp nối đúng mốc `d2bdc91` (4A và phòng đọc mobile), không hợp nhất `main`. Chủ dự án yêu cầu đúng hai subagent nội bộ của Dot; một làm bộ dàn trang/neo, một làm điều khiển/khổ và biên chương. Dot tích hợp và kiểm thử trên máy Cloud riêng. Không dùng Windows của chủ dự án, không tạo tác vụ Work/Codex Cloud, không đổi quyền repo, không công khai sách mẫu.

## Trải nghiệm

- **Cuộn dọc** vẫn là mặc định. Trong nội dung chương dùng **Chế độ đọc** để chọn Tự động, 1 trang hoặc 2 trang. Bố cục tự về 1 trang khi không đủ chỗ, giữ lựa chọn 2 trang khi mở rộng lại; dùng hai ngưỡng để tránh chớp ở điểm chuyển.
- Dùng **Trang trước/Sau** để đi qua trang đơn hoặc cặp trang. Số trang là số trong chương, không phải phần trăm sách. Nếu trang cuối lẻ, trang còn lại không sinh thêm số. Nếu tới biên, chỉ mở đúng chương kế/liền trước khả dụng. Trang cuối lẻ không tạo một bước sang trang trắng. Chương thiếu, lỗi hay bản thử không làm nhảy qua khoảng trống hoặc ghi đè mốc.
- Trên khung rộng, kéo một trong hai tay nắm để đổi khổ giấy quanh tâm đang đứng yên. Không phóng cỡ chữ theo khổ. Nhấp đúp để trả lại khổ mặc định, dùng phím mũi tên khi tay nắm có tiêu điểm; Escape, mất chạm hoặc xoay hủy thao tác kéo. Khổ lưu theo môi trường trình duyệt, không áp lên điện thoại hẹp.
- Sau phản hồi về mép giấy mobile quá sát, đối chiếu HTML phòng đọc cũ do chủ dự án gửi: bản cũ dùng lề bên trong 20 px và làm nhẹ khung bìa trên điện thoại. Bản 4B cuối tăng lề ngoài của riêng chế độ chia trang dọc từ 8 lên khoảng 17 CSS px ở 390 × 844, làm viền bìa cứng mảnh hơn. Chiều cao vùng đọc, cỡ chữ, luồng cuộn và desktop giữ nguyên. Không phục dựng menu hoặc hiệu ứng lật của bản cũ trong 4B.
- Áp dụng cùng neo chữ 4A cho chế độ cuộn và chia trang. Khi phông tải xong, đổi cỡ chữ, đổi khổ, đổi chế độ, xoay, gập/mở bìa hoặc tải lại không làm tăng tiến độ. Khi người đọc thực sự chuyển trang hoặc vượt biên vào chương hợp lệ đã hiển thị, chỉ ghi vị trí nguồn. Giữ 650 ms của bìa, hành vi đọc thử, v2 IndexedDB và ứng xử bản nhập thiếu.

## Cơ chế dàn trang

Trình duyệt chia cột từ **một** chương React đang dựng. Dùng vị trí từng mảnh cột thực thay vì nhân chiều rộng đã làm tròn. Bản đồ tạm dùng khoảng nửa mở UTF-16 và DOM Range, không lưu ra IndexedDB. Neo vẫn là chapterKey/blockId/contentRevision/độ lệch ở ranh giới cụm chữ. Dùng số thứ tự trong mục lục từ sidecar cho chuyển chương; xác minh nội dung của đúng đích, giữ mốc cũ khi đích không còn hợp lệ. Bảng quá rộng/cao có vùng cuộn trong trang; không bắt đầu các chức năng trình bày 4C ở đây.

## Nghiệm thu trên Cloud Dot

- Cài sạch và build production đạt. Kiểm tra khởi động Chromium đạt. 24/24 unit, 28/28 HTML ngoại tuyến và 28/28 HTTP, tổng 80 lượt. Hai bộ browser chạy tuần tự với trần CLI 360 giây trên Cloud; không đổi cấu hình workflow.
- Bản đọc thử Tam Thể 1: đối chiếu toàn bộ 29.255 đơn vị văn bản UTF-16 và 22.884 cụm chữ có hình học, duyệt xuôi rồi lùi. Khung 390 × 844 sau chỉnh lề dàn 52 trang đơn; 1440 × 900 dàn 41 trang thành 21 lượt mở cặp, lượt cuối chỉ trang 41. Chương tổng hợp có dấu tổ hợp, emoji nhiều mã, thơ, bảng, code và kiểu chữ chạy liền cũng được đối chiếu; một chương được dựng tại mỗi thời điểm.
- Kiểm tra độc lập neo ở giữa một cụm emoji trong đoạn dài sau tăng/giảm cỡ chữ, sau kéo cả hai tay nắm, đổi Cuộn/Trang đơn/Trang đôi, thu tới 320 × 568, xoay ngang 844 × 390, trở lại desktop 2560 × 1600 và gập/mở. Đi tới rồi lùi về đúng neo nguồn; thay bố cục không đổi mốc đã lưu.
- Từ chương 1 qua chương 2 rồi thoát và tải lại: chỉ nạp thân chương 2 và đọc lại đúng thân đó trong giao dịch xác minh lưu; một lần ghi mốc khi đích hiện. Xoá riêng chương 2 trong test và giữ chương 3: đứng tại chương 1, không lấy thân chương 3, không ghi tiến độ.
- Các Chromium CSS viewport mới gồm điện thoại 320/390, 844 × 390, 1024 × 768, desktop 1440 × 900 và 2560 × 1600; kiểm tra tay nắm/cân tâm riêng ở desktop. Chụp thật trình duyệt để đối chiếu, không dùng ảnh Actions. Các số không phải kết quả Android/Windows thật.

## Hai nghìn bốn trăm chương

| Thao tác | Trung vị ms, trước → sau | Lần đọc thân chương | JS heap lấy mẫu (MiB) |
|---|---:|---:|---:|
| Mở Hồ sơ/mục lục | 147.8 → 106.8 | 0 → 0 | 11.63 → 11.09 |
| Đọc tiếp ở chương 2.400 | 429.8 → 136.0 | 1 → 1 | 12.55 → 12.54 |

Sau 100 lần chuyển trang tiến/lùi trên bản thử Tam Thể ở 1440 × 900, số chương đang dựng vẫn bằng 1. Lô thao tác mất 2284 ms; JS heap sau GC lấy mẫu 5.16 → 5.37 MiB. Đây là phép thăm dò vòng lặp không hoạt ảnh, không phải ngưỡng hiệu năng hay bằng chứng tốc độ thiết bị.
Khi đổi chiều cao viewport 820 ↔ 900 px ở bề ngang 1440, trung vị 5 lần đo xây lại bản đồ trang là 0.50 ms; chỉ tính riêng bản đồ, không phải toàn bộ độ trễ giao diện.
Đo trong cùng máy, Node 24.24.0, Chromium 151.0.7922.34, màn 1440 × 900, cùng dữ liệu chỉ mục giả lập đã nạp sẵn, một lượt làm ấm và trung vị năm lượt. Đo mở Hồ sơ tới khi thấy hàng mục lục và vào đích trực tiếp bằng mốc đọc tiếp. Chờ thao tác tải thẻ trang chủ độc lập sau khi thoát phòng đọc trước khi đo; không tính khởi tạo kho. MiB là JS heap lấy mẫu, không phải toàn bộ RAM/VRAM. Số ms là quan sát trong những lượt này, không dùng để khẳng định tốc độ tăng trên thiết bị người dùng. Đo tiến/lùi liên tục là mô phỏng, không suy diễn FPS Android.

## Giới hạn và quay lui

Chỉ một tác phẩm thật đã kiểm trọn chương trong lượt này; chưa tuyên bố tương thích rộng với mọi định dạng. Có fixture cấu trúc tổng hợp thay vì lấy thêm sách riêng của người dùng. Chưa kiểm chứng native A57, Windows Chrome/Edge hoặc Firefox trên máy thật. Không làm 4C, thao tác vuốt nâng cao 4D, hiệu ứng lật giấy 4E, PWA 4F, không deploy hay chạy GitHub Actions lượt này. Quay lui bằng mốc thử trước 4B `d2bdc91`; `main` không đổi. Mốc theo ký tự tương thích 4A, còn khổ/chế độ chỉ nằm trong cài đặt trình duyệt. Không giả định hai tệp HTML tách tên chia sẻ dữ liệu.


Bản HTML kiểm thử riêng: `KeyV_Phien_4B_LeThoang.html`, SHA-256 `da456dbef515a91978d5b6b99d795d780c469255c8b574a1feaf71a6f1073220`.
