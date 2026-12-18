# KeyV 4H | Sequoia v3

18/12/2026 · Bản để chủ dự án nghiệm thu. Nguồn trước sửa c471871 trên codex/keyv-4h-sequoia. Giữ main, chưa mở P5, không triển khai. Lộ trình [P5 đến P9](KEYV_ROADMAP_P5_PLUS.md) vẫn là kế hoạch sau 4H.

## Thử theo thứ tự

1. Mở HTML trong trình duyệt, thử cả ban ngày và ban đêm. Rê qua kệ B, lăn chuột hai chiều, chọn sách khác rồi trở lại. Logo không còn ô màu. Khối công cụ tách khỏi nền trời. Chuyển qua Kho sách, Nguồn & Tệp, về Tủ sách. Chạm hai mép và tâm nút Hiển thị, kiểm tra thanh điều hướng dưới không nhận thay.
2. Mở hồ sơ Tam Thể 1. Bản trích đọc có nút Đọc thử và giải thích không lưu mốc. Ấn bản chỉ có hồ sơ trong Kho sách cho xem bìa. Dùng cùng danh sách chương khả dụng cho mục lục và nhãn hành động. Không thay dữ liệu sách, quyền, nhập tệp hoặc logic lưu mốc.
3. Chọn Bìa mềm rồi mở, tới giới thiệu, lật vào nội dung và quay ngược. Lặp lại với Bìa cứng. Bìa mềm giữ 32 dải và tăng độ uốn cùng ánh sáng liên tục trên desktop. Bìa cứng giữ tấm nguyên. Lật trang hai chiều dùng cùng độ co và góc gập đối xứng, giảm bóng động và bóng gáy, mép trang. Giữ thời lượng cơ sở 420 ms. Nếu khó chịu, trong Aa chọn Trang rồi Tắt.
4. Mở Aa ở desktop. Hai cột neo giữa phía dưới, giấy không đổi khổ. Thử đổi phông, cỡ, tab Trang, đóng bằng Esc. Mục lục ít chương thu thấp trên máy tính và điện thoại, mục lục dài cuộn trong bảng. Ở điện thoại chạm giữa trang và mở dấu cộng để tìm Aa. Ở 740 × 360, trang chủ đặt kệ và thông tin cạnh nhau. Ở màn ngang rộng từ 960 px và cao tối đa 520 px, canh giữa thanh số trang và chừa chỗ cho công cụ bên phải.

## Hiệu năng

V2 đối chiếu có SHA-256 2ce9274da71b33b6d4a0da875f7b8088ac1766e4168dc1ab8a45b191f4ff6dec, trùng bản HTML v2 người dùng đã nhận. Chromium 141 Linux, SwiftShader, 1440 × 900, chuyển động bật. Ba lượt mỗi tình huống, mỗi lượt 36 bước chuột và thêm 450 ms. Ghi thời gian giữa các lần requestAnimationFrame. Bảng lấy trung vị của ba giá trị mỗi cột. Phép đo v3 thực hiện sau khi tối ưu nền và trước chỉnh nhãn hồ sơ, thanh trang ngang. Xem số liệu từng lượt trong ZIP. Dùng node tests/sequoia-motion.cjs với đường dẫn HTML để đo lại.

| Thao tác | Trung vị v2 (ms) | Trung vị v3 (ms) | p95 v2 (ms) | p95 v3 (ms) |
|---|---:|---:|---:|---:|
| Lia trên nền | 466,6 | 33,2 | 533,4 | 66,7 |
| Rê qua kệ | 533,3 | 33,4 | 950 | 83,2 |
| Rê và cuộn kệ | 550 | 49,9 | 766,5 | 249,9 |

Bỏ xử lý ánh sáng con trỏ cũ trên thanh điều khiển và độ lệch nền theo chuột. Giữ nghiêng và nâng sách. Tạm nhường thời gian vẽ nền trong thao tác và 240 ms ngay sau đó. Khi trình duyệt vẽ chậm liên tiếp, hạ độ phân giải lớp cảnh và giảm nhịp vẽ. Trong lần đo, canvas giảm từ 1440 xuống 930 px chiều rộng, chữ và sách vẫn ở độ phân giải giao diện. Đây là đánh đổi chất lượng nền cần quan sát. Đổi thời tiết, ánh sáng và phục hồi WebGL vẫn có thể yêu cầu vẽ lại.

Máy Cloud có tác vụ khác chạy đồng thời. Số khung lấy mẫu và thời gian chạy khác nhau giữa các lượt. Số đo cho thấy cải thiện trong môi trường dựng bằng phần mềm, chưa tách riêng đóng góp của từng sửa đổi và chưa xác nhận tốc độ trên GPU máy thật. Cuộn nhanh vẫn có đợt chậm. Chưa tuyên bố đạt 60 fps.

## Kiểm chứng và giới hạn

HTML cuối SHA-256 65110ac0785b720b911e9ec37e3fbc01901dde8dafe835107e692944ed1c985a. Build thành công, 282 tài nguyên được kiểm tra. Vite còn cảnh báo gói JS chính lớn hơn 500 kB. Không thêm thư viện. Các ca chạy có chọn lọc, không thay thế toàn bộ hồi quy lịch sử.

Bản cuối đạt 54/54 kiểm thử đơn vị, 28/28 ca mở HTML trực tiếp (library4h, navigator4g, readerFollowup, readerPrintRevision, sequoia và sequoiaV3), 6/6 ca sequoiaV3 qua HTTP, 2/2 ca PWA. Đã thử nhận chạm tâm và hai cạnh, khổ giấy trước và sau khi đóng bảng, phím Esc, danh sách 1.000 dòng, lưu dấu trang sau đổi chữ, mở và đóng cả hai bìa, lật đi/về ở một và hai trang.

Hai kiểm tra cũ được sửa theo giao diện và quy ước đã có. pageFold4e đối chiếu đúng 420 ms từ v2, thay giá trị 620 ms. readerFollowup kiểm tra thanh trang thực tế trên màn hình thấp, giữ yêu cầu căn giữa và bổ sung kiểm tra không đè công cụ. Phát hiện nhãn Mở sách ở bản trích khi chạy HTTP trên bản trung gian đã được sửa trong bản cuối.

38 ảnh kiểm tra từ các lượt dựng v3 gồm 360 × 640, 390 × 844, 430 × 691, 740 × 360, 1440 × 900 và 2560 × 1600. Ảnh tĩnh cố định thời gian và giảm chuyển động. Video so sánh bìa dựng từ các khung Chromium 1280 × 800 với đồng hồ kiểm thử, lấy mẫu mỗi 50 ms và phát chậm. Không dùng video này đo FPS. [Tư liệu đối chiếu](KEYV_LAZIBOOK_REFERENCE.md) giữ ở nhánh tư liệu riêng.

Chưa có kiểm tra Windows hay Galaxy A57 vật lý, thanh Chrome thật, bàn phím ảo, mức thoải mái khi lật và xác nhận thị giác cuối. Chờ phản hồi về cuộn kệ, độ đục và cong của bìa, Aa, vùng chạm và khả năng đọc. Khi có lỗi, lưu vị trí, bước tái hiện và bản sửa trên nhánh này. Không tự hợp nhất hoặc triển khai.
