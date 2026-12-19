# KeyV | Kế hoạch hợp nhất từ P5 đến bản dùng hằng ngày

**19/12/2026 · Đã chốt 4H v8, hợp nhất vào main theo lệnh chủ dự án, mở P5.** Chủ dự án đồng ý chuyển phiên và xem lại UI khi các chức năng đã được tích hợp đầy đủ. Lộ trình hiện có được dùng làm cơ sở thực hiện P5; các phần P6–P9 vẫn là kế hoạch sau. Tài liệu này gom các việc còn hiệu lực sau P4 vào một trình tự duy nhất. Dùng mã P5 đến P9 để tra lịch sử. Khi kế hoạch được duyệt, cập nhật trực tiếp tại đây nếu thay đổi thứ tự, phạm vi hoặc tiêu chí. Giữ các biên bản cũ làm nguồn đối chiếu. Không coi việc lập kế hoạch là nghiệm thu 4H, cho phép hợp nhất nhánh, đưa dịch vụ lên mạng hay cấp quyền Drive.

## 1. Kết quả cần đạt

Người dùng mở KeyV lần đầu, thêm một EPUB từ máy, thấy đúng bìa và mục lục, đọc vài đoạn, đóng ứng dụng rồi mở lại khi mất mạng. KeyV đưa họ về đúng đoạn ngay cả khi cỡ chữ đã đổi. Họ có thể thêm truyện tranh và PDF vào cùng tủ, tìm lại từng cuốn, gỡ nội dung để tiết kiệm bộ nhớ và nhập lại mà giữ dấu trang. Khi muốn, họ mới dùng kho trực tuyến hoặc mang tiến độ sang thiết bị khác. Đây cũng là kịch bản nghiệm thu xuyên suốt.

**Thay đổi quan trọng nhất** là tách P8 cũ thành hai phần. Việc tìm và quản lý sách đã nhập phải dùng được ngay ở P5. P8 tập trung vào nguồn danh mục, khám phá và tải theo nhu cầu. Tương tự, sao lưu thủ công phải kiểm chứng ở P5 trước khi tính đến Drive. P7 hoàn tất bản đọc cục bộ đa định dạng có giá trị sử dụng độc lập. P8 và P9 có thể hoàn thiện riêng nếu một dịch vụ chưa sẵn sàng.

| Phạm vi trước đây | Vị trí mới | Mốc chứng minh |
|---|---|---|
| 4H Sequoia v8 | Đã chấp nhận để chuyển P5 | Biên bản v8 và phản hồi chủ dự án ngày 19/12/2026 |
| P5 nhập sách | P5.1 đến P5.5, gồm tủ cục bộ và phục hồi | Nhập, đọc, mở lại ngoại tuyến, khôi phục |
| P6 truyện tranh | P6, dùng chung đường nhập và công cụ ảnh | CBZ đọc đúng thứ tự, đúng hướng, đúng trang |
| P7 PDF | P7, kế thừa điều khiển trang cố định từ P6 | Đọc cả tài liệu chữ và bản quét, chịu được tệp lớn |
| P8 kho thật | P5.4 giữ trạng thái trong máy, P8 duyệt và tải từ kho | Tải theo ấn bản, cập nhật lỗi vẫn đọc bản cũ |
| P9 Drive | P5.5 xác định dữ liệu mang theo, P9 đồng bộ tùy chọn | Hai thiết bị có thay đổi độc lập và xung đột |
| Notebook và công cụ biên tập | Xem lại sau các chức năng chính | Chưa cam kết phiên hoặc ngày phát hành |

## 2. Điểm xuất phát và phần còn nợ của 4H

**Cập nhật 19/12/2026.** Mã chốt là `91e3372`, tài liệu tại `0332212` trên nhánh Sequoia. Xem [v8](KEYV_4H_SEQUOIA_V8.md) và [bàn giao P5](KEYV_P5_HANDOFF.md). Các bước đối chiếu v3 bên dưới là lịch sử và tham chiếu hồi quy. Không yêu cầu lặp lại vòng 4H trước khi bắt đầu P5. Những điều chưa xác minh trên máy thật vẫn mở.

