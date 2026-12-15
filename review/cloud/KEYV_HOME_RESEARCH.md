# KeyV · Nghiên cứu trang chủ trước khi chọn bố cục

> **Cập nhật sau phản hồi.** Các số đo dưới đây là mốc ban đầu. Chủ dự án đã thu phạm vi về kệ trình diễn phía trên. Xem [nghiên cứu vòng hai](KEYV_SHELF_STUDY.md) thay cho kế hoạch so ba cấu trúc trang.

16/12/2026 · `codex/keyv-home-research` · [Kế hoạch so sánh](KEYV_HOME_PLAN.md)

**Kết luận ở mốc nghiên cứu.** Kệ đọc nhanh, cuốn đang chọn và toàn bộ thư viện hiện chiếm ba vùng khác nhau. Dồn hai vùng đầu làm một như bản B tiết kiệm được khoảng 63 px ở điện thoại rộng 390 px, nhưng không đưa tủ lên cao hơn ở hai khổ máy tính đã đo. Đầu tiên cần thử các cách đi từ một cuốn sang cả tủ rồi quay lại. Chưa chọn bố cục, thư viện đồ họa hay phong cách nền mới.

## Những gì người đọc thấy

| Mở KeyV ở 390 × 844 | Sau khi cuộn đến Tủ sách | Bản B khi đang đổi cuốn |
| --- | --- | --- |
| ![R4, Tam Thể trên giá và kệ ở phía dưới](images/home-r4-phone.webp) | ![R4, lưới ba cột với sách đơn và bộ](images/home-r4-library.webp) | ![Bản B gốc, Kiếm Lai đang che một phần cuốn kế tiếp](images/home-b-turn-phone.webp) |

[Ảnh R4 trên desktop](images/home-r4-desktop.webp) · [Ảnh bản B giữa chuyển động trên desktop](images/home-b-turn-desktop.webp). Đây là ảnh chụp các phiên bản đã có, dùng sách mẫu của dự án.

### Từ trang chủ vào sách

Ở dữ liệu mẫu mới mở, Tam Thể hiện hành động **Đọc thử** và thông báo không lưu. Chạm gáy Kiếm Lai trên cả hai bản ở 390 px đổi đúng tên. [useHomeBooks](../../src/components/shelf/useHomeBooks.ts) đã phân biệt sách chọn để xem với sách có mốc đọc hợp lệ gần nhất. Nếu vừa xem một cuốn khác, hành động lớn đi theo cuốn vừa chọn. Cần thử xem người đang đọc có tìm lại được cuốn trước đó mà không dò từng gáy hay không. Đây là câu hỏi trải nghiệm, chưa có dữ liệu về tần suất dùng hay tỷ lệ bỏ cuộc.

**Tình huống phân biệt các bố cục.** Đang đọc Kiếm Lai ở 0% có mốc chữ. Lướt qua Xứ Tuyết, xem hồ sơ, đóng lại rồi muốn đọc tiếp Kiếm Lai. Theo dõi cả tên đi kèm nút đọc và câu đầu khi phòng đọc mở. Di chuột hoặc vuốt qua một cuốn không được ghi tiến độ hay thay cuốn đọc gần nhất.

### Từ kệ nhanh tới toàn bộ tủ

Đo ở đầu trang sau khi phông sẵn sàng. Tọa độ là pixel CSS từ mép trên cửa sổ. Số âm ở cột cuối nghĩa là hàng đầu bắt đầu bên dưới vùng nhìn. Trên điện thoại lấy mép trên thanh điều hướng dưới làm giới hạn, trên máy tính lấy đáy cửa sổ.

| Khổ | Đầu thẻ thứ nhất R4 | Đầu thẻ thứ nhất B | Giới hạn | Khoảng còn lại R4 / B |
| --- | ---: | ---: | ---: | ---: |
| 360 × 640 | 737,3 | 679,5 | 582 | −155,3 / −97,5 |
| 390 × 844 | 768,4 | 705,6 | 786 | 17,6 / 80,4 |
| 1440 × 900 | 1021 | 1021 | 900 | −121 / −121 |
| 2560 × 1600 | 1721 | 1721 | 1600 | −121 / −121 |

Ở R4, [nút Tủ sách trên desktop](../../src/components/shelf/HeroWayfindingBridge.tsx) đã cho phép nhảy xuống. Bảng này cho biết người dùng thấy gì trước khi cuộn, chưa chứng minh họ mất thời gian. Cần so sánh độ dễ tìm của đường vào tủ với chi phí thu nhỏ một cuốn sách đang trưng bày. Một hàng bìa chỉ lộ mép có thể gợi ý cuộn nhưng chưa giúp nhận ra tên truyện.

### Tìm một tập cụ thể

Cả hai bản đều ghi **30** ấn bản trong tủ mẫu và hiện **21** thẻ khi gộp bộ. Chọn Truyện tranh còn **4** thẻ. [LibraryShowcase](../../src/components/shelf/LibraryShowcase.tsx) đếm trước khi nhóm, rồi vẽ sau khi nhóm. Giải pháp cần thử là nói rõ đơn vị đếm và cho thấy số tập trên bộ, giữ vị trí khi đóng hồ sơ. Không coi chênh lệch này là mất sách.

