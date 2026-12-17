# Dot · KeyV 4H · macOS Sequoia và Material Design 3

> Đề bài mới thay thế lần so sánh trước. Làm hai mẫu hoàn chỉnh trong cùng tệp. Mở mặc định macOS Sequoia. Không đưa lại ba hướng đã loại vào bộ chọn hoặc mã mẫu.

Khi nhận nhiệm vụ, hãy làm **một HTML độc lập có tương tác** để chủ dự án dùng thử trên điện thoại và desktop trước khi chọn hướng. Tên đề xuất là KeyV_4H_Sequoia_Material3.html. Bàn giao tệp mở trực tiếp offline, không cần cài đặt, máy chủ, tài khoản, CDN hay mạng. Đây là mẫu so sánh tách khỏi sản phẩm. Không chỉnh mã chạy thật, thay bản dựng chính, hợp nhất, triển khai hay chuyển Phiên 5. Giữ tệp nhiệm vụ này đến khi chủ dự án quyết định dọn.

## 1. Điểm xuất phát

Làm trên Cloud độc lập, không động đến Windows local. Lấy HEAD mới nhất của gitvcloudd/KeyV nhánh codex/keyv-4h-library, không reset về 11327b7 hay 3ccaa1c. Ghi lại SHA đã dùng. Đọc theo thứ tự START_HERE.md, AGENTS.md, CLOUD_HANDOFF.md, KEYV_PROJECT_MEMORY.md, review/cloud/KEYV_4H_LIBRARY.md, review/cloud/KEYV_4H_FEEDBACK.md, review/cloud/KEYV_HOME_LIGHT.md, review/PHIEN_4_REVIEW.md. Ưu tiên ghi chú mới nhất. Dùng ảnh và số đo sẵn có. Nếu có quyền Library, xem thêm KeyV_Review_Kham_Pha_Nguon_Tep.html và KeyV_4H_Doi_Chieu_Mobile.html. Đừng gán lỗi của main cho 4H khi chưa đối chiếu.

Tái sử dụng hệ bìa, phong cảnh bằng mã, phong cách ánh sáng và dữ liệu mẫu hiện có. Không sinh tranh AI, thay nền bằng ảnh tùy ý hay lấy ảnh chụp toàn màn hình làm giao diện giả. Dùng tiếng Việt tự nhiên, dấu đầy đủ, dữ liệu có nghĩa. Không thêm TTS, thương mại, tài khoản thật hoặc tính năng ngoài lộ trình. Tách trạng thái minh họa trong bộ nhớ, không đọc hoặc ghi kho cá nhân, IndexedDB v2, tiến độ thật hay quyền thiết bị. Nếu cần đóng gói, làm trong bản sao biệt lập. 350 dòng là ngưỡng xem xét cho nguồn, không nén mã để vừa ngưỡng.

## 2. Sửa điều hướng trước khi trang trí

Chủ dự án thử điện thoại thấy thanh dưới nhảy lên trên khi mở Khám phá (Kho sách). Trong KeyV_4H_So_Sanh_Thiet_Ke.html, #hero > .key-nav nằm cuối phần trình diễn, còn topBar() dựng nav() bên trong .wide-header. Đây là bằng chứng trên HTML cũ. Không sao chép cấu trúc này sang mẫu mới.