Đối chiếu ngày 18/12 tại main 8827d2d, nhánh codex/keyv-4h-sequoia ở 21a9870, bản thử v2 ở 4084a4d. Khi triển khai phải kiểm tra lại đầu nhánh, ghi mốc được duyệt và nguồn tích hợp. Không lấy riêng main làm điểm bắt đầu nếu như vậy sẽ mất các sửa đổi Sequoia đã được chọn. Không nhập nhánh video vào sản phẩm.

1. **Đo trước khi sửa.** Ghi lại cùng đường lia chuột trên nền trống, qua mười gáy sách, cuộn kệ và rút/cất một cuốn. Chạy ba lượt mỗi trường hợp trên cùng máy, ghi trung vị, p95 thời gian khung hình, số khung trên 50 ms và thời gian tác vụ dài. Tách lần lượt nền, hiệu ứng rê và bố cục để tìm nguyên nhân. Đo lại khi bật đầy đủ. Nếu chưa tái hiện được, ghi rõ môi trường và giữ mục này mở.
2. **Chốt phần dùng chung.** Sequoia 15 là hướng duy nhất. Giữ kệ B, thanh giờ tự động và tùy chỉnh, chữ rõ, logo độc lập, công cụ sáng/tối cân đối. Trên điện thoại giữ điều hướng dưới ở cả ba trang. Thử chạm giữa và mép nút Hiển thị và lọc khi vào Kệ sách, kiểm tra chính phần tử nhận chạm. Thử thanh Chrome ẩn/hiện, bàn phím, xoay ngang, dải sách sát nhau vừa đủ, không nghiêng theo chuột trên cảm ứng.
3. **Chốt phòng đọc.** Đặt Aa và mục lục thấp giữa trên desktop, bảng dưới trên điện thoại. Tách thiết lập chữ, giấy, cách đọc và mô phỏng sách. Giữ tên chương và số trang trên phải, đường từ cuộn dọc về giới thiệu và bìa rồi trở lại đúng đoạn. So cùng cặp trang khi kéo hai chiều, nhả, hủy và lật nhanh. Bìa cứng xoay nguyên tấm, bìa mềm cong, giấy đục, bóng gáy và mép dịu. Kiểm tra cả phím, chuột, cảm ứng, Esc, trả tiêu điểm và giảm chuyển động.
4. **Chốt hồ sơ và cách duyệt.** Bìa rời cho lưới dày, thẻ khi có thông tin giúp chọn sách, dải ngang cho nhóm duyệt nhanh có đủ sách. Hồ sơ trình bày rõ ấn bản và hành động chính. Kiểm tra nắp bảng, nút đóng và đường quay lại. Không ngụ ý hồ sơ mẫu đã có chương. Tránh tạo thêm một trang Thư viện trùng Tủ sách.

Bàn giao v3 gồm HTML độc lập, ảnh cùng góc v2/v3, video lật hai chiều, bảng đo và lỗi còn mở. Dùng [chỉ mục bốn video](KEYV_LAZIBOOK_REFERENCE.md) để đối chiếu 16-07-18 ở 55 và 64 đến 94 giây, 21-35-55 ở 40 đến 63 giây, 21-37-17 ở 17 đến 32 giây, 21-38-41 ở 3 đến 39 giây. Tỷ lệ bảng trong video là tham khảo. Chuyển phiên sau khi chủ dự án duyệt phần trải nghiệm và giao triển khai P5.

## 3. Quy ước áp dụng từ P5

