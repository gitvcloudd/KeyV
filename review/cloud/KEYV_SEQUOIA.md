# KeyV · Định hướng thiết kế theo macOS Sequoia 15

> Tài liệu lịch sử 4H. Từ 01/01/2027 đã dừng Sequoia và Liquid Glass. Xem [tiêu chí mới](KEYV_P5_UI_RESEARCH.md).

## 19/12/2026 · 4H Sequoia v7 đang chờ nghiệm thu

Tiếp tục từ đầu nhánh `codex/keyv-4h-sequoia` trong `gitvcloudd/KeyV`. Mã v5 đến v7 đã tích hợp trên nhánh này. Đọc [bàn giao v7](KEYV_4H_SEQUOIA_V7.md) và [gói bàn giao gốc](KeyV_4H_v7_Ban_giao.zip) nếu cần phục hồi từ v4. Ưu tiên tài liệu trong nhánh hiện tại. Không chép đè gói ZIP lên nhánh.


## 18/12/2026 · 4H Sequoia v5 chờ nghiệm thu

Đọc [bàn giao và cách kiểm tra v5](KEYV_4H_SEQUOIA_V5.md). Giữ mặt trong bìa trắng, đề xuất tên sách trước giới thiệu. Đã bổ sung cuộn dọc hai chiều và nút ở đầu, cuối phần, chỉnh hình dạng công cụ và sửa nền dừng khi rê chuột. Bến tàu mùa gió là bản thử tách riêng. Chưa duyệt UI, chưa mở P5. Các mục cũ là lịch sử.

## 18/12/2026 · Sequoia v4 chờ duyệt

Đọc [đối chiếu và bàn giao v4](KEYV_4H_SEQUOIA_V4.md). Giữ mặt trái trống ở khổ đôi, trả đúng tờ giấy khi lật ngược, tách cú cuộn chạm đáy và cú chuyển chương. Đã chỉnh công cụ nền sáng, dấu chọn sách và lịch vẽ nền. Kiểm tra A57, bàn rê và cảm giác cửa sổ macOS 15. Chưa duyệt UI, chưa mở P5, không merge hay deploy. Các mốc trước giữ làm lịch sử.

18/12/2026 · Nghiên cứu và nguyên tắc dùng lâu dài · Chưa duyệt bố cục chi tiết

**Quyết định của chủ dự án.** Từ 4H, chỉ phát triển theo macOS Sequoia 15. Dừng so sánh Material 3, Minimalism, hướng kết hợp và Liquid Glass. Giữ sự gọn gàng của mẫu Sequoia. Chủ dự án không thích những mảng trắng đặc lấn át phong cảnh. Kệ B, ánh sáng theo giờ, bìa bằng mã và bố cục A trên điện thoại vẫn có hiệu lực. Chưa làm demo mới, chưa cho phép sửa sản phẩm, hợp nhất, triển khai hay qua Phiên 5.

**Cách đọc.** Các quy tắc dưới đây là đề xuất của người nghiên cứu để giữ cùng một ngôn ngữ khi KeyV lớn lên. Phân biệt quyết định trên với cách thực hiện đang chờ xem xét. Số đo thử là mục tiêu cho web KeyV, không đại diện cho thông số AppKit.

## 1. Điều thực sự học được từ Apple

