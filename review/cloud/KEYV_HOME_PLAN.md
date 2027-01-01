# KeyV · Kế hoạch thử trang chủ

> Lịch sử. Dùng [điểm bắt đầu hiện hành](../../START_HERE.md) cho trạng thái và quyết định mới nhất.

> **Kế hoạch cũ, lưu để đối chiếu.** Sau phản hồi của chủ dự án, ngừng so ba cấu trúc trang. Không làm phương án 2 đưa thư viện lên thay kệ. Giữ Khám phá và tủ phía dưới. Xem [nghiên cứu chuyển động của một hàng sách](KEYV_SHELF_STUDY.md) cho hướng hiện hành.

16/12/2026 · [Số đo, ảnh và tài liệu đối chiếu](KEYV_HOME_RESEARCH.md)

**Trạng thái.** Đã khảo sát bản R4 và B gốc. Chưa chọn thiết kế. Chưa thêm thư viện hay sửa mã sản phẩm. Các mô tả dưới đây là giả thuyết để kiểm tra. Mời chủ dự án xem các luồng và đánh đổi trước khi quyết định làm mẫu nào.

## Một câu hỏi phải trả lời trước khi vẽ

Khi đang xem một cuốn khác, người đọc có thể vừa giữ chỗ trong tủ, vừa mở lại cuốn đọc dở bằng một thao tác không? Cả ba phương án dùng cùng sách, bìa, trạng thái, khả năng tìm và bộ điều khiển. Vị trí và vai trò của kệ thay đổi. Không so bằng ba bảng màu.

| Giả thuyết | Máy tính | Điện thoại | Điều có thể khiến phương án bị loại |
| --- | --- | --- | --- |
| 1. Mở vào cuốn đang đọc | Gáy xếp sát, cuốn hiện tại xoay ra trong cùng hàng. Tên, tác giả, tiến độ và nút đọc nằm dưới. Lối vào cả tủ luôn thấy được. | Khi mở chỉ hiện một bìa chính và gáy kế bên. Vuốt để duyệt. Nút vào tủ cuộn đến đúng bộ chứa cuốn đang chọn. | Người có tủ lớn phải đi qua phần trưng bày quá thường xuyên. Thử tìm một tập nằm ngoài khay nhanh. |
| 2. Mở vào thư viện | Lưới hoặc danh sách chiếm phần lớn diện tích. Bên cạnh là sách đang xem và một kệ gần đây. Chọn cuốn khác mà lưới không nhảy. | Phía trên lưới có dải đọc tiếp gọn. Chạm cuốn mở vùng xem với kệ cùng bộ. Đóng trả về đúng hàng. | Khó nhận ra kệ và sách gần đây, bảng bên làm chật bìa. Thử cả tủ chỉ có hai cuốn. |
| 3. Mở theo từng nhóm | Mỗi hàng là một kệ có nghĩa, ví dụ Đang đọc và Mới thêm. Chọn tên hàng mở toàn nhóm tại chỗ, giữ thứ tự và cuốn đang xem. | Hiện một kệ đang tương tác và các nhóm tiếp theo với vài bìa đại diện. Chạm tên nhóm để xem lưới. Có đường vào tất cả sách. | Lặp một cuốn quá nhiều lần, phải vuốt ngang nhiều hàng hoặc cuộn dọc bị giữ. Thử một cuốn thuộc cả hai nhóm. |

Ví dụ khi vừa xem Xứ Tuyết nhưng đang đọc Kiếm Lai, phương án 1 phải giữ lối về Kiếm Lai khi kệ đã xoay sang Xứ Tuyết. Phương án 2 giữ dải đọc tiếp dù bảng xem đổi. Phương án 3 để Kiếm Lai trong Đang đọc dù người dùng đã mở Mới thêm. Không hiển thị nút đọc tiếp giả khi tủ mới hoàn toàn.

## Đưa từng giả thuyết qua cùng một phép thử

