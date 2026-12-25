# KeyV · Nghiên cứu UI sau phản hồi độc giả · 25/12/2026

Trạng thái: nghiên cứu và tiêu chí thử nghiệm; chưa thay CSS/Engine và chưa phát hành HTML. Giữ nguyên nhánh tích hợp P5 trong lúc thử UI trên nhánh riêng. Không làm lại cảnh nền, không đưa audio/TTS vào KeyV. Không coi số ca test là nghiệm thu thẩm mỹ.

## Nguồn và phát hiện

- [LiquidGlassTabBars](https://github.com/mikonyaa/LiquidGlassTabBars) cung cấp System, Floating, Morphing. Mã SwiftUI dùng một vùng chọn có cùng định danh hình học, spring, container cho các nút liên quan, token chủ đề và fallback khi giảm trong suốt/chuyển động. Native glass dựa vào API hệ thống, không thể nhúng nguyên SwiftUI vào HTML. Tham khảo hành vi và kiến trúc, phát triển ngôn ngữ riêng của KeyV bằng web.
- [Apple WWDC25 Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) giải thích vật liệu thích nghi, mép khúc xạ, thay đổi hình dạng và lớp điều khiển nổi trên nội dung. Ưu tiên điều khiển có chức năng; giữ bìa, ruột sách, cảnh nền là các vật liệu khác nhau.
- Quan sát trực tiếp [Khoaverse](https://khoaverse.fun/) ngày 25/12: khối sách trung tâm nghiêng, nhìn được mặt trước và độ dày, gáy lân cận có cùng trục sàn; hình bìa và vật liệu mép tương quan rõ. Không suy đoán mã dựng hoặc sao chép thiết kế. LaziBook đối chiếu với ảnh/video chủ dự án đã cung cấp, gồm viền và gáy cứng/mềm trong phòng đọc.
- src/styles/sequoia.css đặt .pure-liquid-glass ở thư viện về nền tray, radius 9px, tắt backdrop-filter và pseudo-element kính. Mobile dock là thanh cố định sát đáy, nền canvas; active chỉ đổi màu/chữ/icon. Desktop nav có mỗi nút active tự đổi nền riêng. src/styles/sequoia-reader.css cũng tắt filter trên phần lớn popup đọc. src/styles/reader-glass.css và ReaderGlass.tsx đã có nền thích nghi và khúc xạ SVG; phải kiểm cascade thực tế, không chồng tiếp các lớp CSS để che nhau.
- NavigationShell.tsx chỉ cập nhật --bar-fill từ scroll offset/108. Ở đầu trang chủ, nền header dùng vệt gradient 42% trộn theme với trong suốt rồi tan dần; không phân biệt độ tương phản vùng cảnh ở sau logo/nút. Có thể bị chìm trên vùng sáng/tối hỗn hợp. Cần xác nhận trực quan trên bản render, không kết luận nguyên nhân phản hồi của từng độc giả khi chưa hỏi họ.

## Bìa, gáy và mặt cắt: ưu tiên sửa từ hình học

- src/components/books/SmartBookCover.tsx trả ảnh import; src/styles/books-and-grid.css (300:420), physical-shelf.css (1:1.4), shelf-trial.css (width=height/1.4), book-sequence.css và sequoia-reader.css (5:7), cuboid-and-bridge.css (object-fit:cover) đang áp khung cố định/cắt ảnh.
- src/components/shelf/shelfProjection.ts tính tám đỉnh theo hoành độ cố định ±0.5/1.4. Nếu chỉ đổi CSS width theo ảnh hoặc object-fit:contain, vị trí chiếu, neo giữa, khoảng hở, hit target và quỹ đạo mở sách sẽ lệch hoặc có dải trống. 
- Đo tỉ lệ ảnh nguồn một lần khi nhập/đổi bìa, lưu metadata tương thích ngược và có fallback cho ảnh chưa giải mã hoặc lỗi. Không thay đổi tệp nguồn. Cùng một tỉ lệ dùng trong lưới, kệ, hình chiếu, khối bay khi mở sách và trang bìa. Ảnh dọc, vuông, ngang cần hiện đủ, không méo, không cắt tên/tác giả. Giới hạn kích thước vật lý theo vùng hiển thị, không giới hạn bằng cắt nội dung. Trong phòng đọc khổ trang do chế độ đọc quyết định; bìa giữ tỉ lệ riêng nằm gọn trong khổ, không đổi khổ/mốc đọc vì bìa.
- Phân biệt gáy/ruột/viền: bìa cứng dày, mép nhô vừa đủ ôm ruột, rãnh bản lề; bìa mềm mỏng, sát mép ruột, ít bóng. Mặt cắt có phân lớp giấy tinh tế, sắc độ thay đổi theo hướng sáng và góc sách; tránh vệt đen/gáy giả hoặc khe hở ở các góc. Lấy màu mép/viền từ ảnh cục bộ nếu có thể, có fallback màu palette; không biến ảnh bìa thật thành nền gáy kéo giãn. Độ dày nên theo dữ liệu có căn cứ hoặc ước lượng ổn định, không dùng độ rộng ảnh để giả số trang.
- Ca thử: ảnh 2:3, 3:4, 5:7, 1:1, 4:5, 16:9, ảnh rất dài, thiếu/lỗi ảnh, bìa cứng/mềm, sách ở trung tâm và rìa, lật/hover/drag/open/close và đổi kích thước. Dùng ảnh có dấu ở bốn cạnh để kiểm đầy đủ vùng ảnh, cộng bìa sách thật từ Drive riêng được phép; chỉ đưa fixture tự tạo không chứa sách riêng vào Git.

## Hướng thử nghiệm UI

A (chỉ đối chiếu lịch sử, đã loại khỏi hướng phát triển): Sequoia được tinh chỉnh đồng bộ về bo góc, đường viền, chiều sâu, trạng thái và chuyển động; giữ thanh điều hướng ổn định, làm rõ cấu trúc trang.

B: Floating Glass có vùng chọn trượt, logo và cụm tiện ích rõ và tách cảnh theo từng vị trí. Một capsule nhóm các nút liên quan; lớp glass thích nghi nền; desktop giữ bố cục rộng, mobile nổi phía dưới với safe-area và vùng chạm đầy đủ. Phương án ưu tiên thử.

C: Morphing chọn lọc, nhóm công cụ mở rộng/thu gọn và thể hiện trạng thái. Cân nhắc dùng cho công cụ phòng đọc/tùy chọn nhỏ; menu chính luôn nhận biết được ba nhãn và không bị xô lệch vùng chạm.

Cả ba giữ ba mục Trang chủ/Kho sách/Nguồn & tệp, hướng bố cục 4H, ảnh bìa thật, chữ và điều khiển rõ, nền cảnh hiện tại. Không thay trải nghiệm Engine EPUB/P5.

### Header trang chủ

Thử header hai trạng thái: khi ở đầu trang, để cảnh hiện diện ở khoảng trống giữa các nhóm chức năng; logo và nhóm nút có bề mặt vừa đủ tách nền, viền sáng tối và bóng nhẹ, không phủ một dải trắng toàn chiều rộng. Dùng metadata/palette ánh sáng của cảnh và lớp nền bảo vệ độ tương phản theo vùng; không đọc lại pixel WebGL mỗi frame. Khi cuộn qua hero, chuyển liền mạch sang toolbar có nền đậm/ổn định hơn. Chỉ thay tính chất vật liệu, giữ vị trí/kích thước và vùng chạm ổn định. Mobile không để header hoặc dock ăn vào sách và nút chức năng khi thanh trình duyệt ẩn/hiện. Desktop giữ quy tắc điều hướng đã chốt từ 4H.
 
### Hệ thống thành phần và nghiệm thu

Chốt một thang bo góc theo loại điều khiển: capsule cho cụm điều hướng, nút biểu tượng tròn, panel có bo góc tương thích hình học, trường nhập và nút thao tác có hình dạng theo chức năng. Không dùng một kiểu nút cho mọi thứ. Dùng token chung cho màu chữ, viền, bóng, độ trong, focus, active và motion; giữ lớp kính riêng trên nội dung. Hiệu ứng khúc xạ chỉ dùng tại vùng nhỏ khi có hỗ trợ và hiệu năng ổn định; fallback nền mờ/đục chủ đích. Chuyển động có giảm chuyển động, giảm trong suốt, tương thích input bàn phím/cảm ứng. Tránh filter lồng nhau trên background chuyển động; đo hiệu năng thay vì tăng blur.

So sánh A/B/C trên desktop 1440×900, 2560×1600 và mobile 360/390/430 px, Galaxy A57 thật nếu có. Kiểm đủ năm trạng thái ánh sáng, nền động bật/tắt, chữ tương phản cả cảnh sáng/tối, header khi cuộn, thanh địa chỉ di động thay đổi, chuyển tab, hover/drag sách, mở từ trang chủ/kho, popup phòng đọc, bìa nhiều tỉ lệ. Nghiệm thu bằng ảnh/video cùng kích cỡ, tốc độ khung hình/thời gian xử lý thao tác, và phản hồi độc giả về khả năng tìm nút, cảm nhận vật liệu và khả năng đọc. Không khẳng định đạt trước các thử nghiệm này. Theo [quyết định cập nhật](KEYV_P5_NEXT.md), tách thiết kế lại UI sang nhánh riêng sau P5.
