# KeyV · Ổn định Phiên 4B theo kế hoạch 1.3

Ngày 13/12/2026. Đi tiếp từ `64a9ae7` trên nhánh `dot/keyv-phien-4b-20261213`, kế thừa Lề Thoáng `ceca0488` và ổn định mốc 4A. Mã chính `main` vẫn là 2.3.9. Đợt này không thêm hiệu ứng lật giấy hay PWA, không đổi giao diện trang chủ. Cuộn dọc vẫn là mặc định.

## Thay đổi và bằng chứng

- **Hai ngưỡng khi kéo và khi đổi khổ cửa sổ.** Trên 1440 × 900, cỡ chữ mặc định, mode Tự động, khi giữ tay kéo ở cả hai phía, chuỗi khổ 696 → 694 → 696 → 752 → 754 px trước đây có thể bật qua lại; nay số cột đi 2 → 1 → 1 → 1 → 2. Khi đổi chiều rộng khung 1115 → 1112 → 1115 → 1198 → 1199 px, chuỗi cột cũng 2 → 1 → 1 → 1 → 2. Đã thử nhả ở dải giữa, vị trí ngang ban đầu, hủy/thoát thao tác kéo, viewport đổi/xoay, phím và nhấp đúp. Đổi bố cục không tự ghi tiến độ.
- **Khổ riêng từng lựa chọn.** Tự động, Trang đơn và Trang đôi nhớ tỷ lệ riêng trên trình duyệt. Chọn chế độ khác hoặc tạm ép về một cột không làm mất thiết lập. Nhấp đúp hoặc Home chỉ trả về mặc định cho chế độ đang chỉnh. Tùy chọn đọc từ key số cũ được tiếp nhận một chiều; bản mới lưu riêng `keyv.reader.paperRatio.v2.<mode>`, không sửa key số cũ. Luồng scroll từng có tỷ lệ cũ nhưng không xác định chủ sở hữu được gán khi người dùng chọn chế độ phân trang thích hợp. Hai tab lưu hai chế độ không đè nhau trong ca độc lập. Không đổi kho, phiên bản hay trường IndexedDB.
- **Quay về đúng mốc khi qua ranh giới chương.** Trước đây con trỏ có thể rơi về đầu mặt giấy hay dòng đầu nhìn thấy, dù mở đúng trang cũ. Bản sửa giữ tối đa một mốc rời chương tạm trong phiên, khôi phục khi nguồn còn khớp và ký tự còn thuộc mặt giấy/vùng đọc ở biên. Không bỏ qua biên chương hoặc trang mới. Nếu tab khác đổi chữ dù cùng revision, vẫn giữ mốc cũ và yêu cầu mở lại. Kiểm tra hai chiều trên cuộn dọc, một trang và hai trang đều giữ đúng ký tự; chương thử gồm emoji ghép và dấu tổ hợp. Không thêm lần đọc thân chỉ để kiểm tra mốc. Bài thử ba chương đóng cặp lẻ 5, 1 và 3 trang, đối chiếu 6.007 đơn vị UTF-16 xuôi và ngược; không thêm trang trắng.
- **Hình học và ảnh chụp thực tế.** Khi thu đều 132 px từ từng bên ở 1440 × 900, tâm 719,992 px không đổi, gáy nằm từ 707,984 đến 731,984 px, khổ kết thúc 970,828 px; hai vùng chữ x 278,25–676,3125 và 763,6875–1161,75 px. Ở 2560 × 1480 và 2560 × 1600, tâm 1280 px không đổi, gáy 1268–1292 px; khổ sau kéo 1668 px, vùng chữ x 498–1228 và 1332–2062 px. Chữ 19 px, không co bằng CSS scale. Ảnh ở 13 trạng thái chụp từ Chromium với dữ liệu thử: 11 khớp RGB, hai ảnh 2560 × 1600 sai 3 pixel mỗi ảnh, sai số kênh tối đa 2; kiểm mắt không thấy nhòe hoặc cắt dấu. Điện thoại dọc 390 × 844/704 DPR 2 giữ lề ngoài khoảng 17,156 px mỗi bên, vùng chữ khoảng 323,688 × 682,406/542,406 px. Không coi đây là nghiệm thu thẩm mỹ hay đo zoom thật trên Android. Nhóm kiểm độc lập còn so trang đọc thử ở 12 cấu hình và đối chiếu 29.255 đơn vị UTF-16 mỗi cấu hình, không thiếu/trùng.

## Mở hồ sơ và nhảy đến chương 2.400

`scripts/measure-layout4b.cjs` đo trên cùng Chromium Linux, viewport 1440 × 900, cùng fixture KVB giả 2.400 chương và cùng font (hồ sơ Plus Jakarta Sans 12 px, chữ đọc Literata 19 px). Cùng tiến trình Chromium, mỗi HTML dùng hồ sơ riêng, 1 lượt làm nóng và trung vị 5 lượt. Bản đối chứng da456dbe… là đầu 4B Lề Thoáng. So với e8c47e16…:

| Chỉ số | Lề Thoáng → 4B ổn định |
|---|---:|
| Mở Hồ sơ đến khi có hàng mục lục | 272,2 → 305,2 ms |
| Mở Hồ sơ: đọc thân / số chương dựng | 0/0 → 0/0 |
| Mở Hồ sơ: khóa chương + dòng danh mục được đọc | 2.400 + 2.400 → 2.400 + 2.400 |
| Mở Hồ sơ: JS heap sau GC | 5,65 → 5,60 MiB |
| Đọc tiếp vào đúng chương 2.400, đến khi dàn xong | 93,3 → 98,8 ms |
| Vào chương 2.400: đọc thân / số chương dựng | 1/1 → 1/1 |
| Vào chương 2.400: riêng đo/dựng bản đồ trang | 4,1 → 1,5 ms |
| Vào chương 2.400: JS heap sau GC | 5,65 → 5,62 MiB |

Không dàn trang ở Hồ sơ; chỉ hiện 12 hàng mỗi lượt. JS heap trên là số lấy mẫu sau thu gom, không phải RAM toàn ứng dụng. Độ trễ mở tổng thể tăng trong lượt đo này dù riêng bản đồ trang đo được ngắn hơn; không đặt ngưỡng hoặc tuyên bố tăng tốc. Một kiểm tra độc lập khác bấm qua 199 nút Tiếp của mục lục rồi chọn đúng hàng 2.400: 0 lượt đọc thân trước khi chọn, 1 lần đọc thân đúng đích, dựng 1 chương, không ghi tiến độ và trả lại tiêu điểm đúng hàng khi thoát. Không gộp ca đó vào trung vị Đọc tiếp. Raw NDJSON SHA-256: `d7245e3d78f7adfe407e87157801977fea86b90e9c7e69bada1fb0f1f3eb4b9d`.

## Viền bìa cứng

Không sửa mã bìa. Chạy chẩn đoán opt-in `node scripts/probe-rim4b.cjs dist/KeyV-preview.html test-results/rim4b chromium`. Trên Chromium Linux offline 384 × 662, DPR 2, khóa thời điểm và lấy dữ liệu RGB theo vùng. 25 ảnh: A/A, B/B và A sau khôi phục không sai khác pixel nào. A/B và B/A khác 0 pixel tại 150 ms khi mở và 484/500/516 ms khi đóng; ở bìa mở hết, kiểm chứng dương tính cho khác 12.790 pixel ở cả hai chiều. Giữ số đo clip/transform và vùng khác biệt; SHA-256 báo cáo `7e29dece497d257d71fd19ef2e0b2df2f8c88102ca38cb8ca4cabe1abc929344`. Không kết luận hết lỗi đã quan sát trên Edge Windows. Chờ Codex kiểm trên Windows với channel `msedge`, đối chiếu ảnh, không che ca lỗi bằng retry.

## Hồi quy, môi trường và quay lui

Cài sạch, build production và kiểm trình duyệt đạt: Linux của Dot, Node 24.24.0, Playwright 1.66.0, Chromium 151.0.7922.34. Unit 28/28. Mỗi bộ đầy đủ trên HTML ngoại tuyến và localhost HTTP có 39/41 đạt; đúng hai ca cũ first-open và preview hết ngân sách 30 s khi làm việc với trang kệ. Trace file hết thời gian trước thao tác mở sách; trace HTTP đi qua bìa, đọc và thoát rồi chậm ở kiểm tiến độ hoặc chụp ảnh kệ. Không thấy lỗi JavaScript hoặc sai kết quả đã kiểm. Trên đúng SHA ứng dụng, đối chứng offline với nền mặc định tái hiện 0/2 trong ngân sách dù có hay không thu trace; trình dựng phần mềm ghi cảnh báo GPU ReadPixels. Đây là giới hạn đo trên Cloud, không khẳng định nguyên nhân duy nhất hoặc hiệu năng máy của anh.

Chỉ đổi chuẩn bị fixture của hai ca, đặt tùy chọn có thật `keyv.animate=no` để ngừng vẽ nền liên tục. Giữ thao tác bấm thật, chờ bìa, hoạt ảnh bìa, tất cả xác nhận và giới hạn 30 s; giữ nguyên bộ riêng kiểm WebGL/chuyển động mặc định (đã đạt ở cả file và HTTP). Hai ca sau sửa fixture đạt 2/2 khi chạy lại có chủ đích trên mỗi cách mở bằng chính SHA ứng dụng. Tổng theo phạm vi kiểm chứng: 110 ca (28 unit + 39 cũ và 2 với fixture sửa cho mỗi cách mở), không có retry tự động. Đây không phải một lần chạy toàn bộ đều xanh; giữ nguyên log hai lượt đầu và không tính các lượt chẩn đoán vào tổng.

Hai agent thực thi và hai agent nghiệm thu nội bộ Dot đều dùng GPT-6.3 Astra, mức Ultra. Các phép đo kiểm tra chéo tính riêng, không cộng vào suite gốc. Không dùng Windows của chủ dự án, không tạo tác vụ Codex Cloud/ChatGPT Work, không dùng ảnh hoặc workflow GitHub Actions. Android A57 và Edge Windows thật chưa xác minh. Chưa làm 4C và không tự hợp nhất hoặc triển khai.

HTML offline `KeyV_4B_OnDinh.html` SHA-256 `e8c47e161d1ef86e5caf9634712ad44da5fe8aa9bc858cbe26220f5449cd9fcc`. Quay lui bằng mốc `64a9ae7` hoặc dùng HTML cũ trong hồ sơ thử riêng; `main` và bản ZIP 2.3.9 giữ nguyên. Bản cũ không dùng các slot khổ mới nhưng không xóa chúng. Không giả định hai HTML khác tên/đường dẫn dùng chung vùng lưu.