Ở 390 px, phần nội dung hàng lọc dài hơn khung 21 px, ảnh cho thấy chữ PDF bị cắt ở mép. Ở 360 px chênh 51 px. Đang đọc và Truyện tranh cùng thuộc một dãy chọn đơn, nên thao tác “tìm truyện tranh đang đọc” không thể biểu đạt đồng thời bằng hai thẻ này. Thử giữ bộ lọc định dạng riêng với tiến độ. So số lần mở menu, số lần phải đổi bộ lọc và việc trở về đúng tập.

### Vì sao B bị chồng khi xoay

Bản R4 có khe gốc và giá trưng bày tách rời, [chuyển sách giữa hai nơi](../../src/components/shelf/useBookFlight.ts). Bản B gốc xoay ngay trên kệ. B tính khoảng nhường chỗ theo mức mở và bước giữa các gáy. Bề ngang chiếu lên màn hình lại thay đổi theo góc xoay, độ dày và phối cảnh. Hai bìa đang cùng nghiêng ở giữa hành trình đòi hỏi nhiều chỗ hơn cách nội suy đó cấp cho chúng.

| Khổ và cặp sách | Bắt đầu | ¼ | ½ | ¾ | Kết thúc |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 px · Kiếm Lai và cuốn kế | 1,7 | −21,7 | −29,6 | −21,1 | 2,3 |
| 1440 px · Tam Thể và cuốn kế | −3,3 | −40,9 | −53,3 | −39,7 | −2,9 |

Khoảng đo bằng mép trái cuốn kế trừ mép phải cuốn đang chọn. Giá trị âm là hai khoảng chiếu ngang giao nhau, không phải diện tích pixel bị che. Ảnh ở nửa hành trình xác nhận bìa che nhau. Trong năm mẫu, đoạn giữa tệ nhất. Tăng khoảng cách cố định cho toàn kệ sẽ lại làm thưa gáy khi đứng yên. Nên thử tính biên ngoài ở từng góc xoay rồi dịch các cuốn lân cận vừa đủ. Đo lại cả lúc đổi hướng và thả tay giữa chừng.

## Đối chiếu bên ngoài