**Ba nơi, ba việc.** Trang chủ để đọc tiếp và mở Tủ sách đã lưu. Kho sách để khám phá danh mục. Nguồn & Tệp để nhập, kiểm tra, xử lý lỗi, quản lý dung lượng và kết nối. Cùng một ấn bản dùng chung hồ sơ và tiến độ dù mở từ đâu. Khi quay lại, trả người đọc về đúng nơi họ vừa rời.

**Dữ liệu.** Phân biệt tác phẩm, ấn bản, phiên bản nội dung và bản lưu trên máy. Hai tệp cùng tên chưa đủ căn cứ để gộp. Tệp trùng nội dung không tạo hồ sơ kép. Giữ bản dịch khác độc lập. Mốc đọc gắn với ấn bản và phiên bản nội dung. Truyện chữ dùng chương và vị trí ký tự, CBZ dùng trang ảnh và vị trí tương đối, PDF dùng trang tài liệu và điểm trong trang. Phần trăm chỉ phục vụ hiển thị. Tách kiểu đọc, mức thu phóng và kích thước cửa sổ theo thiết bị.

| Tình trạng trên máy | Hành động chính | Quy tắc bảo toàn |
|---|---|---|
| Có hồ sơ, thiếu nội dung | Chọn tệp hoặc Tải về nếu có nguồn | Giữ mốc cũ, không tạo chương hoặc phần trăm giả |
| Đang nhập hoặc tải | Xem tiến trình, hủy | Gỡ phần tạm khi hủy, giữ bản đang dùng |
| Có một phần được xác nhận | Đọc phần đã có, lấy phần còn thiếu | Liệt kê rõ phạm vi, không báo đã tải đủ |
| Đủ nội dung, chưa đọc | Mở sách | Truyện chữ bắt đầu từ bìa, thử đọc không ghi mốc |
| Có mốc hợp lệ | Đọc tiếp | Vào nội dung dù hiển thị 0% |
| Cập nhật thất bại hoặc mốc không khớp | Dùng bản cũ, thử lại hoặc chọn vị trí | Không tự đưa về đầu hay ghi đè dấu trang |

## 4. P5 | Hoàn thành đường đi từ tệp đến lần đọc tiếp

**P5.1. Kiểm kê dữ liệu và thử với một KVB đã biết kết quả.** Đọc [kiểu dữ liệu](../../src/types/keyv.ts), [lớp lưu trữ](../../src/db/storageAdapter.ts) và [ghi tiến độ](../../src/db/bookMutations.ts). Lập bộ dữ liệu IndexedDB v2 có hồ sơ thiếu chương, sách đã đọc ở 0%, dấu trang và bản đọc thử. Mở một KVB hợp lệ qua bộ chọn tệp, lưu, đóng hẳn, mở lại khi ngắt mạng. Tận dụng chỉ mục chương hiện có. Chỉ nâng phiên bản cơ sở dữ liệu nếu chứng minh cần thêm kho hoặc chỉ mục, có thử chuyển đổi trên bản sao và xử lý hai tab đang mở. Không xóa kho để sửa lỗi.

**P5.2. Hoàn thiện nhập đơn.** Một nơi kiểm tra định dạng, dung lượng và khả năng ghi trước khi lưu. KVB kiểm tra phiên bản, cấu trúc khối, thứ tự và tham chiếu. TXT xử lý BOM, xuống dòng, dấu tiếng Việt, nhận diện tiêu đề chương và cho xem trước khi tách không chắc chắn. EPUB đọc thứ tự từ spine, đối chiếu mục lục, đường dẫn ảnh, bìa, thơ, bảng, chú thích và liên kết quay về. Chặn mã thực thi và tài nguyên mạng ngoài ý muốn. Báo rõ tệp khóa hoặc không hỗ trợ. Giữ bìa thật nếu có, dựng bìa dự phòng bằng mã khi thiếu. Không đưa trình biên tập vào bước nhập.

