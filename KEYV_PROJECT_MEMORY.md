# KeyV · Quyết định sản phẩm và kỹ thuật

Ngày 02/01/2027. [Trạng thái](START_HERE.md) · [Kết quả kiểm thử](CLOUD_HANDOFF.md) · [Nhật ký đầy đủ đến 30/12/2026](https://github.com/gitvcloudd/KeyV/blob/891174550c795642f692e85d135f5b5bf141ab17/KEYV_PROJECT_MEMORY.md). Khi tài liệu cũ mâu thuẫn, dùng quyết định mới nhất tại đây.

## Đã chốt với chủ dự án

KeyV là thư viện và trình đọc cá nhân tiếng Việt, ưu tiên ngoại tuyến, miễn phí. Không yêu cầu tạo tài khoản để nhập, đọc, lưu mốc hay xuất dữ liệu. Tài khoản KeyV tùy chọn dùng để định danh và kết nối cloud cá nhân. Không xây gói trả phí, giỏ hàng hay dịch vụ lưu trữ ebook tập trung cho mục đích này. Khi dịch vụ tài khoản ngừng hoạt động, người dùng vẫn đọc và xuất được nội dung đã có trên máy.

Bỏ cả macOS Sequoia và Liquid Glass làm hướng thiết kế. Chưa chọn phong cách mới. 4H v8 là mốc chuyển sang P5. Giữ các tương tác đã chấp nhận trong khi đánh giá lại cách tổ chức giao diện. Xem [tiêu chí UI](review/cloud/KEYV_P5_UI_RESEARCH.md). Không lấy tên cũ trong CSS, test hoặc mô tả package làm yêu cầu thiết kế.

Chủ dự án yêu cầu người thực hiện tự dùng luồng thật, tự xem ảnh và video PC cùng mobile, tự phát hiện và đánh giá vấn đề trước khi trình. Kết quả kỹ thuật và trải nghiệm ghi độc lập theo [AGENTS.md](AGENTS.md). Phiên đánh giá F2 chỉ lấy bằng chứng cho UI mới, không vá UI cũ.

Dự án phi thương mại cho nhóm nhỏ. Giữ tên và tác giả ngoài bìa, hỗ trợ bìa gốc và bìa tự chọn. Loại hướng C. Tiếp tục đánh giá riêng A và B, giữ cách trình bày bìa giữa kệ của B làm tham chiếu. Công cụ được che tạm một phần nội dung khi mở, cần dễ đóng và giữ mốc.

Ngày 02/01, ưu tiên hoàn thiện diện mạo và mô phỏng trải nghiệm riêng trước khi nối với sản phẩm. LaziBook và Khoaverse là tài liệu tham khảo. A3 thử thay cảnh theo sách, B3 thử chọn cuốn qua gáy và điều chỉnh đèn kệ. Chưa chốt phương án. Phản hồi tiếp theo cho thấy chữ A3 khó đọc khi đổi màu theo bìa, gáy B3 đẹp nhưng thiếu tự nhiên. Ưu tiên hình dung toàn bộ ứng dụng qua cùng một hành trình trước khi tinh chỉnh hiệu ứng. A4 thử chữ cố định trên nền riêng, B4 thử bỏ gáy giả và dùng bìa hướng ra trước. Cả hai là thử nghiệm. Vòng tới cần xem cả khả năng tìm nhanh một cuốn quen lẫn cảm giác chọn sách khi chưa có mục tiêu. Đặc biệt thử với tên dài, bìa nhiều tỉ lệ và sách chưa có cảnh riêng.

## Những gì đã quan sát

Chủ dự án thử LaziBook Android và xác nhận đóng ứng dụng rồi mở lại vẫn dùng được. Sau khi chủ động đăng xuất rồi đăng nhập lại, người dùng phải xác nhận quyền. Màn hình chọn quyền cho phép đọc và tải tệp Drive, cùng quyền quản lý dữ liệu riêng của ứng dụng. Không suy ra cách họ giữ thông tin xác thực từ ảnh chụp.

Giao diện tách hồ sơ, nguồn sách, bộ nhớ máy, đồng bộ và sao lưu. Có Google Drive, Dropbox, nhập liên kết và OPDS. Drive có tìm kiếm, thư mục con, lối tắt, mục được chia sẻ và ổ đĩa dùng chung. Đồng bộ có công tắc và lần thành công gần nhất. Khôi phục từ tệp có mô tả hành vi gộp. Theo [hướng dẫn](https://book.lazidi.vn/support) và [chính sách của LaziBook](https://book.lazidi.vn/privacy), dữ liệu đọc trên Drive và tệp sao lưu thủ công tách khỏi ebook gốc. Chưa tự kiểm đồng bộ hai máy. Không lưu ảnh hoặc thông tin định danh của người dùng trong kho mã.

## Thiết kế dữ liệu đề xuất, chưa triển khai dịch vụ

1. Phân biệt danh tính KeyV, phiên trên thiết bị, quyền truy cập từng nguồn và công tắc đồng bộ. Giữ kết nối hợp lệ qua đóng/mở và cập nhật. Đăng xuất kết thúc phiên, ngắt nguồn và thu hồi quyền là thao tác riêng. Chấp nhận xác thực lại sau đăng xuất hoặc khi quyền hết hiệu lực. Không hứa đăng nhập một lần vĩnh viễn. Khi đổi tài khoản, cách ly dữ liệu và thay đổi đang chờ. Chỉ gộp kho khách sau khi xem trước và chọn.
2. Sao lưu là bản khôi phục độc lập theo thời điểm. Xuất và nhập phục vụ chuyển máy. Đồng bộ trao đổi thay đổi, kể cả xóa, nên vẫn cần bản sao cũ. Thử bản nhẹ, bản chọn sách và bản kèm nguồn. Tên `.kvbackup` mới là đề xuất, khác KVB. Kiểm phiên bản, toàn vẹn, tệp thiếu, trùng, dung lượng và xung đột trước khi ghi. Bản nhẹ cần đúng ebook để đọc lại. Không xuất khóa hay thông tin đăng nhập.
3. Định danh ấn bản bằng nguồn đã kiểm. Đổi tên tệp không làm mất mốc. Khi sửa bìa hoặc đóng gói lại làm đổi hash, chỉ đề nghị liên kết nếu đối chiếu nội dung đủ chắc. Giữ mốc cũ khi chưa rõ. Tách vị trí hiện tại, xa nhất, lịch sử và xem tạm. Giữ cả hai mốc khi xung đột chưa rõ thứ tự. Đồng bộ dấu trang, ghi chú, bộ sưu tập, thiết lập theo sách khi phù hợp. Phông, cỡ, lề, số cột, hiệu ứng, bộ nhớ đệm và tệp ngoại tuyến mặc định theo thiết bị. Thống kê liên thiết bị còn cần quyết định.
4. Ưu tiên thử Google Drive. Tách quyền dữ liệu ứng dụng (`drive.appdata`) với nhập sách chọn qua Picker (`drive.file`). Không suy ra quyền quét cây thư mục từ một lần chọn. Duyệt toàn Drive bằng `drive.readonly` cần đánh giá điều kiện cấp quyền và xác minh riêng. Mục tiêu là đọc nguồn, ghim hoặc gắn thư mục, lập danh mục và tải sách theo nhu cầu. Gỡ nguồn không xóa tệp gốc. Mất quyền phải giữ mốc và cho nối lại. Nhiều tài khoản Drive, OneDrive, Dropbox, WebDAV, NAS, OPDS và nhập liên kết là các hướng khảo sát.
5. Backend tối giản cho bản web, chẳng hạn Workers và D1, là phương án cần đo. Chỉ lưu định danh và dữ liệu phiên cần thiết. Ưu tiên trao đổi tệp trực tiếp giữa thiết bị và cloud cá nhân. Không lưu mật khẩu Google. Kiểm chi phí vận hành, bảo vệ quyền truy cập, xác minh OAuth và giới hạn riêng của HTML độc lập, PWA, ứng dụng cài đặt trước khi chọn. Không tự bật gói phí. Chưa tạo hạ tầng. Tra lại [quyền Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), [hạn mức](https://developers.google.com/workspace/drive/api/guides/quotas) và [OAuth](https://developers.google.com/identity/protocols/oauth2/web-server) tại thời điểm triển khai.

## Bất biến của P5

- Giữ IndexedDB v2, tệp gốc, khóa và mốc ký tự. Bảo toàn trước khi chuẩn hóa. KVB là chuẩn nội bộ tùy chọn. Phân biệt phần nguồn, chương thật và đích điều hướng. Không gộp khác đích chỉ vì giống tên. Mục lục nhúng vẫn sử dụng được.
- KeyV mặc định. “Nguyên bản EPUB” theo sách dùng tập kiểu an toàn, không chạy mã nguồn hay tải ngoài. Với kho cũ chỉ bổ sung kiểu trong bộ nhớ khi khớp nguồn và cấu trúc. Không tự nhập lại. Trang đo, trang đọc và mặt lật phải khớp.
- Lần đầu từ bìa. Mốc hợp lệ kể cả 0% được đọc tiếp. Xem thử không ghi tiến độ. Phân trang mặc định khung sách, cho chọn phẳng kèm lật. Cuộn dọc phẳng, khóa khung và lật, có đường về bìa. Giữ chữ serif, tên chương và số trang cùng góc phải đi theo giấy. Phân biệt chạm, vuốt, hủy, chọn chữ và đường về vị trí trước.
- Ghi nguyên tử theo sách. Hủy hoặc hết chỗ không để sách dở hay mất sách trước đó. Không bỏ kiểm tra ZIP, nguồn hoặc mốc để qua kiểm thử. Cơ chế bù tùy chỉnh khi tải lại HTML chỉ giữ tối đa 256 lựa chọn trong phiên, nguyên nhân gốc còn mở.

- EPUB chỉ chấp nhận điểm neo trùng khi có đủ dấu hiệu để phân giải. Giữ từ chối trường hợp mơ hồ. Chỉ dựng bản đồ SVG thuộc tập con được hỗ trợ bằng tài nguyên cục bộ. PNG dư một byte phải có đầy đủ khối và CRC đúng. Không bỏ kiểm tra ZIP, CRC hoặc kích thước để mở gói hỏng.
- DOCX phức tạp đủ điều kiện có lựa chọn “Nhập bản đọc đơn giản” tại kết quả từng tệp trong Nguồn & Tệp. Chỉ chuyển khi người dùng chọn. Giữ nguyên bản gốc và cờ wordReflow trong sao lưu. Giới hạn XML chính 24 MiB riêng cho nhánh Word này, không nâng hạn mức EPUB. Không thực thi trường Word. Giữ từ chối trường ngoài phạm vi. Dòng bảng chuyển thành văn bản, ảnh nổi chuyển vào luồng, hình vector Word chưa hỗ trợ có nhãn thay thế. Phần kỹ thuật tách theo tiêu đề và số khối không đồng nghĩa chương của tác giả.
- Đã bổ sung ba ca formatsF2, kiểm tra lựa chọn khi nhập lô, trường Word, hộp chữ, bản đồ, điểm neo, tài nguyên ngoài và PNG. Giữ các kiểm tra cũ.