1. **Bản phác luồng trước khi viết mã.** Dùng cùng kích thước 390 × 844 và 1440 × 900. Mỗi hướng cần ba trạng thái gồm vừa mở, chọn một cuốn và quay về từ hồ sơ. Kiểm tra thêm 360 × 640, 430 × 932, điện thoại xoay ngang và 2560 × 1600. Ghi phần nào bị che, hành động chính và cách vào tủ. Dùng dữ liệu hiện có và hình khối đơn giản, không tạo tranh.
2. **Chọn phương án đáng thử chuyển động.** Trên bản phác, đánh dấu mỗi nơi cần chạm để đọc tiếp Kiếm Lai, chọn Xứ Tuyết và tìm tập 3 của một bộ. Nếu hai hướng trùng nhau ở mọi bước, giữ một. Nếu khác nhau, đưa cả đánh đổi và ảnh cùng khổ cho chủ dự án xem trước vòng mẫu.
3. **Mẫu tương tác độc lập khi được yêu cầu.** Dựng phần kệ với dữ liệu giống nhau, bao gồm bìa tự dựng và bìa người dùng. Thử đổi hướng giữa chừng, đổi cuốn liên tục và cuộn qua kệ. Chỉ chạy thử Three.js khi chỉ ra được thiếu sót cụ thể của phương án nhẹ. Chưa tích hợp phần phòng đọc hay chuyển đổi dữ liệu trong mẫu.
4. **Quyết định bằng bằng chứng.** Ghi lại số thao tác, lần chọn nhầm, quãng cuộn, thời gian tới đúng cuốn, vị trí khi quay lại, độ rõ chữ và phản hồi của chủ dự án. So từng nhiệm vụ với R4. Không gộp thành điểm đẹp tùy ý. Mô phỏng đủ để sàng lọc lỗi hình học. Cảm giác trên Android và mức độ yêu thích cần được ghi riêng.
5. **Sau khi chốt hướng.** Tích hợp từng phần, giữ lối quay lại mốc `8574715`. Kiểm tra unit, build, Playwright qua HTML và HTTP, PWA nếu có thay tài nguyên ngoại tuyến. Xem ảnh, quay chậm thao tác và thử trên Android thật. Ghi mốc bàn giao, phạm vi chưa kiểm chứng và kết quả riêng cho từng môi trường.

## Những chi tiết quyết định cảm giác của cuốn sách

**Tỷ lệ và vật liệu.** Dùng [SmartBookCover](../../src/components/books/SmartBookCover.tsx) và bìa có sẵn. Bìa người dùng được ưu tiên. Khi thiếu, thử phương án chữ gồm tên sách và tác giả, bảng màu theo thể loại, độ tương phản ổn định. Đặt bìa sáng, tối, gáy mỏng, gáy dày và nhiều tập một bộ cạnh nhau. Nhìn thử ở kích thước thực để kiểm tra độ dày giấy, rãnh gáy, mép bìa và bóng tiếp xúc với kệ. Giữ chỗ tích hợp bìa lấy từ EPUB/PDF về sau. Không phụ thuộc bìa minh họa mới.

**Tên và nút.** Tên cuốn đang chọn ở dưới kệ trên một dòng. Đo chiều rộng sau khi phông tiếng Việt tải xong, giảm cỡ trong vùng dễ đọc, ưu tiên thêm chỗ cho tên trước khi rút gọn. Nếu vẫn quá dài, thử cách xem tên đầy đủ bằng chạm và bàn phím. Kiểm tra dấu trên dưới, không có quầng sáng hoặc cạnh chữ nhật sau chữ. Nút đọc là hành động chính. Kính Liquid Glass dành cho điều khiển, có phản hồi khi nhấn, trạng thái đang chọn và viền tiêu điểm. Kiểm tra khi tắt hiệu ứng làm mờ.

**Chuột.** Trỏ vào gáy chỉ nhấc cuốn đó. Độ nghiêng cả hàng nhẹ theo vị trí trỏ và trở về khi rời kệ. Bấm để chọn. Lăn ngang hoặc lăn dọc trên kệ có thể di chuyển sách, không chặn Ctrl + lăn để thu phóng. Trả cuộn cho trang khi đến biên hoặc kệ không còn chỗ lướt. Bàn phím và nút bấm phải đến được cùng cuốn.

**Cảm ứng.** Không nghiêng kệ theo ngón. Chạm chọn, vuốt ngang duyệt, vuốt dọc đi qua kệ. Hủy chạm, đổi hướng, cử chỉ hệ thống hay xoay màn hình đều phải có kết quả rõ ràng. Vuốt qua nhiều gáy không mở hồ sơ. Vùng chạm liền mạch không đòi hỏi nới khoảng hở nhìn thấy giữa các sách.