**P5.3. Nhập nhiều và phục hồi sau lỗi.** Chọn nhiều tệp, thả tệp, chọn thư mục khi trình duyệt hỗ trợ. Mọi đường vào dùng cùng hàng đợi. Hiện kết quả theo tệp, cho hủy và thử lại riêng từng lỗi. Thử một lô gồm tệp tốt, trùng, hỏng, cùng tên khác nội dung và hết chỗ giữa chừng. Ghi vào vùng tạm theo lô, kiểm tra đủ dữ liệu rồi mới chuyển bản đang đọc. Đóng tab ở từng bước và mở lại để kiểm tra dọn phần dang dở. Không làm mất những cuốn đã nhập thành công.

**P5.4. Tủ sách dùng ngay.** Tìm theo tên và tác giả có hoặc không dấu, lọc loại, trạng thái đọc và khả năng đọc ngoại tuyến. Giữ từ khóa, bộ lọc, thứ tự, cuốn đang chọn và vị trí khi đi qua Nguồn & Tệp, hồ sơ hoặc phòng đọc. Kệ B tối đa mười cuốn, ưu tiên lựa chọn cá nhân và sách đang đọc theo thời gian đọc thực. Với người mới chỉ đề cử từ nguồn sẵn có, chỉ rõ cuốn cần tải. Tủ trống có lối thêm sách. Gỡ nội dung và xóa hồ sơ là hai thao tác khác nhau, giải thích dữ liệu sẽ mất trước khi xóa.

**P5.5. Sao lưu và kiểm chứng trên hồ sơ trình duyệt sạch.** Bản keyv-backup-v2 hiện xuất tùy chọn, hồ sơ, tiến độ và dấu trang, thiếu thân chương. Ghi phạm vi ngay cạnh nút xuất và trước khi khôi phục. Cho xem số mục mới, trùng, xung đột và thiếu tệp. Nhập lại đúng tệp phải nối được mốc. Nếu bản mới đã đổi chương, chỉ chuyển mốc khi đối chiếu được, còn lại giữ mốc cũ để chọn. Không lưu thông tin đăng nhập vào bản sao.

**Điều kiện kết thúc P5.** Có bộ đối chiếu KVB, TXT và ít nhất ba EPUB có quyền dùng thử, gồm truyện dài và sách có cấu trúc phức tạp. Kiểm đếm chương, liên kết và chú thích theo từng mẫu trước khi chạy. Không coi số đếm Tam Thể từ biên bản cũ là đáp án đã xác nhận. Thử đọc, đổi phông, xoay máy, chuyển cuộn/lật, thoát nhanh, mất mạng, nhập lại và khôi phục. Mốc phải dẫn tới đoạn chứa ký tự đã lưu. Không xuất sách riêng trong bản thử chia sẻ.

## 5. P6 | Đọc truyện tranh CBZ

**P6.1. Nhập và đánh số.** Dùng lại hàng đợi P5. Kiểm tra gói nén trước khi giải, giới hạn lượng dữ liệu giải nén, bỏ tệp hệ thống, nhận thư mục lồng và sắp xếp tự nhiên để trang 2 đứng trước trang 10. Chọn bìa theo thông tin hợp lệ hoặc ảnh đầu tiên có thể đọc. Báo trang hỏng đúng vị trí, không âm thầm dồn số trang. Lập danh sách trang nhẹ, chỉ giải mã ảnh đang xem và một số trang lân cận.

**P6.2. Điều khiển.** Hỗ trợ một trang, hai trang, cuộn dọc, trái sang phải và phải sang trái. Giữ bìa đơn, xử lý tranh đôi và số trang lẻ. Khi phóng ảnh, kéo để xem ảnh trước khi chuyển trang. Dùng lại khung Aa, mục lục và dấu trang, thay nhóm kiểu chữ bằng hướng đọc, vừa chiều rộng, vừa trang và thu phóng. Không buộc tranh liền mạch chịu bóng gáy.

