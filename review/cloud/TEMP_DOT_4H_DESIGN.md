# Nhiệm vụ tạm cho Dot · KeyV 4H · So sánh ba ngôn ngữ thiết kế

> Đã minh họa xong. Lưu làm tài liệu đối chiếu I–III. Định hướng kính trong đề bài cũ đã được rút lại.

Chủ dự án sẽ trực tiếp giao việc. Khi nhận nhiệm vụ, hãy làm **một HTML độc lập có tương tác** để chủ dự án dùng thử trên điện thoại và desktop trước khi chọn hướng. Tên đề xuất là KeyV_4H_So_Sanh_Thiet_Ke.html. Bàn giao tệp mở trực tiếp offline, không cần cài đặt, máy chủ, tài khoản, CDN hay mạng. Đây là mẫu so sánh tách khỏi sản phẩm. Không chỉnh mã chạy thật, thay bản dựng chính, hợp nhất, triển khai hay chuyển Phiên 5. Giữ tệp nhiệm vụ này đến khi chủ dự án quyết định dọn.

## 1. Điểm xuất phát

Làm trên Cloud độc lập, không động đến Windows local. Lấy HEAD mới nhất của gitvcloudd/KeyV nhánh codex/keyv-4h-library, không reset về 11327b7 hay 3ccaa1c. Ghi lại SHA đã dùng. Đọc theo thứ tự START_HERE.md, AGENTS.md, CLOUD_HANDOFF.md, KEYV_PROJECT_MEMORY.md, review/cloud/KEYV_4H_LIBRARY.md, review/cloud/KEYV_4H_FEEDBACK.md, review/cloud/KEYV_HOME_LIGHT.md, review/PHIEN_4_REVIEW.md. Ưu tiên ghi chú mới nhất. Dùng ảnh và số đo sẵn có. Nếu có quyền Library, xem thêm KeyV_Review_Kham_Pha_Nguon_Tep.html và KeyV_4H_Doi_Chieu_Mobile.html. Đừng gán lỗi của main cho 4H khi chưa đối chiếu.

Tái sử dụng hệ bìa, phong cảnh bằng mã, phong cách ánh sáng và dữ liệu mẫu hiện có. Không sinh tranh AI, thay nền bằng ảnh tùy ý hay lấy ảnh chụp toàn màn hình làm giao diện giả. Dùng tiếng Việt tự nhiên, dấu đầy đủ, dữ liệu có nghĩa. Không thêm TTS, thương mại, tài khoản thật hoặc tính năng ngoài lộ trình. Tách trạng thái minh họa trong bộ nhớ, không đọc hoặc ghi kho cá nhân, IndexedDB v2, tiến độ thật hay quyền thiết bị. Nếu cần đóng gói, làm trong bản sao biệt lập. 350 dòng là ngưỡng xem xét cho nguồn, không nén mã để vừa ngưỡng.

## 2. Cách so sánh

Mở vào kệ B. Có bộ chọn nhỏ ghi I Apple Native, II Xuất bản, III Kết hợp và đường đi nhanh tới từng cảnh. Tách điều khiển thử nghiệm khỏi điều hướng KeyV, có cách thu gọn và gọi lại rõ ràng trên cảm ứng. Không che nút hoặc làm thay đổi chiều cao màn trình diễn. Cho phép xem từng giao diện nguyên kích thước, không ép ba cột thu nhỏ. Trên desktop có thể thêm phím tắt khi tiêu điểm ngoài ô nhập.

Đổi I/II/III tại chỗ kể cả khi đang mở bảng cài đặt, hồ sơ hoặc bộ lọc. Giữ cảnh, cuốn, chương, vị trí nội dung, giờ sáng tối, từ khóa, lọc, lựa chọn và popup đang mở. Khi bố cục đổi, giữ đối tượng đang xem trong tầm nhìn. Có lệnh đặt lại mẫu. Giữ cùng dữ liệu, nhiệm vụ, chức năng và kích thước khung nhìn. Cho phép thay đổi phân nhóm, mật độ, vật liệu, bố cục điều khiển và chuyển động. Cả ba hướng phải được chăm chút ngang nhau. Đổi màu đơn thuần chưa đủ.

## 3. Ba cách thể hiện