| Tham chiếu | Điều hữu ích cho KeyV | Cách đối chiếu |
| --- | --- | --- |
| [LaziBook](https://book.lazidi.vn/) và [thư viện](https://book.lazidi.vn/library) | Phân nhóm để duyệt. Trong phòng đọc, quan hệ giữa trang đơn, trang đôi, cuộn dọc và cử chỉ lật quan trọng hơn đồ trang trí. | Dùng [hồ sơ đối chiếu R4](KEYV_R4_LAZIBOOK_HANDOFF.md) và [biên bản sửa tiếp](KEYV_R4_LAZIBOOK_FOLLOWUP.md) để so theo từng thao tác. |
| [Khoaverse](https://khoaverse.fun/) | Có lối vào sách cá nhân, duyệt theo nhóm và mở đọc. Các chi tiết nhô gáy, độ nghiêng và lăn chuột lấy từ phản hồi trực tiếp của chủ dự án. | Kiểm tra ba pha trỏ, chọn và đổi cuốn. Chưa đo thời gian chuyển động hay xác định công nghệ họ dùng. |
| [Apple Books](https://support.apple.com/guide/iphone/read-books-iphc1af7c57/27/ios/27) và [Kobo](https://help.kobo.com/hc/en-us/articles/360017676993-Use-the-search-filter-on-your-Kobo-eReader) | Đọc tiếp, duyệt bộ sưu tập và giới hạn phạm vi tìm kiếm là các việc khác nhau. | Thử tìm theo tên đã biết và tìm khi chỉ nhớ thể loại hoặc bộ. Không giả định mọi người mở ứng dụng vì cùng mục đích. |
| [Apple HIG về vật liệu](https://developer.apple.com/design/human-interface-guidelines/materials) | Kính dùng cho công cụ và điều hướng phía trên nội dung. | So độ đọc được trên nền sáng và tối. Không đặt mảng mờ chữ nhật sau tên tác phẩm. |
| [WCAG 2.2 mục 2.5.7](https://www.w3.org/TR/wcag/#dragging-movements) | Với thao tác kéo do ứng dụng xử lý, cần có cách đạt cùng kết quả bằng con trỏ mà không phải kéo. | Thử chạm từng gáy, bấm nút và điều hướng bàn phím bên cạnh vuốt. |

## Mốc và cách lặp lại

- Mốc nhánh là [8574715](https://github.com/gitvcloudd/KeyV/commit/857471503b37d922659fc4b66d604312856a7804), bao gồm các sửa phòng đọc từ `4406641`. Chạy `npm run build`, bản HTML có SHA-256 `9fd1810b77c677d1d122afef0316d4f52f7801bd48a704bb2184621f73df1d96`, trùng [bàn giao kệ vật lý](KEYV_R4_PHYSICAL_SHELF.md). Bản B là tệp đối chiếu riêng `KeyV_Ke_B.html`, SHA-256 `c46f23d8cc27b918a2e32460fe226af336944bf16ad8a0093e6268ea7a481b1b`. Không đưa mã B vào nhánh.
- Playwright trên Chromium 143 Linux, HTML ngoại tuyến, GPU tắt. Với mỗi bản, mở ngữ cảnh mới có cảm ứng mô phỏng, giảm chuyển động, chờ nút đọc sẵn sàng và `document.fonts.ready`. Lần lượt đổi khổ 390, 360, 1440, 2560 như bảng, chờ hai khung hình. Đo `.edition-card` đầu, `.mobile-bottom-dock` và hiệu `scrollWidth - clientWidth` của `.centered-filter-capsule`. Về 390, chạm Kiếm Lai, cuộn đến tủ và chọn Truyện tranh.
- Đo riêng bản B bằng chuột ở 1440 rồi 390 trên cùng trang. Đặt `keyv.animate=no`, giữ tùy chọn giảm chuyển động của hệ thống ở trạng thái tắt. Kéo từ giữa kệ sang trái 1,65 lần chiều rộng nút gáy đầu tiên, lấy năm mẫu cách đều. Với mỗi cuốn, lấy biên bao của bìa trước, gáy, bìa sau và mép giấy phải bằng `getBoundingClientRect()`. Biên bao có thể tính cả mặt bị khuất. Đo hình học này không thay thế kiểm tra trên Android, đo tốc độ GPU hay thử với người dùng.

## Kiểm tra riêng đường đọc tiếp

Trên HTML R4 ngoại tuyến, Chromium Linux 143, cảm ứng mô phỏng 390 × 760, giảm chuyển động, tắt WebGL, tạo dữ liệu thử Kiếm Lai ở 0% với mốc `p32`. Chạm Đọc tiếp, kiểm tra dòng đánh dấu, về giới thiệu, về bìa, mở giới thiệu rồi Bắt đầu đọc. Dòng đánh dấu ở y = 36,296875 px cả trước và sau. Mốc lưu giữ nguyên. Dữ liệu này chỉ tồn tại trong ngữ cảnh kiểm thử tạm.

Phép thử này chỉ kiểm tra một hành trình. Lượt chạy Playwright bổ sung gặp timeout khi đợi khởi tạo dữ liệu và hiển thị nút đọc. Lượt đầu còn lẫn tệp kiểm thử trang chủ của bản thử đã bỏ nên không dùng làm kết quả cho nhánh. Khi kiểm tra lại, lấy cả mã và bộ kiểm thử từ cùng mốc GitHub. Không coi đây là xác nhận toàn bộ hồi quy hoặc kiểm chứng thiết bị thật.

### Kết quả nhóm kiểm tra bổ sung

Sau khi đối chiếu tệp kiểm thử, cấu hình và fixture với `8574715`, chạy bốn tệp `anchor4a`, `mobile-home`, `readerFollowup` và `scrollFrontMatter` bằng Chromium Linux qua HTML. Cấu hình tạm ngoài kho dùng một worker, GPU tắt, 120 giây mỗi ca, 600 giây tổng, giữ nguyên các phép kiểm tra. Hai lượt có thời gian chạy trùng nhau trên Cloud nên không dùng thời lượng để kết luận hiệu năng sản phẩm.

**6 đạt, 3 lỗi, 1 chưa chạy** trong 10 ca. Hết hạn 600 giây cả khi kết thúc bộ thử. Không tính phép thử riêng ở trên thay cho ca chưa chạy.

| Mục còn mở | Điều quan sát được | Cần xác minh khi làm phòng đọc |
| --- | --- | --- |
| anchor4a · mốc khi xoay | Hết 6 giây đợi IndexedDB tạo dữ liệu ban đầu, trước bước so ký tự | Chạy riêng với hồ sơ mới, đo thời gian tạo dữ liệu, giữ nguyên phép so ký tự |
| mobile-home · tỷ lệ bìa | Hết 6 giây đợi nút đọc khả dụng trước khi đo tỷ lệ | Phân biệt khởi động chậm với lỗi bố cục bằng ảnh và nhật ký tải |
| readerFollowup · màn ngang thấp | Ở 980 × 360, ảnh có cụm nút thu gọn. Phép thử đợi `.reader-footer` 10 giây. [ReaderSurface](../../src/reader/ReaderSurface.tsx) dùng PagedReaderTools thay cho footer khi phoneControls bật | Đối chiếu bố cục mong muốn ở 980 × 360 và 980 × 480 trước khi quyết định sửa giao diện hay cách định vị trong phép thử |
| scrollFrontMatter · đi qua giới thiệu và bìa | Chưa chạy trọn ca có PageDown do hết thời gian toàn bộ | Chạy riêng, kiểm tra vị trí cuộn và mốc lưu sau khi đọc thêm |

Lần chạy đầu đã dùng lẫn kiểm thử trang chủ cũ, báo 10 lỗi và bị loại khỏi thống kê trên. Không sửa bộ thử hay mã ứng dụng trên nhánh nghiên cứu.