**P6.3. Nghiệm thu.** Chạy bộ có trang 1/2/10, tên Unicode, thư mục con, ảnh dọc dài, ảnh đôi, một ảnh hỏng và tập lớn. Đọc cả hai hướng rồi đổi bố cục, xoay máy và mở lại ngoại tuyến. Đúng trang, đúng vùng tranh, không lật ngoài ý muốn khi chụm tay. Theo dõi bộ nhớ sau nhiều vòng đọc và đóng sách, kiểm tra ảnh ngoài vùng xem được giải phóng.

## 6. P7 | Đọc PDF và chốt bản cục bộ

**P7.1. Kiểm tra khả năng mở tệp trước khi làm giao diện.** Thử bộ dựng PDF trên HTML độc lập, HTTP và PWA ngoại tuyến. Ghi rõ kích thước phụ thuộc, cách nạp thành phần xử lý nền và phông chữ khi ngắt mạng. Dùng tài liệu có lớp chữ, bản quét, khổ trang hỗn hợp và tệp có mật khẩu. Nếu không mở được, hướng dẫn rõ, không lưu mật khẩu hay đánh dấu nhập thành công.

**P7.2. Hoàn thiện thao tác tài liệu.** Dùng chung điều hướng trang, phóng và di chuyển từ P6. Bổ sung nhập số trang, mục lục nhúng nếu có, ảnh thu nhỏ, chọn và tìm chữ khi có lớp văn bản. Phân biệt nhãn trang in và thứ tự trang trong tệp. Với bản quét, nói rõ thiếu lớp chữ. OCR chưa nằm trong phạm vi. Giới hạn số trang đang dựng, hủy tác vụ cũ khi đổi trang hoặc mức phóng.

**P7.3. Nghiệm thu bản ngoại tuyến.** Mở liên tiếp EPUB, CBZ và PDF từ cùng tủ, đổi thiết bị mô phỏng, thử đóng đột ngột rồi khôi phục từng cuốn riêng. Với PDF kiểm tra điểm trong trang sau khi đổi độ rộng và xoay máy, tìm chữ có dấu, nhảy mục lục và quay về. Với cả năm định dạng, xác nhận mở lại sau khi ngắt mạng trong cùng môi trường lưu trữ. Không mặc định HTML mở trực tiếp và PWA dùng chung dữ liệu. Bản cục bộ phải hoạt động khi chưa có tài khoản và chưa cấu hình kho.

## 7. P8 | Kho sách thật và tải theo nhu cầu

**P8.1. Chốt nguồn và quy cách danh mục.** Tách bản gốc riêng của chủ kho khỏi gói cho phép phân phối. Dùng bộ mẫu có quyền phát hành để thử danh mục tĩnh cục bộ trước. Mỗi ấn bản có mã ổn định, phiên bản, tác giả, dịch giả nếu có, thể loại, bìa nhỏ, định dạng, kích thước, danh sách gói và mã kiểm tra SHA-256. Thử KVB trước, chỉ mở định dạng khác khi đã kiểm chứng đường tải. Đánh giá giới hạn và chi phí thực trước khi chọn nơi lưu. Không bật dịch vụ có nguy cơ phát sinh phí hoặc công khai tệp riêng.

**P8.2. Khám phá.** Mở Kho sách chỉ lấy danh mục và bìa cần hiển thị. Cho tìm nhanh thể loại, phối hợp điều kiện, chuyển nhóm và xem tất cả trong lưới. Dùng cơ chế giữ trạng thái P5.4 cho từng dải ngang. Thử danh mục rỗng, nhóm ít sách, tiêu đề dài, nhiều bản dịch và kho lớn. Lưu hồ sơ, đọc thử, tải về và đọc tiếp có nhãn riêng. Kết quả tìm kiếm không được tự động tạo bản lưu.