**Quỹ đạo.** Đo kích thước cuốn một lần khi bố cục thay đổi. Thử chiếu các góc khối sách theo góc xoay dự kiến, dùng biên trái và phải tính khoảng trống hai bên. Cho sách bên cạnh nhường chỗ vừa đủ trước khi bìa quét qua, rồi khép lại từ vị trí hiện có. Khi đổi cuốn, bắt đầu từ tư thế đang thấy. Kiểm tra từng khung với sách đầu, giữa, cuối và hai cuốn dày cạnh nhau. Không chỉ so hai ảnh đứng yên. Tránh đọc kích thước DOM sau mỗi lần ghi trong cùng khung.

**Ánh sáng và hiệu năng.** [Nền WebGL của KeyV](../../src/components/shelf/EditorialDraftingMotif.tsx) đã có ánh sáng, thời tiết, chế độ tĩnh và dừng khi khuất. Thử đồng bộ ánh sáng trên gáy và bóng bằng cùng tham số nền. Sách giữ điểm tựa, không trôi tự do. So với trạng thái tĩnh. Tôn trọng giảm chuyển động và công tắc của người đọc. Không sinh tranh AI, phong cảnh mới hoặc ảnh bìa để lấp chỗ trống.

| Phép thử kỹ thuật | Khi nào đáng làm | Bằng chứng cần lưu |
| --- | --- | --- |
| DOM, CSS 3D và nền hiện có | Mốc đối chiếu, giữ nút và chữ thật | Khung lỗi khi xoay, thời gian dựng hình và độ rõ chữ |
| Bổ sung vẽ bằng mã cho một chi tiết | Khi ánh sáng hoặc bóng tiếp xúc chưa đạt | Cặp ảnh cùng góc và cùng kích thước trước và sau, chi phí vẽ lại |
| Three.js cho riêng vùng kệ | Khi cần chiều sâu, che khuất hay vật liệu mà hai cách trên chưa thể hiện tốt | So trên cùng máy, cùng bìa, cùng thao tác. Ghi dung lượng HTML, thời gian mở, phân vị 95 thời gian khung, bộ nhớ sau nhiều lượt đổi và khi rời trang. Thử mất WebGL, dừng khi khuất và giải phóng texture. |

Tài liệu kỹ thuật để đối chiếu khi làm mẫu gồm [vẽ khi cần](https://threejs.org/manual/pages/rendering-on-demand.html) và [giải phóng tài nguyên](https://threejs.org/manual/pages/how-to-dispose-of-objects.html). Giữ hoạt động ngoại tuyến và khả năng mở sách khi không có WebGL. Chưa cần cài gói mới.

## Dữ liệu thử và phòng đọc

Dùng tủ trống, hai cuốn, 30 ấn bản mẫu và tủ giả lập 1.000 ấn bản. Thử sách tên dài, cùng tên khác tác giả, tập lẻ, bộ dài, chưa đọc, mốc 0% hợp lệ, sách đã xong, nguồn lỗi và bản trích đọc. Tủ lớn dùng để đo việc dựng quá nhiều thẻ và tải bìa cùng lúc. Đây là kế hoạch thử, chưa có kết quả ở 1.000 cuốn.

LaziBook là mốc cho luồng đọc. Trước khi sửa, đối chiếu cùng kích thước, cùng chế độ trang và nội dung được phép dùng. Giữ đầu trang căn phải, nút mục lục có thể che số trang khi bật. Esc xử lý lớp đang mở trước rồi mới ẩn hoặc hiện công cụ. Đối chiếu lật theo tay, buông, hủy, một trang, hai trang và cuộn trong chương. Cuộn dọc về giới thiệu, về bìa rồi trở lại đúng mốc chữ. Mở lần đầu từ bìa, Đọc tiếp vào đúng mốc kể cả 0%, Đọc thử không ghi tiến độ thật. Giữ IndexedDB v2, quy tắc bảo mật và quyền hiện hành. Xem [trạng thái R4](KEYV_R4_LAZIBOOK_FOLLOWUP.md) trước khi coi một việc là lỗi mới.