- Dựng một khung ứng dụng giữ nguyên khi chuyển giữa Kệ sách, Kho sách, Nguồn. Trên điện thoại, hàng dưới dành riêng cho đúng một thanh điều hướng, ba vị trí cố định theo thứ tự trên. Thay nội dung ở vùng cuộn riêng phía trên. Không dựng thanh mới theo trang, không để thanh chạy qua màn hình khi chuyển cảnh. Chỉ dấu chọn thay đổi. Thanh công cụ theo trang ở trên không được lặp ba điểm đến.
- Tính vùng an toàn đáy một lần. Khi mới mở điện thoại dọc, bố cục A có kệ B, thông tin, hành động rồi thanh dưới. Tủ sách ở phần cuộn sau. Không cộng chiều cao thanh hai lần. Không thu nhỏ cả kệ khi thanh địa chỉ ẩn hiện. Bề ngang hẹp vẫn dùng thanh dưới ở cả ba trang. Đổi dạng điều hướng theo không gian thực khi đổi cỡ cửa sổ, không theo trang hoặc độ dài kết quả.
- Popup chặn khóa lớp nền. Phòng đọc toàn màn hình có thể ẩn thanh chung và dùng công cụ đọc riêng. Quay lại đúng cuốn và điểm cuộn. Khi bàn phím ảo làm vùng nhìn quá thấp, có thể tạm ẩn thanh đồng nhất khi nhập, trả đúng vị trí khi đóng. Không đẩy thanh lên đầu. Giữ ổn định khi chuyển giữa các trang ở cùng kích thước.
- Kiểm thử ngay khung trống rồi lặp lại với nội dung hoàn thiện. Tại cùng viewport và cùng kiểu, đo tâm x/y cả ba nút và mép thanh trước, trong và sau chuỗi Kệ → Kho → Nguồn → Kho → Kệ, đổi nhanh 10 vòng. Sai lệch tối đa 1 px CSS khi khung không đổi. Kiểm tra cả lúc cuộn cuối, khi kết quả rỗng, sau đóng tìm kiếm và đổi hướng rồi trở lại. Trên điện thoại, chạm cùng tọa độ cũ sau chuyển trang phải trúng đúng mục. Nếu còn nhảy, sửa trước khi bàn giao.

## 3. Nghiên cứu rồi dựng hai hệ điều khiển riêng

Trước khi viết giao diện, ghi lại cho mỗi hướng ít nhất ba đối chiếu có nguồn và năm quyết định cụ thể về thanh công cụ, điều hướng, nút, bảng cài đặt, trạng thái tương tác. Ghi phiên bản tham chiếu. Xem cả ảnh và hành vi mẫu. Phân biệt đặc điểm gốc với phần thích ứng cho KeyV. Dùng chung dữ liệu, chức năng, kệ B và vị trí đọc. Cho phép khác cấu trúc điều khiển, mật độ, trình bày và chuyển động.

### macOS Sequoia 15