| Bằng chứng | Nhận xét và giới hạn | Ứng dụng cho KeyV |
|---|---|---|
| [WWDC24 · Tailor macOS windows with SwiftUI](https://developer.apple.com/videos/play/wwdc2024/10148/) | Trong ví dụ cửa sổ có hình lớn, Apple ẩn nền toolbar để hình chạy đến mép trên. Trong ví dụ khác họ dùng vật liệu bán trong suốt. Đây là hai lựa chọn cho hai bối cảnh. | Phong cảnh có thể đi sau hàng công cụ mà không cần phủ một dải kính mờ lên cả bầu trời. |
| [Safari Reader trong Sequoia](https://www.apple.com/newsroom/images/2024/09/macos-sequoia-is-available-today/article/Apple-macOS-Sequoia-Safari-Reader_big.jpg.large.jpg) | Trang đọc sáng, cột chữ có giới hạn, mục lục ở vùng riêng, lựa chọn có dấu hiệu rõ. | Giữ bề mặt đọc yên tĩnh, mục lục và công cụ có ranh giới dễ nhận. Không sao chép cách Safari phân trang cho sách. |
| [Passwords trong Sequoia](https://www.apple.com/newsroom/images/2024/09/macos-sequoia-is-available-today/article/Apple-macOS-Sequoia-Passwords-app_big.jpg.large.jpg) | Có cả nền đặc, màu dịu ở vùng phụ, công cụ gắn với từng cột và một vùng chọn xanh dễ nhận. | Nguồn & Tệp cần hàng thông tin dễ quét. Không thêm ba cột chỉ vì ảnh có ba cột. |
| [Apple công bố macOS 15, tháng 9/2024](https://www.apple.com/newsroom/2024/09/macos-sequoia-is-available-today/) | Dùng mốc phát hành để kiểm tra đúng đời giao diện. | Loại hình Tahoe và các thư viện mô phỏng theo đời mới khỏi bộ mẫu chuẩn. |
| [WWDC20 · Adopt the new look of macOS](https://developer.apple.com/videos/play/wwdc2020/10104/) | Nền tảng từ Big Sur. Toolbar hòa với nội dung, một số nút chỉ lộ nền khi trỏ, bóng phân cách xuất hiện khi cuộn. | Cho lớp điều khiển phản ứng với nền và cuộn, giữ vị trí cố định. |
| [WWDC21 · Qualities of a great Mac Catalyst app](https://developer.apple.com/videos/play/wwdc2021/10053/) | Hành vi bàn phím, menu và khả năng tìm lệnh góp phần tạo cảm giác dùng Mac. | Mỗi lệnh chính có đường đi rõ bằng chuột, phím và cảm ứng. Không chiếm phím của trình duyệt một cách tùy tiện. |

Không suy ra từ ảnh rằng mọi thanh đều trong suốt. Trên Mac, vật liệu quyết định mức nền nhìn xuyên qua, còn vibrancy liên quan tới cách nội dung phía trước hòa sắc với vật liệu. Trên web cần chủ động chọn màu chữ, biểu tượng và nền dự phòng. Một giá trị blur không tái hiện toàn bộ cơ chế đó. Không giả lập đèn cửa sổ, Dock, menu hệ điều hành hoặc lấy phông và biểu tượng hệ thống đóng gói lại khi không có quyền.

## 2. Điểm xuất phát cụ thể của KeyV

Đối chiếu nhánh codex/keyv-4h-library tại 61cdbe8, mã thử 11327b7, ảnh chủ dự án và KeyV_4H_Sequoia_Material3.html. Thanh đen So sánh thuộc mẫu thử, bỏ qua khi đánh giá sản phẩm. Trong mẫu, header desktop là hàng 54 px riêng, nền #fafafa kèm đường chia thường trực. Cụm Thêm, Không gian, Hồ sơ lại nằm trong phong cảnh. Chỉ giảm opacity của header sẽ làm lộ màu của ô phía sau nếu phong cảnh vẫn bắt đầu từ hàng kế tiếp.

| Vị trí hiện tại | Tận dụng | Điểm cần giải quyết khi được duyệt |
|---|---|---|
| [App.tsx](../../src/App.tsx), [NavigationShell](../../src/components/layout/NavigationShell.tsx) | Điều hướng chung đã ở ngoài ba trang. Có sẵn tìm nhanh, nhập nhanh, Không gian, hồ sơ và aria-current trên điện thoại. | Giữ một nơi quản lý trang đang chọn. Không bê cách dựng header theo từng trang của bản HTML cũ vào mã thật. |
| [tokens.css](../../src/styles/tokens.css), [liquid-glass.css](../../src/styles/liquid-glass.css) | Đã có màu theo vai trò, phông giao diện và phông sách riêng. | Lớp pure-liquid-glass buộc nhiều nút dùng cùng blur, phản sáng và góc tròn. Tách hành vi nút khỏi vật liệu theo bối cảnh. |
| [shelf-trial.css](../../src/styles/shelf-trial.css), [responsive-mobile.css](../../src/styles/responsive-mobile.css) | Kệ và thanh dưới đã có hành vi riêng. | Đệm kệ 50 px và thanh cố định cao 48 px cách đáy 10 px cộng vùng an toàn đang được tính riêng. Dành vùng thật cho thanh, kiểm tra trúng chạm. |
| [DiscoverPage](../../src/components/pages/DiscoverPage.tsx), [SourcesHubPage](../../src/components/pages/SourcesHubPage.tsx), [OverlayPortals](../../src/components/modals/OverlayPortals.tsx) | Đã có lưới, tìm lọc, danh sách nhập và các lớp mở. | Đồng bộ nhóm lệnh, tiêu đề, lỗi, Đóng và tiêu điểm. Không thay vòng đời dữ liệu để giải quyết màu sắc. |
| [ReaderSurface](../../src/reader/ReaderSurface.tsx), [reader-glass.css](../../src/styles/reader-glass.css) | Phòng đọc đã có biến màu UI theo giấy và nhánh cho giấy tối. | Nhiều lớp CSS có thể ghi đè nhau. Xem kiểu cuối cùng trên trình duyệt trước khi sửa. Dùng chung quy tắc điều khiển, giữ giấy và phân trang độc lập. |

## 3. Khung điều hướng và ba trạng thái nền

**Desktop.** Đề xuất một hàng duy nhất. Trái là dấu hiệu KeyV, giữa là bộ chọn Kệ sách / Kho sách / Nguồn, phải là Thêm, Tìm nhanh, Không gian, Hồ sơ. Dùng biểu tượng gọn có tên truy cập và chú thích. Tìm nhanh mở ô nhập khi gọi. Khi thiếu chỗ, thu nhãn phụ trước, đưa lệnh ít dùng vào menu có tên. Tránh thêm hàng thứ hai, nhảy vị trí hoặc che tên. Cách đặt bộ chọn giữa kế thừa KeyV, không phải yêu cầu của macOS.

| Bối cảnh | Nền và tương phản | Điều giữ ổn định |
|---|---|---|
| Kệ B ở đầu trang | Để bầu trời tới mép trên. Bỏ đường kẻ cố định. Nếu mặt trời hoặc đám mây làm mất chữ, áp lớp chuyển sắc cục bộ hoặc nền mỏng dưới nhóm khó đọc. | Vị trí lệnh và chiều cao hàng. Dành khoảng trống cho gáy sách, tránh phủ lên bìa. |
| Đang cuộn sang Tủ sách | Khi bìa hoặc chữ đi sau thanh, tăng dần độ che của nền trung tính và xuất hiện đường phân cách mảnh. Trở về đầu thì đảo lại. | Không thay chiều cao, không nhảy nội dung. Giảm chuyển động thì đổi trạng thái trực tiếp. |
| Kho sách, Nguồn, bảng dữ liệu | Kéo màu bề mặt trang lên hàng công cụ. Dùng nền đặc nếu cần, phân cấp bằng trật tự, khoảng cách và độ sáng. | Cùng nhóm lệnh toàn cục. Công cụ lọc và thao tác tệp nằm cạnh nội dung chịu tác động. |

**Điện thoại.** macOS không quy định bố cục cho Galaxy A57. Giữ cách phân cấp của Sequoia, chuyển vị trí theo tầm tay. Thanh ba mục ở dưới trên cả ba trang. Tính chiều cao và vùng an toàn đúng một lần. Nội dung cuộn trong vùng còn lại. Phần trên chứa nhận diện và thao tác, không thêm điều hướng trùng. Màn đầu A đủ kệ và hành động, Tủ sách bắt đầu sau khi cuộn. Khi xoay ngang hoặc phóng chữ, cho cuộn tới mọi lệnh. Bàn phím có thể tạm ẩn thanh nếu cần, không chuyển thanh lên đầu. Phòng đọc tập trung có thể ẩn thanh, khi về phải phục hồi đúng trang và ngữ cảnh.

## 4. Từ vựng giao diện dùng lâu dài

- **Màu.** Phân vai nền cửa sổ, nội dung, lớp nổi, ô nhập, chữ chính, chữ phụ, đường chia, điểm nhấn, chọn, tiêu điểm, cảnh báo và lỗi. Nền trời theo giờ, giao diện sáng/tối và màu giấy là ba lựa chọn khác nhau. Không đổi màu giấy vì đồng hồ sang đêm. Không đổi tương phản theo từng khung mây. Khi thiếu tương phản, tăng độ che cục bộ trước khi thêm bóng chữ.
- **Chữ.** Đề xuất thử system-ui cho lệnh, giữ sans hiện có làm phương án dự phòng nếu cần. Đối chiếu độ rộng và dấu tiếng Việt trên macOS, Windows và Android. Giữ serif cho tên sách, văn bản và lựa chọn phông đọc. Không đổi thông số dàn trang khi đổi kiểu nút. Tên kệ một dòng, lưới tối đa hai dòng, hồ sơ cho xuống dòng đầy đủ.
- **Hình dạng.** Bìa giữ mép sách. Nút chữ bo nhẹ, ô nhập có biên nhận biết, một nhóm lựa chọn dùng chung một nền. Menu và bảng nổi có đổ bóng vừa đủ nhận ra lớp. Tránh khung lồng nhau. Dành dạng tròn cho hình có lý do rõ ràng.
- **Kích thước thử.** Lưới khoảng cách 4, 8, 12, 16, 24 px. Thử nút desktop cao 28–34 px, khu vực chạm điện thoại khoảng 44 px trở lên mà hình nút có thể nhỏ hơn. Chữ lệnh thử 13–15 px desktop và 15–17 px mobile. Không khóa chiều cao khi phóng chữ. Đây là điểm xuất phát để đo, chưa chốt kích thước.
- **Tương tác.** Mọi lệnh phải phân biệt trạng thái thường, trỏ, nhấn, chọn, tiêu điểm bàn phím và vô hiệu hóa. Dùng thêm dấu chọn, biểu tượng hoặc nhãn cho thông tin có ý nghĩa. Đừng buộc người dùng cảm ứng phải hover. Khi giảm độ trong hoặc trình duyệt thiếu hỗ trợ, dùng bề mặt đặc đủ tương phản.
- **Chuyển động.** Phản hồi nút tức thời. Menu mở sát điểm gọi, không làm xê dịch trang. Kệ theo quán tính sách, lật trang theo giấy. Không áp cùng một độ nảy cho tất cả. Hủy kéo phải trả trạng thái hợp lệ. Khi giảm chuyển động, luôn có đường thao tác tương đương.

| Nhiệm vụ | Mẫu dùng chung | Ví dụ KeyV |
|---|---|---|
| Hành động ưu tiên | Một nút nhấn màu trong nhóm, nhãn động từ rõ | Đọc tiếp, Lưu vào tủ, Chọn tệp |
| Lệnh phụ và công cụ | Nút trung tính hoặc biểu tượng có chú thích, nền hiện khi trỏ hoặc nhấn | Hồ sơ, tìm nhanh, mũi tên kệ |
| Chọn một trong vài giá trị | Nhóm phân đoạn với một lựa chọn hiện hành | Ba điểm đến, các chế độ xem loại trừ nhau |
| Bật tắt hoặc điều chỉnh liên tục | Công tắc cho nhị phân, thanh trượt kèm giá trị và cách chỉnh chính xác | Chuyển động nền, giờ, cỡ chữ |
| Lệnh nhanh | Menu cạnh nút trên desktop, bảng vừa tầm tay trên điện thoại | Lọc, sắp xếp, hiển thị |
| Chỉnh nhiều giá trị | Bảng giữ mở, thấy đối tượng đang chỉnh | Aa, Không gian |
| Cần quyết định trước khi tiếp tục | Hộp thoại có tiêu đề rõ, hủy được, giữ tiêu điểm trong lớp | Xác nhận xóa, cảnh báo ghi đè |

## 5. Các màn hình phải cùng một ứng dụng

**Kệ B và Tủ sách.** Giữ tương tác xoay vòng tối đa 10 cuốn, cuốn chọn về tâm, sách bên cạnh nhường chỗ, hover, bánh xe và vuốt. Giữ phong cảnh, bìa và thanh giờ đã chốt. Tên và tác giả không quầng sáng. Nhóm đọc và hồ sơ dùng cùng kiểu nút với hồ sơ tác phẩm. Không nhân đôi kệ hoặc tạo thêm điểm đến Thư viện. Hiển thị và bộ lọc thuộc đầu Tủ sách.

**Kho sách.** Ưu tiên bìa rời, tên thật, tác giả, trạng thái ngắn. Dải ngang chỉ để duyệt nhanh một nhóm có đủ dữ liệu, Xem tất cả chuyển sang lưới. Thẻ sáng dành cho sách có thêm ngữ cảnh hữu ích. Tìm trong kho ghi rõ phạm vi, phân biệt tìm nhanh toàn cục. Cho thấy nhóm hiện hành, số kết quả và cách gỡ từng điều kiện. Khi cuộn sâu vẫn tìm được Lọc. Phải phân biệt đổi nhóm mới với mở rộng dải đang xem. Việc lưu trạng thái xuyên trang thật thuộc Phiên 8.

**Hồ sơ tác phẩm.** Desktop đặt bìa bên trái, thông tin và hành động bên phải. Mobile bìa giữa, phần chữ cùng trục trái, ưu tiên hành động trước giới thiệu dài. Số chương của ấn bản và số chương trên máy ghi riêng, ví dụ Tứ Khố Toàn Thư có 94 chương theo hồ sơ nhưng máy có thể có 0. Không gọi lưu hồ sơ là tải sách. Chỉnh bìa và gáy là thao tác phụ. Số tập hiện sớm trong Bộ sách.

**Nguồn & Tệp.** Chọn tệp và thư mục trước, rồi Vừa thêm, Cần kiểm tra, lối vào Tủ sách và chi tiết lưu trữ. Dùng hàng có tên và trạng thái, lỗi gần trường liên quan. Tách Hồ sơ cá nhân khỏi Hồ sơ tác phẩm. Giữ đúng khả năng nguồn, sao lưu và quyền thực tế. Không báo Drive, OPDS hoặc tải liên kết đã hoạt động khi chưa có. Bản sao hiện không chứa thân chương.

**Phòng đọc.** Khi đọc có thể giấu công cụ. Khi gọi Aa, thuận tiện quan trọng hơn giảm số điều khiển. Đặt cỡ chữ, giãn dòng và màu giấy trong vùng truy cập nhanh, giữ phông và dàn trang dễ tìm. Cho chỉnh liên tục mà vẫn thấy đoạn văn và giá trị vừa đổi. Desktop neo bảng gần nút, điện thoại mở bảng dưới có thể mở rộng. Không đổi kích thước giấy chỉ vì gọi bảng. Giữ tên chương và số trang trên phải theo quy tắc hiện hành. Đóng phải trả về đúng nội dung và tiêu điểm.

**Lật trang.** Vấn đề hai chiều khác cảm giác do chủ dự án phản ánh vẫn mở. Đây là công việc riêng về chuyển động, chưa xác nhận nguyên nhân. Khi có nhiệm vụ, so cùng cặp trang theo hai hướng ở cùng tiến trình, vận tốc, độ cong, độ lộ trang, ngưỡng nhả, kéo chậm, hủy và đảo chiều. Giữ nguồn sáng hợp lý. Không dùng video duyệt kho để kết luận về lật trang. LaziBook tham khảo hành vi đọc, Khoaverse tham khảo tương tác kệ. Sequoia là ngôn ngữ giao diện duy nhất.

## 6. Giữ nhất quán qua các phiên

1. Trước khi thêm điều khiển, xác định tác vụ, phạm vi tác động, mẫu có sẵn và trạng thái bàn phím, cảm ứng, sáng tối, lỗi. Nếu cần ngoại lệ, ghi lý do và cảnh đối chiếu ngay trong tài liệu này.
2. Khi được duyệt triển khai, kế thừa các biến màu hiện có, tách vai trò khỏi tên vật liệu cũ. Dùng chung nút, bộ chọn, menu, bảng chỉnh và hộp thoại. Không thay toàn cục một lớp kính bằng một màu trắng. Không đại tu chỉ để đổi tên thành phần hoặc giảm số dòng. 350 dòng là ngưỡng xem xét.
3. Thứ tự kiểm chứng sau khi được phép làm mẫu là khung chung và kệ B, nhóm điều khiển và Aa, Kho sách cùng hồ sơ, Nguồn và các lớp mở. Chỉ một hướng Sequoia, không cần bộ chọn phong cách. Đây là thứ tự đề xuất, chưa giao thực hiện.
4. Phiên 5 kế thừa hàng nhập, lỗi và trạng thái lưu. Phiên 6–7 dùng lại hệ công cụ cho truyện tranh và PDF, giữ khác biệt thao tác nội dung. Phiên 8 mở rộng danh mục và phục hồi trạng thái. Phiên 9 dùng lại các mẫu quyền, tiến trình và lỗi khi Drive được duyệt. Giữ local-first, IndexedDB v2, mốc ký tự, đọc thử không ghi tiến độ thật. Không tự thêm chức năng.
5. Mỗi lần sửa, ghi ảnh cùng cuốn, cùng giờ, khung nhìn, trạng thái trước và sau. Nếu điều khiển khác vai trò đã thống nhất, sửa thành phần chung hoặc ghi rõ lý do thay vì vá riêng từng trang.

## 7. Tiêu chí dùng để phản biện bản mẫu sau này

| Kiểm tra | Dấu hiệu đạt |
|---|---|
| Desktop 1366 × 768, 1440 × 900, 2560 × 1600, sáng và đêm | Kệ B nối tới mép trên. Một hàng công cụ, không thêm mảng trắng đứt cảnh. Đọc được tên và biểu tượng trên nền sáng nhất. Cuộn qua Tủ sách không đổi vị trí nhóm lệnh. |
| 360 × 635, 360 × 680, 390 × 844, 412 × 820, 430 × 691, ngang 740 × 360 | Thanh dưới không đổi cạnh khi chuyển Kệ → Kho → Nguồn → Kệ. Đo tâm trước và sau tại cùng viewport, chạm thực tại tâm đang nhìn thấy. Hiển thị và lọc không mở nhầm trang. |
| Cuộn, bàn phím, phóng chữ, kích thước thay đổi | Không kẹt lệnh cuối, không giật kệ khi thanh trình duyệt đổi. Tách kết quả mô phỏng khỏi kiểm chứng Galaxy A57 thật. |
| Aa trên giấy sáng, vàng và tối | Tăng chữ hai nấc, đổi giãn dòng, đổi màu giấy, đọc thử đoạn hiện tại mà không phải mở lại bảng. Theo dõi số lần chạm và vị trí đọc. |
| Menu, hộp thoại, tìm nhanh | Tab và Shift+Tab hợp lý, Esc đóng đúng lớp, Đóng dễ tìm, trả tiêu điểm đúng nút. Nội dung nền không nhận thao tác xuyên hộp thoại chặn. |
| Khả năng đọc | Mục tiêu tương phản 4,5:1 cho chữ thường và 3:1 cho biểu tượng có chức năng, kể cả khi tắt trong suốt. Dấu tiếng Việt không bị cắt. |

Chưa kiểm thử các tiêu chí này ở lượt nghiên cứu. Còn mở để xem bằng mắt sau này là độ trong theo từng nền trời, độ đậm nhóm chọn, kích thước cụ thể và lượng Tủ sách lộ ra trên desktop. Không dùng các lựa chọn đó làm lý do mở lại so sánh phong cách.