| Hướng | Nút và điều hướng | Thẻ và hồ sơ | Cài đặt và chuyển động |
|---|---|---|---|
| I · Apple Native truyền thống | Biểu tượng nét đều, nhóm nút chung, lựa chọn phân đoạn, bo vừa, nền mờ nhẹ | Bề mặt trung tính, phân cấp bằng khoảng cách, bóng nhẹ | Bảng gọn gần nút gọi trên desktop, nhóm hàng rõ, chuyển động ngắn và mềm |
| II · Xuất bản tối giản | Nút chữ, biểu tượng độc lập, hành động chính màu mực đặc, trạng thái chọn có dấu hiệu rõ | Nền giấy dịu, tiêu đề serif, chú trọng bìa, trục chữ và đường chia mảnh | Bảng đặc dễ đọc, nhãn và giá trị thẳng hàng, ít trang trí, đủ toàn bộ điều khiển |
| III · Kết hợp | Điều khiển kiểu Apple, kính chọn lọc trên phong cảnh, độ sâu nhẹ khi nhấn | Bìa có độ dày, thẻ sáng kiểu ấn phẩm, chữ ổn định | Popup đọc gần như đặc, công cụ nổi có chọn lọc, chuyển động thể hiện trọng lượng sách |

Dùng cùng một quy tắc cho cùng loại nút trong mỗi hướng. Phân biệt hành động chính, phụ, công cụ, lựa chọn và cảnh báo. Thể hiện trạng thái thường, đang chọn, nhấn, tiêu điểm, vô hiệu hóa khi phù hợp. Dùng dấu hiệu ngoài màu. Tránh kính lồng, quầng sáng chữ, bọc kính từng bìa và biến mọi nút thành viên thuốc. Thử hình nút gọn với vùng chạm khoảng 44 px khi đủ chỗ. Không để vùng chạm đè nhau. Các số đo là gợi ý, chưa duyệt cứng.

## 4. Năm cảnh bắt buộc ở cả ba hướng

### Kệ B và Tủ sách

Phương án A đã chốt cho điện thoại dọc. Khi mở, thấy trọn phần trình diễn gồm công cụ, phong cảnh, kệ, tên, tác giả, nhóm thao tác và điều hướng bên dưới. Cuộn mới tới Tủ sách. Không để tiêu đề, Hiển thị, bộ lọc hoặc bìa nhận chạm nhầm. Ưu tiên co khoảng trang trí, giữ chữ rõ. Khi xoay ngang, màn thấp hay phóng chữ, cho cuộn tới mọi hành động. Tránh giật kệ khi thanh Chrome đổi chiều cao. Desktop có thể thử hé Tủ sách nếu đủ chỗ.

Giữ kệ B tối đa 10 cuốn, xoay vòng, cuốn chọn về tâm, cuốn cạnh nhường chỗ, hover và bánh xe desktop, vuốt mobile. Giữ tên một dòng, không ruy băng, giới thiệu mobile ở hồ sơ. Giữ thanh giờ có nấc và lựa chọn thủ công. Thử Tam Thể 1 lúc 22 giờ và nền ban ngày. Mở được Không gian, Hiển thị, thêm sách, tìm nhanh, hồ sơ cá nhân. Giữ ba điểm đến Kệ sách, Kho sách, Nguồn. Kho sách còn là tên thử.

### Kho sách

Dùng sáu ấn bản mẫu. Cho so thẻ giới thiệu sáng có thông tin hữu ích, dải bìa đứng theo nhóm có hé cuốn kế và lưới khi Xem tất cả. Không nhân bản sách để lấp hàng. Cho vuốt ngang từng hàng mà vẫn cuộn dọc được. Hỗ trợ chuột và bàn phím. Thử hai cột mobile, sáu cột ở 1440 px. Bìa đầu của lưới nên xuất hiện sớm, tham khảo mốc 188 px của 4H. Tên dưới bìa có thể hai dòng.

Tìm trong kho tách khỏi tìm nhanh toàn ứng dụng. Thử tìm tu kho, chọn KVB, xếp tên A–Z, gỡ từng điều kiện, đổi EPUB sang KVB trực tiếp, mở và đóng hồ sơ. Từ cuối lưới vẫn tìm được Lọc và Sắp xếp. Cho biết nhóm đang chọn và số kết quả. Mô phỏng quay lại đúng cuốn sau khi mở rộng dải hoặc trở về từ Nguồn. Khi chọn nhóm mới có thể bắt đầu từ đầu nhóm. Lưu trạng thái xuyên trang thật thuộc Phiên 8.

### Hồ sơ tác phẩm

Thử Tứ Khố Toàn Thư với 94 chương của ấn bản và 0 chương trên máy, thêm một cuốn đọc tiếp được. Desktop thử bìa trái, nội dung phải, mục lục dưới. Mobile thử bìa giữa, tên nhiều dòng, tác giả, dịch giả và mô tả cùng mép trái, hành động dễ tìm trước giới thiệu dài. Chỉnh bìa, gáy và kiểm tra văn bản là công cụ phụ. Lưu hồ sơ không tải chương. Duy trì trạng thái quan trọng sau khi thông báo biến mất. Thử Bộ sách với số tập hiện sớm như Tập 01.

### Phòng đọc và cài đặt, cảnh ưu tiên

