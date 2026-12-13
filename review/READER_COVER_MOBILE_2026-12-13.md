# KeyV · Điều chỉnh phòng đọc sau 4A · 13/12/2026

## Phạm vi

Tiếp nối bản mobile `6d9649c` trên nhánh thử riêng; không nhập `main`. So khung nhìn của [LaziBook Web](https://book.lazidi.vn/library) và ba ảnh Kiếm Lai trên Android. Không lấy kích cỡ ảnh chụp hệ điều hành làm viewport CSS. Bìa, trang tên và nội dung là ba trạng thái cần so riêng: bìa giữ tỷ lệ của ấn bản, chương đọc phải ưu tiên bề mặt chữ. Bản web LaziBook là mốc đối chiếu chứ không phải yêu cầu chép lại bố cục, nghệ thuật bìa hay các tính năng.

[Kiếm Lai, chương Kinh trập](https://book.lazidi.vn/library/sach/kiem-lai#/book/kiem-lai) mở được trong Chromium Cloud. Ở 384 × 662 CSS px, bìa mặc định khoảng 336 × 504, bề rộng khung chữ 336 px và chiều cao trang 572 px. Chạm bìa mở một chế độ phóng riêng; không dùng ảnh phóng làm chuẩn bìa mặc định. Ở 430 × 691, khung chữ khoảng 382 × 601. Cỡ chữ 19 px, giãn dòng khoảng 29,45 px. Ảnh điện thoại anh gửi còn cho thấy cách LaziBook nhường gần hết khung trình duyệt cho giấy khi ẩn các nút.

So với KeyV Tam Thể 1 trên cùng kích thước mô phỏng, chỉ tính khung nội dung thật sau khi trừ lề chữ; giữ nguyên 19 px / 33,25 px:

| Khung CSS | KeyV trước | KeyV sau | Diện tích chữ |
| --- | ---: | ---: | ---: |
| 320 × 568 | 242 × 353 | 272 × 406 | +29% |
| 384 × 662 | 305 × 443 | 333 × 500 | +23% |
| 430 × 691 | 349 × 471 | 374 × 529 | +21% |

Vùng cuộn tại 384 × 662 tăng từ 344 × 443 lên 368 × 500. Chiều rộng chữ chỉ còn kém mốc LaziBook khoảng 3 px tại kích thước này, nhưng chiều cao còn chênh 72 px vì KeyV vẫn để điều khiển và thông báo rõ ràng. Nội dung, phông và chế độ trình bày không trùng nhau; không suy ra đã vượt LaziBook về tổng trải nghiệm. Desktop KeyV 1440 × 900 và 2560 × 1600 giữ hình học trước/sau, chưa chuyển sang dàn trang hai cột. Đo lại LaziBook với cửa sổ thật sự không mô phỏng chạm: hai cột mỗi cột 391 × 668 ở 1440 × 900 và 858 × 1368 ở 2560 × 1600, cách 204 px. Hai cột là chế độ sách in; không dùng số đo của một tab điện thoại vừa kéo rộng để suy ra bố cục desktop.

## Thay đổi

- **Bìa cứng:** vệt giống bóng ở mép trên thực ra đến từ vành bìa sau cố định lộ sớm khi mặt trước vừa nhấc. Không tắt bóng phòng đọc. Bìa sau vẫn hiện đúng ở cuối, chỉ che vành sai trong pha quay của bố cục hẹp.
- **Bìa mềm:** 32 dải vẫn liền khớp. Đoạn cong ở mép tự do hiện lâu hơn trước khi qua gáy; độ vồng và sắc độ gắn với từng dải, không phải tấm phẳng trượt hay kéo dài 650 ms. Giữ mép chuyển động không đè lên thông báo hoặc nút trong khung đọc hẹp.
- **Chương dọc ≤600 CSS px:** giảm khoảng trống của điều khiển và lề ngoài, giữ cỡ chữ mặc định 19 px và vùng chạm tối thiểu 44 px, vẫn thấy trạng thái đọc thử. Quy tắc theo trang nội dung, không bật/tắt theo pha gập. Bìa mở lần đầu và trang tên giữ tỷ lệ; desktop giữ bố cục cũ. Bước này chưa có lật trang nội dung, PWA, hay thay cơ chế lưu.

## Kiểm chứng

- Node 24.24.0, Chromium 151.0.7922.34 trên Cloud của Dot. Cài sạch, build production, 21 unit; 22 ca trình duyệt HTML ngoại tuyến; 22 ca HTTP. Lượt HTML đầu chạm trần 180 giây sau 18 ca đạt; chạy bù một ca chưa chạy và ba ca bìa mới trên đúng bản build. Lượt HTTP đặt trần CLI 360 giây trên Cloud, không thay đổi cấu hình repo.
- Cùng mốc khung hình bìa cứng khi nhấc và gập: che lớp bìa sau để so ảnh; vành chồng biến mất ở giữa nhưng bìa sau vẫn xuất hiện đúng ở trạng thái mở hoàn toàn. Bìa mềm được đo bằng đường bao màu của bìa đã vẽ, không chỉ số dải hình học. Khung dọc 320 × 568 có đáy an toàn mô phỏng 24 px; kiểm tra phần bìa thực sự xuất hiện, không đè điều khiển, và giữ đúng vị trí đọc khi gập/mở.
- Tự đối chiếu 72 trạng thái ảnh/đo trên 320 × 568, 384 × 662, 430 × 691, 1440 × 900 và 2560 × 1600. Đồng hồ và tiến trình ảnh trước/sau khớp. Khung 384 × 662 sau khi mở rộng trang: mép bìa giữa lúc gập còn nằm trong phần dành cho sách. Hai lượt công việc được hai subagent nội bộ GPT‑6.3 Astra Ultra kiểm tra chéo; Dot hợp nhất vào bản thử và tự chạy hồi quy.

Điện thoại A57 thật là bằng chứng triệu chứng trên bản trước, chưa kiểm tra lại bản mới trên thiết bị. Chromium mô phỏng và đồng hồ Playwright dùng để đối chiếu khung hình tại cùng tiến trình, không đo FPS thiết bị. Không dùng Windows của chủ dự án, Codex Cloud, Work, hoặc ảnh từ GitHub Actions. Tệp HTML chỉ để thử riêng; không công khai chương mẫu.

## Điều được giữ cho phiên sau

`main` vẫn là `00a84e2`; quay lại bản review `6d9649c` nếu cần đối chiếu. Không biến việc chạy PWA cài đặt thành giải pháp cho bố cục trong tab. 4B vẫn là phân trang đơn/đôi và giữ chế độ cuộn, còn PWA là 4F, phải kiểm tra riêng vùng an toàn, cài đặt, tải lại ngoại tuyến, cập nhật và giữ mốc đọc. Hiện tượng viewport đổi kích thước cắt ngang chuyển động là lỗi riêng đã tái hiện, không gộp vào hai lỗi thị giác ở đây. Không đổi khóa IndexedDB, dấu mốc, kho sách hoặc gói cài.