- Bắt đầu từ [ảnh Apple khi phát hành Sequoia](https://www.apple.com/newsroom/2024/09/macos-sequoia-is-available-today/), [Apple Design Resources](https://developer.apple.com/design/resources/) và [HIG](https://developer.apple.com/design/human-interface-guidelines/). Tìm thêm hình đúng đời macOS 15 của Books, Finder, System Settings. Kiểm tra ngày và phiên bản vì tài liệu hiện hành có thể đã đổi. Ưu tiên hình đúng đời khi có khác biệt. Không lấy Tahoe hoặc iOS làm chuẩn desktop.
- Desktop thử thanh công cụ gọn, tiêu đề và tìm kiếm thẳng trục, nhóm thao tác theo vai trò, nền cửa sổ trung tính, phân cách mảnh, sắc xanh hệ thống cho hành động mặc định và tiêu điểm. Phân biệt nút biểu tượng trên thanh, nút thông thường, nút mặc định và chọn phân đoạn. Tránh mọi nút đều nổi hoặc dạng viên thuốc. Không giả thanh menu hệ điều hành, ba đèn cửa sổ hay dock trang trí.
- Xem sách theo tinh thần Books. Menu Hiển thị, Lọc và Không gian mở sát nút gọi, dấu chọn rõ, Esc trả tiêu điểm. Bảng Aa gần nút, hàng nhãn và giá trị thẳng cột, nút tăng giảm, thanh trượt, mẫu màu giấy có dấu chọn. Dùng vật liệu mờ vừa phải khi có ích, nền nội dung ổn định. Tách hover, nhấn, được chọn, vô hiệu hóa và vòng tiêu điểm.
- Mobile là chuyển thể cho cảm ứng. Giữ ngôn ngữ biểu tượng, màu nhấn và thứ bậc chữ. Dùng thanh dưới cố định và bảng mở từ đáy khi thiếu chỗ. Tránh ép chiều cao nút desktop lên điện thoại. Dùng phông hệ thống với fallback tiếng Việt, biểu tượng có quyền sử dụng. Nêu giới hạn tái hiện trên Android.

### Google Material Design 3

- Đọc [Material 3](https://m3.material.io/), [hệ thống Material 3 của Android](https://developer.android.com/develop/ui/compose/designsystems/material3), [điều hướng thích ứng](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation). Xem mẫu chính thức của navigation bar, rail, top app bar, chips, bottom sheet, slider và switch. Dùng Material 3 tiêu chuẩn làm mốc, tránh trộn Material 2 hoặc tự chuyển sang Expressive.
- Xây bảng vai trò màu sáng và tối từ một màu hạt giống xanh phù hợp phong cảnh. Phân biệt surface, surface container, on-surface, primary, on-primary, secondary container và outline. Kiểm tra chữ trên từng cặp màu. Dùng độ đậm bề mặt để chia lớp, Roboto hoặc font tương đương đủ dấu, biểu tượng Material có giấy phép. Không nhuộm bìa hoặc giấy theo màu giao diện.
- Mobile dùng navigation bar với chỉ báo chọn sau biểu tượng, nhãn ổn định, top app bar chỉ chứa tác vụ của trang. Khi đủ rộng chuyển sang rail cố định bên trái trên cả ba trang. Kiểm tra ngưỡng hai bên điểm chuyển, tránh rail lẫn thanh dưới cùng xuất hiện. Không ép desktop thành điện thoại phóng to.
- Dùng filled cho hành động chính, tonal hoặc outlined cho phụ, text cho hành động ít nhấn mạnh. Kho có search bar, filter chips thể hiện lựa chọn, nút gỡ rõ. Aa có bottom sheet mở rộng, slider có giá trị, switch và nhóm chọn phù hợp. Desktop dành chỗ cho bảng cạnh khi đủ rộng. Thể hiện lớp phản hồi khi nhấn, ripple, focus và chuyển động chỉ dấu. Không gắn FAB nếu đã có hành động thêm sách rõ ràng.

### So công bằng

Mở vào kệ B. Có bộ chọn nhỏ ghi macOS Sequoia và Material 3 và đường đi nhanh tới từng cảnh. Tách điều khiển thử nghiệm khỏi điều hướng KeyV, có cách thu gọn và gọi lại rõ ràng trên cảm ứng. Không che nút hoặc làm thay đổi chiều cao màn trình diễn. Cho phép xem từng giao diện nguyên kích thước, không ép hai cột thu nhỏ. Trên desktop có thể thêm phím tắt khi tiêu điểm ngoài ô nhập.

Đổi giữa hai kiểu tại chỗ kể cả khi đang mở bảng cài đặt, hồ sơ hoặc bộ lọc. Giữ cảnh, cuốn, chương, vị trí nội dung, giờ sáng tối, từ khóa, lọc, lựa chọn và popup đang mở. Khi bố cục đổi, giữ đối tượng đang xem trong tầm nhìn. Có lệnh đặt lại mẫu. Giữ cùng dữ liệu, nhiệm vụ, chức năng và kích thước khung nhìn. Cho phép thay đổi phân nhóm, mật độ, vật liệu, bố cục điều khiển và chuyển động. Cả hai hướng phải được chăm chút ngang nhau. Đổi màu đơn thuần chưa đủ.

Dùng cùng một quy tắc cho cùng loại nút trong mỗi hướng. Phân biệt hành động chính, phụ, công cụ, lựa chọn và cảnh báo. Thể hiện trạng thái thường, đang chọn, nhấn, tiêu điểm, vô hiệu hóa khi phù hợp. Dùng dấu hiệu ngoài màu. Tránh kính lồng, quầng sáng chữ, bọc kính từng bìa và biến mọi nút thành viên thuốc. Giữ hình nút gọn, xem vùng chạm ở mục 6. Không để vùng chạm đè nhau. Các số đo là gợi ý, chưa duyệt cứng.

## 4. Năm cảnh bắt buộc ở cả hai hướng

### Kệ B và Tủ sách

Phương án A đã chốt cho điện thoại dọc. Khi mở, thấy trọn phần trình diễn gồm công cụ, phong cảnh, kệ, tên, tác giả, nhóm thao tác và điều hướng bên dưới. Cuộn mới tới Tủ sách. Không để tiêu đề, Hiển thị, bộ lọc hoặc bìa nhận chạm nhầm. Ưu tiên co khoảng trang trí, giữ chữ rõ. Khi xoay ngang, màn thấp hay phóng chữ, cho cuộn tới mọi hành động. Tránh giật kệ khi thanh Chrome đổi chiều cao. Desktop có thể thử hé Tủ sách nếu đủ chỗ.

Giữ kệ B tối đa 10 cuốn, xoay vòng, cuốn chọn về tâm, cuốn cạnh nhường chỗ, hover và bánh xe desktop, vuốt mobile. Giữ tên một dòng, không ruy băng, giới thiệu mobile ở hồ sơ. Giữ thanh giờ có nấc và lựa chọn thủ công. Thử Tam Thể 1 lúc 22 giờ và nền ban ngày. Mở được Không gian, Hiển thị, thêm sách, tìm nhanh, hồ sơ cá nhân. Giữ ba điểm đến Kệ sách, Kho sách, Nguồn. Kho sách còn là tên thử.

### Kho sách

Dùng sáu ấn bản mẫu. Cho so thẻ giới thiệu sáng có thông tin hữu ích, dải bìa đứng theo nhóm có hé cuốn kế và lưới khi Xem tất cả. Không nhân bản sách để lấp hàng. Cho vuốt ngang từng hàng mà vẫn cuộn dọc được. Hỗ trợ chuột và bàn phím. Thử hai cột mobile, sáu cột ở 1440 px. Bìa đầu của lưới nên xuất hiện sớm, tham khảo mốc 188 px của 4H. Tên dưới bìa có thể hai dòng.

Tìm trong kho tách khỏi tìm nhanh toàn ứng dụng. Thử tìm tu kho, chọn KVB, xếp tên A–Z, gỡ từng điều kiện, đổi EPUB sang KVB trực tiếp, mở và đóng hồ sơ. Từ cuối lưới vẫn tìm được Lọc và Sắp xếp. Cho biết nhóm đang chọn và số kết quả. Mô phỏng quay lại đúng cuốn sau khi mở rộng dải hoặc trở về từ Nguồn. Khi chọn nhóm mới có thể bắt đầu từ đầu nhóm. Lưu trạng thái xuyên trang thật thuộc Phiên 8.

### Hồ sơ tác phẩm

Thử Tứ Khố Toàn Thư với 94 chương của ấn bản và 0 chương trên máy, thêm một cuốn đọc tiếp được. Desktop thử bìa trái, nội dung phải, mục lục dưới. Mobile thử bìa giữa, tên nhiều dòng, tác giả, dịch giả và mô tả cùng mép trái, hành động dễ tìm trước giới thiệu dài. Chỉnh bìa, gáy và kiểm tra văn bản là công cụ phụ. Lưu hồ sơ không tải chương. Duy trì trạng thái quan trọng sau khi thông báo biến mất. Thử Bộ sách với số tập hiện sớm như Tập 01.

### Phòng đọc và cài đặt, cảnh ưu tiên

Khi đọc có thể ẩn công cụ. Khi người đọc gọi bảng, ưu tiên thao tác thuận tiện. Không giấu tùy chọn thường dùng để bảng trông trống hơn. Đối chiếu danh sách tùy chọn thật trong mã. Giữ cùng phạm vi ở cả hai hướng. Cho chỉnh liên tiếp cỡ chữ, phông, giãn dòng, lề, màu giấy và cách đọc theo khả năng bản gốc. Hiển thị giá trị hiện tại, phản hồi trực tiếp trên đoạn văn tiếng Việt đủ dài, giữ vị trí đoạn đang đọc. Không đóng bảng sau mỗi lần chỉnh. Desktop thử bảng cạnh nút gọi, mobile thử bảng dưới có thể mở rộng, vẫn nhìn được kết quả. Giữ tên chương và số trang phía trên bên phải theo quy tắc hiện hành.

Kịch bản bắt buộc là mở cài đặt, tăng chữ hai nấc, đổi giãn dòng, đổi màu giấy, quan sát, chuyển phong cách ngay khi bảng mở rồi quay lại đọc. Ghi số lần chạm và lần phải mở lại bảng. So độ dễ tìm, độ chính xác khi chạm và diện tích văn bản còn thấy. Ít nút hơn không tự động tốt hơn.

Cho lật tới và lui cùng cặp trang, kéo chậm, vuốt nhanh, nhả giữa chừng để hủy, đảo chiều. Dùng cùng đặc tính giấy và nhịp cho hai hướng. Quan sát độ cong, mép, bóng, trang lộ ra và ngưỡng hoàn tất. Ánh sáng theo nguồn sáng. Nếu có thể, cho dừng ở 25%, 50%, 75% để so. LaziBook là tham chiếu cảm giác. Không lấy video duyệt kho 47,5 giây làm bằng chứng lật trang. Tách rõ phần tái sử dụng, phần mô phỏng và giới hạn. Chưa có chẩn đoán lỗi thật, không sửa bộ máy đọc sản phẩm.

### Nguồn & Tệp và hộp thoại

Ưu tiên Chọn tệp, Chọn thư mục, Vừa thêm, Cần kiểm tra, đi tới Tủ sách theo loại và Chi tiết lưu trữ thu gọn. Mô phỏng bằng dữ liệu mẫu, thông báo rõ giới hạn. Không bật trình chọn hay yêu cầu quyền thật. Kiểm tra văn bản phải gắn đúng cuốn. Không báo Drive đã kết nối, OPDS hoặc liên kết đã tải, không nói bản sao chứa thân chương.

Cho mở, thao tác và đóng các lớp Không gian, Hiển thị, Tìm kiếm, Thêm sách, Lọc, Sắp xếp, Hồ sơ cá nhân, Bộ sách, hồ sơ ấn bản, cài đặt đọc, chi tiết lưu trữ và xác nhận mẫu. Menu nhanh gần nút gọi trên desktop. Hộp thoại chặn giữ Tab và Shift+Tab bên trong, Esc đóng lớp trên, nút Đóng rõ trên điện thoại, trả tiêu điểm về đúng nút gọi. Lỗi nhập giữ cạnh trường. Không để nút trang trí giả hoạt động.

## 5. Kiểm tra và bàn giao

Mở trực tiếp HTML offline trên Chromium Cloud. Đối chiếu đủ hai hướng và năm cảnh ở 430 × 691 và 1440 × 900. Kiểm tra thêm 360 × 635, 360 × 680, 390 × 844, 412 × 820, 740 × 360 và 2560 × 1600. Thay chiều cao trong cùng phiên từ 635 tới 680, 740 rồi về 635 ở rộng 360. Thử sáng, tối, chuyển động thường, giảm chuyển động, phóng chữ và bàn phím.

Đo lại tâm nút sau bố cục, kiểm tra phần tử nhận chạm và chạm tọa độ thật khi nút hiện trong vùng nhìn. Tránh bộ chọn tự cuộn che lỗi. Xác nhận Hiển thị và lọc không chuyển sang Nguồn hoặc Kho sách. Kiểm tra tràn ngang, chữ cắt, vị trí sau đóng popup, thao tác cuối danh sách, thay phong cách giữa tác vụ và lỗi console. Phân biệt mô phỏng với Galaxy A57 thật.

Trả một HTML tự chứa, hướng dẫn đổi kiểu ngắn, ảnh chụp thực tế desktop/mobile cùng cảnh để đối chiếu và ghi chú ngắn về phần mô phỏng, hạn chế, các khung đã kiểm tra. Không tự tuyên bố nghiệm thu, không chọn thay chủ dự án, không ghi đè sản phẩm. Tài liệu này chỉ giao việc minh họa.

## 6. Điều kiện bàn giao cuối

Kiểm tra một lượt bằng chuột và bàn phím, một lượt cảm ứng. Mục tiêu vùng chạm khoảng 44 px CSS cho bản Sequoia chuyển thể, 48 px CSS cho bản Material trên mobile, không chồng nhau. Đối chiếu độ tương phản chữ thường 4,5:1, biểu tượng chức năng 3:1. Kiểm tra tiêu đề tiếng Việt dài, tăng cỡ chữ, chế độ tối, giảm chuyển động. Ghi rõ điều nào chưa kiểm chứng được trên thiết bị thật.

Trả HTML ngoại tuyến mới, giữ bản cũ trong Library. Đính kèm ảnh chụp thực cả hai kiểu ở năm cảnh trên mobile và desktop, video ngắn cùng chuỗi chuyển trang và chỉnh Aa ở cả hai kiểu, bảng số đo điều hướng và tóm tắt nguồn tham chiếu. Nêu các điểm lệch với ứng dụng gốc, thao tác bị mô phỏng và chi phí thao tác. Nếu chưa quay được, dùng chuỗi khung hình thực có mốc thời gian. Không tự chọn phương án thắng. Không cập nhật sản phẩm trước khi chủ dự án duyệt.