**P8.3. Tải và cập nhật.** Kiểm tra chỗ trống, tải từng cuốn hoặc cụm chương, kiểm tra gói trước khi công nhận, dùng lại cơ chế ghi tạm P5.3. Thử đứt mạng giữa gói, hủy, tải lại, sai mã kiểm tra, thay đổi phiên bản giữa hai lần tải và gỡ nội dung. Khi mất mạng vẫn đọc được phần đã xác nhận. Bản cập nhật lỗi không phá bản cũ. Đối chiếu mốc trước khi đổi sang nội dung mới.

**Điều kiện kết thúc P8.** Từ một danh mục sạch, duyệt hai nhóm, đọc thử, lưu hồ sơ, tải một phần, tải đủ, cập nhật lỗi, quay lại đúng dải và đọc ngoại tuyến. Ghi số yêu cầu và dung lượng tải ở từng bước để phát hiện tải thừa. Phân biệt kết quả trên máy thử và dịch vụ thật. Chưa triển khai công khai khi chỉ hoàn tất thử nghiệm nội bộ.

## 8. P9 | Mang tiến độ sang thiết bị khác

**P9.1. Kiểm chứng trước khi kết nối.** Dùng hai kho dữ liệu độc lập và bản sao P5.5 để thử trao đổi thay đổi. Đồng bộ tiến độ, dấu trang và tùy chọn phù hợp. Giữ riêng kích thước trang, trạng thái thiết bị, tệp sách và thông tin xác thực. Thiết bị thiếu nội dung nhận hồ sơ và mốc để nối lại khi có đúng ấn bản. Không gắn mốc vào tệp chỉ vì trùng tên.

**P9.2. Drive tùy chọn.** Trước khi tích hợp thật, kiểm tra tài liệu hiện hành về quyền, hạn mức, chi phí và điều kiện phát hành. Chỉ kết nối sau thao tác rõ ràng. Tách vùng dữ liệu ứng dụng khỏi quyền chọn tệp cá nhân. Ghi cục bộ trước, gộp thay đổi theo đợt, thử lại khi mở ứng dụng và có mạng. Hiện lần thành công gần nhất, số thay đổi đang chờ và cách kết nối lại. Không hứa đồng bộ sau khi đóng ứng dụng. Đổi tài khoản phải cô lập hàng đợi cũ.

**P9.3. Xử lý xung đột.** Mỗi thay đổi có mã riêng, thiết bị, phiên bản gốc và dấu xóa khi cần. Áp dụng lại cùng thay đổi không nhân đôi. Gộp dấu trang độc lập, không hồi sinh mục đã xóa do thiết bị cũ gửi lại. Nếu người đọc quay về chương trước, không lấy phần trăm lớn nhất làm mặc định. Khi thiếu căn cứ xác định thứ tự, giữ cả hai mốc và cho chọn bằng tên chương, trích đoạn hoặc số trang.

**Điều kiện kết thúc P9.** Máy A đọc tiếp, máy B đọc lại chương cũ khi ngoại tuyến. Hai máy thêm và xóa dấu trang rồi kết nối theo cả hai thứ tự. Thử mất quyền, gửi lặp, đổi tài khoản, ngắt kết nối và khôi phục thủ công. Không mất mốc, không lẫn dữ liệu và vẫn đọc ở máy khi dịch vụ lỗi. Kiểm thử mô phỏng không thay cho thử Drive thật có cấp quyền.

## 9. Cách tổ chức thực hiện và nghiệm thu

Mỗi tiểu mục là một phần có thể giao và kiểm tra riêng. Mỗi phiên có một bản tích hợp cuối. Các vai trò gồm người giữ yêu cầu và đối chiếu, người thực hiện dữ liệu, người thực hiện giao diện, người phụ trách kiểm thử và hiệu năng. Người nghiệm thu độc lập chạy lại hành trình từ đầu. Chỉ tách việc song song sau khi thống nhất dữ liệu đầu vào, đầu ra và phần mã mỗi bên phụ trách.