Khi đọc có thể ẩn công cụ. Khi người đọc gọi bảng, ưu tiên thao tác thuận tiện. Không giấu tùy chọn thường dùng để bảng trông trống hơn. Đối chiếu danh sách tùy chọn thật trong mã. Giữ cùng phạm vi ở cả ba hướng. Cho chỉnh liên tiếp cỡ chữ, phông, giãn dòng, lề, màu giấy và cách đọc theo khả năng bản gốc. Hiển thị giá trị hiện tại, phản hồi trực tiếp trên đoạn văn tiếng Việt đủ dài, giữ vị trí đoạn đang đọc. Không đóng bảng sau mỗi lần chỉnh. Desktop thử bảng cạnh nút gọi, mobile thử bảng dưới có thể mở rộng, vẫn nhìn được kết quả. Giữ tên chương và số trang phía trên bên phải theo quy tắc hiện hành.

Kịch bản bắt buộc là mở cài đặt, tăng chữ hai nấc, đổi giãn dòng, đổi màu giấy, quan sát, chuyển phong cách ngay khi bảng mở rồi quay lại đọc. Ghi số lần chạm và lần phải mở lại bảng. So độ dễ tìm, độ chính xác khi chạm và diện tích văn bản còn thấy. Ít nút hơn không tự động tốt hơn.

Cho lật tới và lui cùng cặp trang, kéo chậm, vuốt nhanh, nhả giữa chừng để hủy, đảo chiều. Dùng cùng đặc tính giấy và nhịp cho hai hướng. Quan sát độ cong, mép, bóng, trang lộ ra và ngưỡng hoàn tất. Ánh sáng theo nguồn sáng. Nếu có thể, cho dừng ở 25%, 50%, 75% để so. LaziBook là tham chiếu cảm giác. Không lấy video duyệt kho 47,5 giây làm bằng chứng lật trang. Tách rõ phần tái sử dụng, phần mô phỏng và giới hạn. Chưa có chẩn đoán lỗi thật, không sửa bộ máy đọc sản phẩm.

### Nguồn & Tệp và hộp thoại

Ưu tiên Chọn tệp, Chọn thư mục, Vừa thêm, Cần kiểm tra, đi tới Tủ sách theo loại và Chi tiết lưu trữ thu gọn. Mô phỏng bằng dữ liệu mẫu, thông báo rõ giới hạn. Không bật trình chọn hay yêu cầu quyền thật. Kiểm tra văn bản phải gắn đúng cuốn. Không báo Drive đã kết nối, OPDS hoặc liên kết đã tải, không nói bản sao chứa thân chương.

Cho mở, thao tác và đóng các lớp Không gian, Hiển thị, Tìm kiếm, Thêm sách, Lọc, Sắp xếp, Hồ sơ cá nhân, Bộ sách, hồ sơ ấn bản, cài đặt đọc, chi tiết lưu trữ và xác nhận mẫu. Menu nhanh gần nút gọi trên desktop. Hộp thoại chặn giữ Tab và Shift+Tab bên trong, Esc đóng lớp trên, nút Đóng rõ trên điện thoại, trả tiêu điểm về đúng nút gọi. Lỗi nhập giữ cạnh trường. Không để nút trang trí giả hoạt động.

## 5. Kiểm tra và bàn giao

Mở trực tiếp HTML offline trên Chromium Cloud. Đối chiếu đủ ba hướng và năm cảnh ở 430 × 691 và 1440 × 900. Kiểm tra thêm 360 × 635, 360 × 680, 390 × 844, 412 × 820, 740 × 360 và 2560 × 1600. Thay chiều cao trong cùng phiên từ 635 tới 680, 740 rồi về 635 ở rộng 360. Thử sáng, tối, chuyển động thường, giảm chuyển động, phóng chữ và bàn phím.

Đo lại tâm nút sau bố cục, kiểm tra phần tử nhận chạm và chạm tọa độ thật khi nút hiện trong vùng nhìn. Tránh bộ chọn tự cuộn che lỗi. Xác nhận Hiển thị và lọc không chuyển sang Nguồn hoặc Kho sách. Kiểm tra tràn ngang, chữ cắt, vị trí sau đóng popup, thao tác cuối danh sách, thay phong cách giữa tác vụ và lỗi console. Phân biệt mô phỏng với Galaxy A57 thật.

Trả một HTML tự chứa, hướng dẫn đổi kiểu ngắn, ảnh chụp thực tế desktop/mobile cùng cảnh để đối chiếu và ghi chú ngắn về phần mô phỏng, hạn chế, các khung đã kiểm tra. Không tự tuyên bố nghiệm thu, không chọn thay chủ dự án, không ghi đè sản phẩm. Tài liệu này chỉ giao việc minh họa.
