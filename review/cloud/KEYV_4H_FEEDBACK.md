# KeyV 4H | Đối chiếu thiết kế và thao tác, 17/12/2026

**Đã đánh giá, chờ trao đổi phương án.** Nguồn chuẩn là `main` tại `8827d2d` lúc ghi nhận. Mã thử được đánh giá là [11327b7](https://github.com/gitvcloudd/KeyV/commit/11327b7aa5725e59f4705323b72fc9b9cfe3df38) trên `codex/keyv-4h-library`. Tiếp tục từ đầu nhánh 4H có tài liệu này. Không quay về bản cũ khi tiếp nhận. Chưa duyệt giao diện 4H, chưa hợp nhất, chưa triển khai và chưa qua Phiên 5.

Đọc cùng [bàn giao thử nghiệm và lệnh kiểm tra](KEYV_4H_LIBRARY.md), [quyết định nền và kệ B](KEYV_HOME_LIGHT.md), [phạm vi các phiên](../PHIEN_4_REVIEW.md). Tài liệu này giữ các nhận xét để thảo luận. Những đề xuất trong bảng chưa phải quyết định sản phẩm.

## 1. Người dùng yêu cầu gì

1. Xem lại thanh điều hướng, độ cân của nút và vùng chạm trên điện thoại. Xem cả cách đặt chữ, mô tả và hành động trong hồ sơ sách trên điện thoại và máy tính.
2. Khi vào trang chủ, phần trình diễn phải thích ứng với vùng web thực. Trên điện thoại, thanh Kệ sách, Kho sách, Nguồn nằm dưới nhóm thao tác, không che nhóm đó hoặc đầu Tủ sách. Không mặc định màn hình nào cũng cao như khung thiết kế.
3. Đối chiếu LaziBook về thẻ sáng, bìa rời, hàng cuộn ngang, tìm nhanh và phân loại. Phân biệt thư viện của người đọc với kho để tìm sách. Không nhân đôi mục Khám phá trên trang chủ.
4. Xem cả thao tác không thuận tiện trong video, nhất là bị đưa về đầu trang và phải tìm lại Tất cả. Ghi lại việc vượt phạm vi. Chỉ sau khi trao đổi và được đồng ý mới chuyển sang phương án sửa. Chưa có yêu cầu viết mã.

**Điều đã chốt từ trước.** Giữ kệ B tối đa 10 cuốn, cuộn vòng, đưa cuốn chọn vào tâm, sách bên cạnh nhường chỗ khi xoay, hover và bánh xe trên máy tính, vuốt trên điện thoại. Không gắn ruy băng. Tên trên kệ một dòng, không quầng sáng. Điện thoại xem giới thiệu trong hồ sơ. Giữ thanh giờ có nấc, mặc định theo đồng hồ thiết bị, tôn trọng lựa chọn thủ công. Giữ bìa dự phòng và phong cảnh hiện có bằng mã, không sinh tranh AI. Đề cử cho người mới, xếp sách đọc dở theo phút đọc hoặc tự chọn là định hướng sau, chưa phải hành vi hiện có.

## 2. Lỗi ưu tiên của 4H khi vừa vào trang

Ở ảnh điện thoại lúc 21 giờ 58, hai nút Đọc thử và Hồ sơ còn trống phía dưới trong khi đầu Tủ sách bị che. Đây là lỗi nhận chạm có thể tái hiện. Đừng kết luận toàn bộ hàng nút kệ bị lệch hoặc mọi trang đều bị che.

| Vùng web, px CSS | Tâm nút phía dưới | Vị trí chạm (x, y) | Trang thực sự mở |
|---|---|---|---|
| 360 × 635 | Hiển thị | 301, 589 | Nguồn & Tệp |
| 430 × 691 | Hiển thị | 371, 646 | Nguồn & Tệp |
| 360 × 680 | Truyện chữ | 204, 634 | Kho sách |
| 360 × 680 | Truyện tranh | 294, 634 | Nguồn & Tệp |

**Cách đối chứng.** Mở bản HTML 4H lần đầu, dữ liệu mẫu, Tam Thể 1, trang ở đầu, múi giờ Asia/Bangkok lúc 22 giờ, chế độ giảm chuyển động, cảm ứng mô phỏng. Đợi phông chữ và bố cục ổn định. Mỗi lần chạm bắt đầu từ cùng trạng thái. Đo tâm bằng `getBoundingClientRect()`, xem phần tử thực tế bằng `document.elementFromPoint(x, y)`, dùng `page.touchscreen.tap(x, y)` và đọc trang đích. Bấm theo bộ chọn có thể tự cuộn nút ra khỏi vùng che. Nếu bố cục thay đổi, đo lại tâm. Không lấy tọa độ cũ làm tiêu chí cứng.

- Đổi chiều cao ngay trên một trang. 360 × 635 → 680 → 740 → 635 và 430 × 691 → 736 → 796 → 691 đều đi qua các trạng thái che Hiển thị, che Truyện chữ, thoát hai tâm rồi che Hiển thị trở lại. Ở khung cao hơn như 390 × 844, thanh có thể nằm trên bìa đầu dù tâm hàng lọc đã thoáng.
- Tại 360 × 635, đáy hàng nút ở 500 px, phần đầu kết thúc ở 550 px, thanh dưới từ 577 đến 625 px. Ở 430 × 691 các mốc tương ứng là 557, 607 và 633 đến 681 px. Vẫn còn 77 và 76 px từ đáy nút tới thanh. Chưa có cơ sở thu nhỏ đồng loạt bìa, chữ hoặc nút.
- Trong [shelf-trial.css](../../src/styles/shelf-trial.css), phần đầu trên điện thoại có chiều cao tối thiểu bằng 0, đệm đáy 50 px, chiều cao kệ chủ yếu theo chiều rộng. Thanh cố định theo đáy trong [responsive-mobile.css](../../src/styles/responsive-mobile.css). Làm kính trong hơn không thay đổi phần tử nhận chạm.
- Ở 360 × 635, mũi tên và hai nút giữa cùng cao 44 px và thẳng tâm. Nút thêm và tìm kiếm ở trên chỉ 32 × 32 px, cách 2 px, Hồ sơ khoảng 31 × 32 px. Trong thanh cao 48 px, mục chọn cao 44 px, chừa 4 px phía trên và sát đáy. Xem thêm [library-controls.css](../../src/styles/library-controls.css). Khoảng 44 px là gợi ý vùng bấm khi có chỗ, không phải mọi hình nút phải phình to.
- Phân biệt lúc vừa mở với lúc người dùng đang cuộn qua một lớp nổi. Ở cuối Kho sách 430 × 691, nút lưu cuốn cuối còn cách thanh dưới 80 px. Ở 667 × 375 và 740 × 360, thanh chính lên trên và phải cuộn tới nút đọc. Khi màn hình quá thấp, xoay ngang hoặc phóng chữ, nên ưu tiên đọc rõ, chạm đúng và tới được mọi hành động. Ép mọi tỷ lệ vừa một màn sẽ làm giảm khả năng sử dụng.

## 3. Hồ sơ sách và chữ

Mở Kho sách, chọn hồ sơ Tứ Khố Toàn Thư lúc 11 giờ. Đối chiếu ảnh điện thoại lúc 22 giờ và ảnh mô phỏng. Bản in có 94 chương, thiết bị chưa có chương. Số chương của ấn bản và nội dung đang có trên máy là hai thông tin khác nhau.

| Khung | Quan sát |
|---|---|
| 360 × 635 | Tiêu đề, mô tả, nút đầu tại x = 31 px. Tác giả bắt đầu ở 70 px, lệch 39 px. |
| 390 × 844 và 430 × 691 | Cụm tác giả và dịch giả căn giữa, lệch lần lượt 54 và 74 px so với mép trái cột. Khoảng cách đến mô tả là 23 px trên cả ba khung điện thoại. |
| 1440 × 900 và 2560 × 1600 | Các dòng cùng mép trái. Sau cụm tác giả có khoảng trống 36 px, các khoảng tiếp theo khoảng 14 px. Lệch nhịp dọc. |

Đối chiếu quy tắc căn giữa trên điện thoại và lề dưới của `.credits-split-row` trong [books-and-grid.css](../../src/styles/books-and-grid.css) cộng với khoảng cách của cột nội dung.

Hướng dẫn chọn gáy cạnh bìa lấn át tên sách. Lưu vào tủ được nhắc trong hướng dẫn, thông báo và nút chính. Trạng thái thiếu chương cũng lặp ở mục lục. Cần giữ thông tin lưu hồ sơ không tải nội dung đủ rõ sau khi thông báo biến mất. Ưu tiên hiểu cuốn nào, của ai, có đọc được không và làm gì tiếp theo. Chỉnh bìa, chọn gáy và kiểm tra văn bản là thao tác phụ. Tiêu đề dài trong hồ sơ được xuống dòng. Quy tắc một dòng chỉ áp dụng ở kệ trình diễn.

## 4. Đọc video LaziBook theo từng thao tác

Căn cứ là sáu ảnh điện thoại và `Screen_Recording_20261216_220603.mp4` dài 47,5 giây. Đây là quan sát hành vi trên bản người dùng quay, chưa suy ra cơ chế nội bộ của LaziBook.

| Giây | Điều thấy được | Ý nghĩa |
|---|---|---|
| 0 và 8 | Tuyết Trung Hãn Đao Hành xuất hiện dưới dạng thẻ Đang đọc, rồi thành bìa đứng trong lưới Sách. | Cùng một sách có thể cần hai cách trình bày. |
| 12 đến 14 | Đề cử đổi sách, từ Việt Nam Sử Lược sang Hậu Hán thư ở giây 13 đến 14. Mới lên kệ đứng yên. | Lướt một nhóm mà không mất vị trí của nhóm khác. |
| 16 đến 17 | Hàng Mới lên kệ dịch ngang tới Thanh sử cảo, Tống sử, Hậu Hán thư. Bảng xếp hạng bên dưới đứng yên. | Dải ngang thuận tiện để xem thử. |
| 17,43 đến 18,05 | Chạm tiêu đề Mới lên kệ. Lưới 24 cuốn bắt đầu từ Linh Lực Do Cầu lúc 17,85, rồi màn hình đi qua khu vực Nguồn. | Vừa đổi cách xem, vừa mất cuốn đang nhìn và đi quá đầu kết quả. |
| 23,80 đến 24,05 | Mới lên kệ đang chọn. Chạm Tất cả thì Đề cử trở lại, hàng nhãn giữ vị trí. | Đổi nhãn trực tiếp khác với mở bằng tiêu đề. |
| 25 đến 27 | Vuốt hàng phân loại qua Trung Hoa, Việt Nam, Lịch sử tới Triết học, tôn giáo và Tiểu thuyết cổ điển. | Cuộn dải nhãn chưa có nghĩa là chọn một nhóm. |
| 29 đến 31 | Bảng xếp hạng dùng hàng gọn, bìa nhỏ. Tiếp theo là hàng Trung Hoa và Việt Nam. | Một cách thứ ba dành cho so sánh, không có yêu cầu làm xếp hạng. |
| 31,72 đến 34 | Chạm Trung Hoa. Lưới 106 cuốn đi qua lúc 32,41. Giây 33 hiện tìm kiếm và Nguồn. Giây 34 mới trở lại kết quả, dải nhãn đang ở cuối, không thấy Trung Hoa. | Mất ngữ cảnh cả theo chiều dọc và ngang. |
| 47 | Thấy nhãn Tất cả 184 trong khi kết quả vẫn ghi 106. | Khó xác định nhóm đang xem. Không đủ bằng chứng rằng Tất cả đang chọn hay là đường duy nhất để đổi nhóm. |

Ảnh lúc 21 giờ 59 cho thấy thẻ sáng và bìa đứng cùng tồn tại trên Trang chủ lẫn Thư viện. Thư viện là điểm đến chính, Kho sách còn là một khu vực bên trong và có lối vào từ Trang chủ. Một số nhãn dưới bìa cũng bị thanh nổi LaziBook che. Không lấy chi tiết đó làm chuẩn.

**Phản biện.** Bắt đầu ở cuốn đầu của một nhóm mới là hợp lý. Khi mở rộng chính dải vừa duyệt, người đọc có thể muốn theo tiếp cuốn đang thấy. Khi đóng hồ sơ hoặc quay lại sau khi kiểm tra nguồn, họ thường muốn tiếp tục tại cuốn cũ. Không nên áp một quy tắc về đầu trang hay giữ nguyên số pixel cho cả ba tình huống. Mục tiêu cần bàn là giữ được ngữ cảnh và đường đổi nhóm, tránh buộc người đọc quay về Tất cả hoặc đi qua phần kết nối.

## 5. Kiểm tra trực tiếp trên Kho sách 4H

Thử trên 360 × 635, 390 × 844, 430 × 691 và 1440 × 900, với sáu ấn bản mẫu.

| Tình huống | Kết quả thực tế trên 11327b7 |
|---|---|
| Chọn EPUB rồi đổi sang KVB | Hai kết quả chuyển thành ba, không phải xóa bộ lọc trước. |
| Giữ EPUB và đổi Khoa học viễn tưởng sang Lịch sử · Văn hóa | Solaris chuyển thành Kiến Văn Tiểu Lục, giữ EPUB trên cả bốn khung. |
| Mở rồi đóng hồ sơ khi đang lọc EPUB | Vẫn còn hai kết quả. |
| Cuộn đến cuối lưới, mở cuốn cuối, đóng bằng Esc | Ba điện thoại giữ lần lượt 616, 470 và 671 px cuộn. Trên máy tính sáu cuốn vừa màn hình. |
| Từ cuối lưới chuyển sang Nguồn rồi về Kho sách | Cả ba khung điện thoại về đầu trang. |
| Chọn KVB, xếp theo tên A–Z, nhập `tu kho`, sang Nguồn rồi quay lại | Một kết quả trở thành sáu, mất từ khóa, điều kiện lọc và thứ tự ở cả bốn khung. |

Ở cuối lưới 430 × 691, đầu cụm tìm và lọc đã cách mép trên màn hình 550 px về phía trên. Chỉ sáu cuốn đã bộc lộ vấn đề tìm lại bộ lọc. Phân biệt khả năng tiếp cận nút, khả năng đổi trực tiếp điều kiện và khả năng giữ trạng thái giữa các trang. [DiscoverPage.tsx](../../src/components/pages/DiscoverPage.tsx) giữ các giá trị trong thành phần trang, xem cả vòng đời của trang trong [App.tsx](../../src/App.tsx). Chưa xác minh kho lớn.

## 6. Hình thức trưng bày và vai trò các trang

Đây là các lựa chọn để thảo luận, chưa phê duyệt bố cục. Dùng thông tin giúp người đọc quyết định làm căn cứ.

| Mục đích | Cách thể hiện đáng cân nhắc | Giới hạn |
|---|---|---|
| Kệ trình diễn | Giữ B và tương tác hiện có | Không thêm kệ thứ hai hoặc nhiều thẻ lớn lặp chức năng. |
| Đọc tiếp, đề cử cần ngữ cảnh | Thẻ ngang nền sáng dịu, bìa và thông tin hữu ích về cuốn sách | Chỉ dùng nếu thông tin bên cạnh giúp lựa chọn. Không thêm khu Đang đọc mới theo mặc định. |
| Mới lên kệ, xem thử nhiều danh mục | Dải bìa riêng theo nhóm, hé cuốn kế tiếp để nhận ra có thể vuốt | Không buộc vuốt hết kho. Kiểm tra cuộn dọc, chuột, bàn phím và vị trí từng hàng. |
| Tủ cá nhân hoặc xem toàn bộ một nhóm | Lưới bìa đứng, tên, tác giả và trạng thái gọn | Hai bìa Word giống nhau trong ảnh minh họa lý do cần tên thật dưới bìa. |
| Kết quả tìm kiếm | Lưới khi nhận diện bằng bìa, danh sách khi cần phân biệt ấn bản | Không trộn tìm nhanh toàn ứng dụng với lọc lưới trong kho. |

Giữ phân biệt **Kệ sách và Tủ sách** để tiếp tục đọc và quản lý cá nhân, **Kho sách** để chọn ấn bản và **Nguồn & Tệp** để đưa dữ liệu vào. Chưa có lý do thuyết phục để thêm tab Thư viện ngang cấp. Kho sách vẫn là tên đang thử cho Khám phá. Tên cuối cùng, tỷ lệ bìa, độ dễ tìm của Lọc và Sắp xếp, vị trí thẻ và hàng ngang vẫn mở.

## 7. Đánh giá trước 4H và những gì phải bảo toàn

Những quan sát về bản cũ dưới đây thuộc `main@8827d2d`. Đối chiếu lại trên 4H trước khi báo lỗi tồn đọng.

### Khám phá và tìm kiếm

- Bản cũ dùng ba cột thẻ ngang ở 1440 × 900. Sáu cuốn thành sáu khung trắng và 12 nút, bìa rộng khoảng 76 px. Trên 360 × 740 tên dài bị cắt. Trên 390 × 844 dải thể loại rộng 470 px trong 358 px. Trên 430 × 691 thẻ đầu bắt đầu ở 349 px, chỉ một cuốn trọn vẹn.
- Bốn nhóm cũ trả 3, 1, 1, 1 cuốn. Kinh điển trả Solaris mang nhãn Khoa học viễn tưởng. Manga CBZ trộn thể loại với định dạng. Tìm nhanh cũ quét tủ và danh mục, tối đa sáu kết quả trong cửa sổ riêng. Tránh bắt người đọc đoán cách xếp loại.
- 4H đã thử lưới bìa, hai cột trên điện thoại, sáu cột ở 1440 px. Bìa đầu ở 188 px trong ba khung dọc đã đo khi dựng bản thử, đáp ứng mốc tham khảo dưới 200 px. Tên dưới bìa có thể dùng hai dòng để phân biệt. Duy trì tìm trong kho theo tên, tác giả, dịch giả, thể loại, số kết quả và điều kiện đang áp dụng, gỡ riêng từng điều kiện, Esc hủy bản nháp, xếp theo tên, tác giả hoặc ngẫu nhiên.
- Chạm bìa xem hồ sơ, dấu cộng chỉ lưu hồ sơ. Đại Việt Sử Ký Toàn Thư ghi 124 chương nhưng có thể chưa có chương nào trên máy. Không dùng Đã lưu thay cho Đã tải hoặc tiến độ thật. Tránh nút Mở sách dẫn đến nội dung trống, cho biết tình trạng khi xem bìa.

### Nguồn & Tệp

- Bản cũ đặt thống kê IndexedDB, cảnh báo, định dạng và kết nối ngang trọng lượng với nhập sách. Nhãn dịch vụ bị cắt, nguồn đầu tiên khuất. Ba tệp Drive là mẫu. Tải về kệ, OPDS và phân tích liên kết chưa thực hiện lấy sách. Cờ trong Hồ sơ không chứng minh đã kết nối hoặc sao lưu.
- Bản 4H ưu tiên tệp, thư mục, Vừa thêm và Cần kiểm tra. Dùng Kiểm tra văn bản cho đúng tên cuốn, tránh mở cố định một cuốn hoặc tự sửa văn bản. Giữ đường vào Tủ sách theo loại và Chi tiết lưu trữ thu gọn. Thả một TXT chỉ thêm một lần. Nếu có trường nhập sai, giữ lỗi cạnh trường đến khi sửa.
- Drive, OPDS và nhập từ liên kết chưa được hỗ trợ. Không hiển thị kết nối, tải hoặc đồng bộ giả. Bản sao hiện không chứa thân chương. Không đổi quyền và không dùng tài khoản thật để minh họa.

### Liquid Glass, nút và hộp thoại

Giữ kính cho điều hướng, thanh công cụ, menu và thao tác nổi. Bìa, nền giấy, chữ serif nội dung và văn bản dài cần tương phản ổn định cả sáng và tối. Hạn chế viền kép, nền xám, khung kính lồng nhau, kính bọc từng bìa, bóng và quầng sáng quanh chữ. Dùng khoảng cách và đường chia nhẹ để phân cấp.

| Thành phần | Nhận xét cần mang theo |
|---|---|
| Không gian và Hiển thị | Gần hướng thiết kế nhất vì liên hệ rõ với nút gọi. Trên máy tính menu nhanh nên gần nút, tránh làm tối cả trang. |
| Tìm kiếm | Đặt tiêu điểm vào ô nhập, có chỉ báo rõ, hàng kết quả dễ quét và Esc để đóng. |
| Nhập nhanh | Hai lựa chọn chính, tiêu đề ngắn như Thêm sách. Thông tin kỹ thuật phụ. |
| Hồ sơ cá nhân | Tách công cụ thử nghiệm, tránh giá 0đ/tháng. Kiểm tra chữ, nút xếp dọc và thông tin phụ trên 360 px. |
| Bộ sách | Bốn nhãn cũ đều bị cắt ở chữ Tập. Cần thấy số tập sớm, ví dụ Tập 01. |
| Hồ sơ ấn bản | Ưu tiên tên, người viết, dịch giả, mô tả, trạng thái và hành động đọc. Phân biệt với Hồ sơ cá nhân. |
| Hộp thoại chặn | Bản cũ để Tab đi ra trang nền khi nhập nhanh hoặc mở Hồ sơ, hai nút chọn tệp bị bỏ qua. Kiểm tra vào đúng lớp, Tab và Shift+Tab trong lớp, Esc, nút Đóng rõ trên điện thoại, trả tiêu điểm cho nút gọi và về đúng dòng mục lục khi thoát đọc. |
| Nút và thông báo | Giữ hình nút gọn, không để vùng chạm trùng. Thể hiện trạng thái đang chọn bằng cả hình thức và tên truy cập. Không để thông báo thoáng qua là dấu hiệu duy nhất của trạng thái quan trọng. |

## 8. Phạm vi và điểm tiếp tục

| Mốc | Việc giữ lại |
|---|---|
| Phiên 4, lượt 4H | Lỗi nhận chạm, tỷ lệ phần trình diễn, điều hướng, bố cục hồ sơ, phân cấp thông tin, khả năng tìm điều khiển, phím và tương phản. Có thể bàn về thẻ, lưới, cuộn hàng bằng dữ liệu có sẵn. Chưa duyệt sửa. |
| Phiên 5 | Nhập tệp, nhận diện bìa và thông tin thật, phân biệt thiếu nội dung với đã nhập. Giữ bìa mặc định bằng mã khi thiếu bìa. |
| Phiên 6 và 7 | Truyện tranh và PDF theo lộ trình hiện có. |
| Phiên 8 | Kho thực, cấu trúc và nguồn danh mục, tìm nhanh phân loại, kết hợp điều kiện, chuyển nhóm, giữ từ khóa, lọc, thứ tự, cuốn và vị trí mỗi dải khi quay lại. Xem xét nhu cầu trang Thư viện riêng khi có bằng chứng. |
| Phiên 9 | Drive và đồng bộ theo quyền được cấp. Không suy ra lịch OPDS hay nhập liên kết từ giao diện tham khảo. |

**Điểm tiếp tục cho chat mới.** Đọc tài liệu, xác nhận nhánh và phần đang chờ duyệt. Khi người dùng yêu cầu phương án, ưu tiên lỗi chạm nhầm và phần đầu trên điện thoại, tiếp theo là hồ sơ, rồi cách duyệt Kho sách và tính nhất quán của Nguồn & Tệp cùng hộp thoại. Nêu đánh đổi, tiêu chí đối chiếu và việc để sau. Chưa tự chạy sang lập trình, hợp nhất, deploy hoặc Phiên 5. Giữ nguyên phòng đọc, local-first, IndexedDB v2, mốc ký tự, quy tắc đọc thử, bảo mật và quyền hạn. Ngưỡng 350 dòng là cảnh báo.

## 9. Bằng chứng và giới hạn

Đo trang chủ ở 320 × 568, 360 × 635/640/680/710/740, 390 × 844, 412 × 820, 430 × 691/932, 667 × 375, 740 × 360, 768 × 1024, 1366 × 768, 1440 × 900 và 2560 × 1600. Hồ sơ đo ở 360 × 635, 390 × 844, 430 × 691, 1440 × 900 và 2560 × 1600. Bản HTML có SHA-256 ghi ở [bàn giao 4H](KEYV_4H_LIBRARY.md).

Kết quả dùng Playwright và Chromium Linux, dữ liệu mẫu và giảm chuyển động. Sáu ảnh và video gốc do người dùng cung cấp. Chưa điều khiển Galaxy A57 thật. Thay chiều cao vùng web chưa mô phỏng đầy đủ thanh Chrome ẩn hiện. Còn cần kiểm tra bàn phím ảo, phóng chữ, chuyển động tốc độ thường, trình chọn tệp hệ điều hành, trợ năng, Safari và kho lớn. Kết quả bộ kiểm thử cũ không chứng minh vùng nhận chạm đúng, cũng chưa phải hồi quy toàn bộ phòng đọc.

Tài liệu độc lập với tệp cá nhân. Khi có quyền xem thư viện của chủ dự án, có thể đối chiếu thêm báo cáo trước thử nghiệm `KeyV_Review_Kham_Pha_Nguon_Tep.html` và báo cáo cập nhật `KeyV_4H_Doi_Chieu_Mobile.html` gồm 23 ảnh. Không cần gửi lại video chỉ để tiếp tục thảo luận. Ảnh 4H có sẵn trong [bàn giao](KEYV_4H_LIBRARY.md).