| Mốc | Điều kiện bắt đầu | Việc có thể chuẩn bị sớm | Bằng chứng chính |
|---|---|---|---|
| P5 | 4H được duyệt và có chỉ đạo chuyển phiên | Danh sách tệp mẫu và kết quả kỳ vọng | Bảng nhập, đối chiếu mốc, phục hồi trên máy sạch |
| P6 | Nhập, lưu và phục hồi ở P5 ổn định | Tập ảnh có thứ tự biết trước | Video phóng, vuốt, đổi hướng và số đo bộ nhớ |
| P7 | Đã thống nhất điều khiển trang cố định | Thử khả năng dựng PDF ngoại tuyến trong P6 | Tài liệu chữ, bản quét và kiểm tra chéo năm định dạng |
| P8 | Có đường nhập đã kiểm chứng và nguồn được phép dùng | Mẫu danh mục sau P5, không cần tải lên mạng | Nhật ký tải, ảnh khôi phục bộ lọc, bản cũ sau lỗi |
| P9 | Danh tính ấn bản và bản sao P5 ổn định | Thử xung đột cục bộ độc lập với P8 | Đối chiếu hai thiết bị trước và sau đồng bộ |

**Ma trận chung.** Desktop 1440 × 900 và 2560 × 1600. Điện thoại 360 × 640, 390 × 844, 430 × 691 và ngang 740 × 360. Ưu tiên 430 × 691 và xác nhận riêng Galaxy A57 với thanh Chrome, bàn phím, tệp thật và cử chỉ. Ghi tách Chromium Linux, Windows, mô phỏng và máy thật. Thử sáng/tối, chuyển động thường và giảm chuyển động. Kiểm tra HTML độc lập, HTTP và PWA theo khả năng của từng môi trường.

**Quyết định qua mốc.** Mất dữ liệu, ghi đè mốc, mở nhầm ấn bản, kẹt thao tác chính, nhận chạm sai, lộ nội dung riêng hoặc báo thành công sai đều phải sửa và chạy lại đúng ca trước khi đề nghị nghiệm thu. Lỗi thẩm mỹ còn lại ghi kèm ảnh, ảnh hưởng và mốc xử lý. Không lấy số kiểm thử đạt thay cho duyệt giao diện. Với hiệu năng, lưu máy, trình duyệt, kích thước mẫu và số đo gốc trước khi đặt ngưỡng. Không làm đẹp số bằng cách tắt hiệu ứng đã chọn.

**Bàn giao.** Ghi commit, cách tái hiện, kết quả mong đợi và thực tế, ảnh hoặc video, dữ liệu thử được phép lưu, phần chưa kiểm tra và bước tiếp. Cập nhật [điểm bắt đầu](../../START_HERE.md), [bàn giao](../../CLOUD_HANDOFF.md) và [ghi nhớ](../../KEYV_PROJECT_MEMORY.md). Giữ ZIP gốc, tệp riêng và dữ liệu người dùng ngoài bản phát hành. Chưa đưa Notebook, OPDS, nhập liên kết, SPEDIT, Editor, âm thanh, TTS hoặc thương mại vào lịch này.

## 10. Nguồn đối chiếu

[Quy tắc dự án](../../AGENTS.md) · [Phạm vi P5 đến P9 và kiến trúc cũ](../PHIEN_4_REVIEW.md) · [Phản hồi 4H, mục 8](KEYV_4H_FEEDBACK.md) · [Định hướng Sequoia](KEYV_SEQUOIA.md) · [Bản thử v2](KEYV_SEQUOIA_DEMO.md) · [Chỉ mục LaziBook](KEYV_LAZIBOOK_REFERENCE.md).

**Việc tiếp theo** bắt đầu từ P5.1 trên `codex/keyv-p5`. Ca đầu tiên của P5 là nhập một KVB thật, ngắt mạng, mở lại đúng đoạn và chứng minh thao tác đọc thử không làm đổi mốc.
