# KeyV · Chuyển động của một hàng sách

16/12/2026 · Nghiên cứu vòng hai · [Ảnh và số đo của R4 và bản B cũ](KEYV_HOME_RESEARCH.md)

**Phạm vi đã rõ.** Trang Khám phá và tủ sách bên dưới vẫn đảm nhiệm việc tìm và duyệt thư viện. Giữ cấu trúc trang chủ. Vòng này chỉ xét cách trưng bày sách phía trên. Phòng đọc tiếp tục đối chiếu với LaziBook. Không thêm tranh AI, không thay dữ liệu hay giao diện. Các phương án A, B và C trong bài này là cách xếp sách, khác với tên tệp thử nghiệm đời trước.

**Đề xuất để xem xét.** Giữ một hàng gáy sát nhau và một cuốn quay mặt ra. Khi đổi cuốn, để người xem thấy cả quá trình cuốn cũ khép lại, hàng sách dạt sang và bìa mới đón ánh sáng. Trên máy tính, thử hé một lát bìa thật ngay tại gáy khi rê qua. Trên điện thoại, dùng độ sâu và bóng của chính những cuốn đang di chuyển để cho thấy tay đang kéo tới đâu. Chưa chọn công nghệ hay duyệt mẫu.

## 1. Thử trực tiếp trên Khoaverse

Quan sát [Khoaverse](https://khoaverse.fun/) trên Chrome Cloud ở 1363 × 936, nhóm Nguyễn Nhật Ánh. Đóng bảng Mới thêm trước khi quan sát. Đây là một lượt thao tác trên máy tính. Trình duyệt có lúc hết hạn chụp ảnh nên chỉ kết luận ở các trạng thái đã thấy, không suy ra tốc độ, đường cong chuyển động hoặc mã nguồn của họ.

| Thao tác | Kết quả nhìn thấy | Điều nên thử ở KeyV |
| --- | --- | --- |
| Để yên | Một bìa quay ra giữa hàng, các gáy hai bên có ảnh nhỏ, tên, tác giả và năm. Tên phía dưới là Cho tôi xin một vé đi tuổi thơ. | Để tên dưới kệ xác nhận đúng đối tượng của nút đọc. Chừa khoảng an toàn ngay cả lúc bìa đang nghiêng. |
| Rê qua Phòng trọ ba người | Gáy này nhô lên rõ rệt và hiện thẻ xem trước che một phần hàng sách. Tên dưới kệ vẫn như cũ. | Tách cuốn đang xem lướt khỏi cuốn đã chọn. Thử để chính gáy và mép bìa phản hồi. Đừng mở bảng che các cuốn cạnh nó khi chỉ lướt qua. |
| Bấm gáy đó | Sau khi chuyển động kết thúc, nhãn đổi sang Phòng trọ ba người. | Một lần chọn có thể xem bìa và tên mà vẫn ở trang chủ. Hành động đọc có chủ đích. |
| Lăn xuống trên kệ | Nhãn ổn định ở Đi qua hoa cúc. | Cho phép duyệt ngang bằng con lăn. Kiểm tra khả năng cuộn xuống tủ khi con trỏ còn nằm trên kệ. Một lượt thử chưa cho biết mọi con lăn đều đi đúng một cuốn. |

Điểm dễ bỏ qua là **trạng thái thứ ba**. Ngoài cuốn đang trỏ và cuốn đã chọn, KeyV còn có cuốn đang đọc dở. Ví dụ, đang đọc Kiếm Lai, chọn Xứ Tuyết, rồi rê qua Tam Thể. Tam Thể phản hồi ở gáy. Xứ Tuyết giữ bìa, tên và hành động chính. Mốc chữ của Kiếm Lai vẫn nguyên. [useHomeBooks](../../src/components/shelf/useHomeBooks.ts) đã phân biệt lựa chọn và tiến độ gần nhất. Có thể thử một đầu dây đánh dấu rất ngắn trên cuốn đọc dở nếu không gây nhầm với tính năng đánh dấu trang. Bỏ chi tiết này nếu người xem đoán sai nghĩa.

## 2. Các nguồn đáng xem bằng mắt

| Nguồn | Quan sát hoặc mô tả từ tác giả | Cách vận dụng và giới hạn |
| --- | --- | --- |
| [Yuin Chien, thiết kế Stripe Press](https://yuinchien.com/p/stripe-press) · [Trang nhà xuất bản](https://stripe.press/) | Người phụ trách thiết kế 3D mô tả cách đưa đặc tính của ấn phẩm giấy lên web, chú ý đến tay nghề làm gáy và bìa từng cuốn. | Xem ở cả lúc chỉ có gáy và lúc nhìn chính diện. Với KeyV, bìa nhập tùy ý vẫn phải trông tự nhiên trên cùng một khối sách. Không cần vẽ bộ bìa minh họa để mẫu đẹp. |
| [St. Mark’s Bookshop, Clouds Architecture Office](https://cloudsao.com/ST-MARKS-BOOKSHOP) | Cột đỡ lùi vào, các đường ngang của kệ chạy liên tục và những tầng thấp nghiêng để đưa gáy về phía mắt. | Giữ đường chân sách làm mốc. Nhìn thấy chiều sâu bằng một phần mép ở hai bên. Khi nghiêng theo chuột, không xoay cả đường chân kệ đến mức tên và nút cũng trôi. |
| [Apple, Cover Flow trên iPod touch, trang 47](https://cdsassets.apple.com/live/6GJYWVAV/user/ma1196_ipod_touch_3_1_user_guide.pdf#page=47) · [Apple Books](https://support.apple.com/guide/iphone/read-books-iphc1af7c57/27/ios/27) | Cover Flow cho một bìa nhìn thẳng, các bìa bên xoay đi. Books phân biệt sách đang đọc và các bộ sưu tập. | Bìa album vuông khác khổ sách. Chỉ thử xòe hai cuốn sát trung tâm thay vì xòe cả hàng, nhất là khi nhiều tập dùng cùng màu. |
| [Bookshelf, các cách trưng bày](https://andyhazz.github.io/bookshelf-docs/use/shelf-styles/) | Tài liệu mô tả chọn gáy để nhấc sách lên vùng phía trên, chạm lại để mở. Có thể trộn sách quay bìa và sách quay gáy. | Đây là đối chứng sát với giá rời R4. KeyV đã có vùng thông tin và tủ bên dưới. Ưu tiên thử xoay tại chỗ để người xem giữ được vị trí trong hàng. |
| [Coralie Bickford-Smith về Penguin English Library](https://www.penguin.co.uk/discover/articles/coralie-bickford-smith-penguin-english-library) · [Vintage Classics](https://www.penguin.co.uk/about/publishing-houses/vintage/vintage-classics) | Các bộ sách giữ nhận diện rất rõ qua quy luật màu trên gáy dù bìa từng tác phẩm khác nhau. | Bìa mặc định chỉ cần tên và tác giả. Cho cùng bộ chung bố cục, vị trí số tập và họ màu. Dùng màu như gợi ý phụ để người đọc vẫn nhận cuốn bằng chữ khi màu gần nhau. |
| [Portfolio HAOQI, phần ánh viền](https://tympanus.net/codrops/2026/08/15/inside-haoqi-design-letting-dom-and-webgl-share-a-retro-futurist-stage/) | Tác giả từng gặp đốm sáng lớn khi ánh sáng chạy thẳng theo con trỏ. Sau đó họ giới hạn hướng phản xạ quanh rìa vật thể. | Cho vệt phản xạ mảnh chạy trên rãnh gáy và mép nút. Tên tác phẩm nằm ngoài lớp phản xạ. Đây là bài học thiết kế, chưa phải chẩn đoán nguyên nhân quầng mờ trong bản B cũ. |
| [Apple, Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) · [LaziBook](https://book.lazidi.vn/) | Apple tách lớp điều khiển và nội dung. LaziBook mô tả mở sách, xem trang đôi và kéo mép trang. | Đặt kính ở nút đọc, hồ sơ và điều hướng. Giữ chữ độc lập, không để một tấm kính lớn phủ lên cả phần tên sách. Phần lật trang thuộc [phòng đọc](KEYV_R4_LAZIBOOK_FOLLOWUP.md). |

## 3. Ba hình thức cạnh tranh trên cùng một kệ

| Hình thức | Khi đứng yên | Khi đổi cuốn | Điểm yếu cần thử |
| --- | --- | --- | --- |
| A · Hàng thẳng | Gáy thẳng, một bìa chính, các chân cùng đặt lên kệ | Hàng tách ngang theo bề rộng cần cho bìa | Dễ đều và phẳng nếu không đọc được chất liệu ở rãnh gáy |
| B · Có chiều sâu | Vẫn dày gáy như A, hai bên hơi xoay về mắt. Chỉ lộ chút mặt bên | Cuốn chọn nhích ra trước một nhịp rồi mới xoay. Bóng chân và mép bìa đổi theo góc. | Phối cảnh mạnh có thể làm chữ méo, thay đổi kích thước vùng bấm và che cuốn kế |
| C · Xòe bìa | Hai cuốn sát bìa chính cũng để lộ một phần bìa | Phần mặt bìa nhìn thấy dịch dần theo điểm chọn | Dễ mất mật độ trên điện thoại, khó nhận từng tập nếu bìa giống nhau |

**Thứ tự nên thử.** Dùng A làm mốc, đưa độ sâu của B vào đúng thời điểm lấy sách. Dùng C để kiểm tra xem phần bìa hé ở hai bên có giúp nhận ra cuốn tiếp theo hay chỉ làm mất chỗ. Nếu tháo chuyển động và bóng đi mà người xem vẫn nhận ra cuốn đang chọn, bố cục đã làm được phần việc của nó.

### Một thao tác đặc trưng đáng thử

Khi rê từ trái qua phải, cuốn dưới con trỏ nhích lên. Nếu dừng lại, rãnh gáy lộ sáng và mép trước hé ra đủ để nhận màu hoặc một nét của bìa. Vùng bấm giữ chỗ ban đầu để con trỏ không bị tuột khỏi cuốn vừa nhô. Rời đi thì sách hạ xuống. Nếu bấm, chuyển động tiếp tục ngay từ tư thế đó. Khi chuyển sang cuốn cách xa, lướt qua các gáy trung gian một lần, tránh bắt từng cuốn mở rồi đóng.

Trên điện thoại, ưu tiên một chạm chọn gáy. Vuốt nhanh qua nhiều cuốn thì khi giảm tốc mới mở bìa ở đích, tránh bìa thay nhau bật trước ngón tay. Vuốt dọc phải đi thẳng xuống tủ. Khi hủy, trở về cuốn đã chọn. Không bắt giữ ngón để xem và không nghiêng kệ theo vị trí ngón tay. Thử hai chiều vuốt ngược nhau trước khi kệ dừng, nhất là ở sách đầu và cuối. Giữ khả năng chuyển bằng nút, bàn phím và chế độ giảm chuyển động.

## 4. Dành bao nhiêu chỗ cho một lần xoay?

[Bản B gốc từng bị chồng bìa ở giữa hành trình](KEYV_HOME_RESEARCH.md). Thử số học dưới đây tách ảnh hưởng của góc xoay ra khỏi đổ bóng và phối cảnh. Đây là dự đoán về **tổng bề ngang cần dùng**, không phải đo số pixel bị che trên sản phẩm.

Lấy bìa mẫu 160 × 224 px, theo [tỷ lệ hiện có](../../src/styles/physical-shelf.css). [BookObjects](../../src/components/books/BookObjects.tsx) cho độ dày bằng 13,5%, 16,6% hoặc 19,4% chiều cao. Chọn góc 5° khi quay gáy, tương ứng xoay 85° so với chính diện, và 90° khi nhìn thẳng bìa. Với phép chiếu song song, một cuốn dày T chiếm bề ngang bằng 160 × sin(θ) + T × cos(θ). Cùng một khe giữa sách ở mọi mẫu nên bỏ khe khỏi phép cộng.

Cho p đi từ 0 đến 1 qua 1.001 mẫu đều nhau. Góc cuốn cũ bằng 5° + 85° × (1 − p)ᵏ. Góc cuốn mới bằng 5° + 85° × pᵏ. Khi k lớn hơn 1, cuốn cũ trả chỗ nhanh hơn lúc đầu, cuốn mới nhận chỗ nhanh hơn lúc cuối. Hai cuốn vẫn chuyển động đồng thời.

| Hai cuốn bìa mềm, mỗi gáy 37,184 px | Bắt đầu | Giữa | Rộng nhất | Tăng tối đa |
| --- | ---: | ---: | ---: | ---: |
| Xoay đều, k = 1 | 211,0 | 286,2 | 286,2 | 75,2 px |
| Khép trước một nhịp, k = 1,9 | 211,0 | 214,9 | 219,5 | 8,5 px |
| Khép sớm hơn, k = 2 | 211,0 | 208,2 | 217,7 | 6,7 px |

Với chín cặp độ dày có tính thứ tự, k = 1,9 cần thêm tối đa 11,5 px so với đầu mút rộng hơn, và có lúc hẹp hơn đầu mút nhỏ hơn 1,4 px. Với k = 2 các số tương ứng là 9,2 px và 8,3 px. Vì thế k = 1,9 đáng đem thử nếu muốn cả hàng ít co vào rồi nở ra. Đây là hệ số khảo sát, chưa phải thông số chốt.

**Giới hạn.** Cả hai bìa có thể khó nhận ở giữa. Giữ nhãn cũ đến khi đã xác định đích, chuyển tên đúng một lần. Khi làm mẫu phải chiếu các góc của từng cuốn với phối cảnh thật, kiểm tra hai biên và vùng bấm ở từng khung. Không lấy 11,5 px làm khe cố định. Nếu kéo lệch, quay ngược hoặc mất tiêu điểm, phải xử lý từ góc hiện tại. Phép tính không đo độ mượt, cảm giác nặng tay hay tải GPU.

## 5. Vật liệu và chi phí

**Bìa và giấy.** Giữ bìa người dùng cùng [cơ chế bìa dựng sẵn](../../src/components/books/SmartBookCover.tsx). Với bìa chữ, thử nhận diện bằng tên, tác giả và màu theo thể loại. Ảnh nhỏ trên gáy chỉ đáng giữ khi còn nhìn ra nội dung. Thử thay ảnh thu nhỏ của bìa toàn chữ bằng số tập hoặc khoảng trống để gáy bớt rối. Dùng giấy sáng ấm hơn bìa, bóng tối sát chân khi đứng, bóng mềm và tách nhẹ khi nhấc. Khi đổi giờ trong KeyV, hướng sáng trên gáy đổi cùng cảnh. Chuyển động lúc nghỉ chỉ cần ánh sáng và bóng thay đổi rất nhẹ, sách vẫn có điểm tựa.

**Nút và tiêu đề.** Nút kính có viền bắt sáng ngắn và trạng thái nhấn rõ. Để vùng chữ một dòng nhận độ tương phản từ màu chữ và nền bố trí sẵn. Thử với tên dài có dấu, bìa trắng và đen, tất cả thời điểm sáng tối. Ở kích thước nhỏ, cho tên đủ chiều rộng trước khi giảm cỡ chữ, giữ cách xem tên đầy đủ. Đọc được tên, tác giả và nút khi tắt mờ nền là điều kiện để giữ mẫu.

**Công nghệ.** [Nền KeyV](../../src/components/shelf/EditorialDraftingMotif.tsx) đã giới hạn mật độ điểm ảnh, dừng khi khuất và có khoảng cách 39 ms giữa các lượt vẽ thông thường. Chia sẻ tham số ánh sáng nhưng đừng buộc phản hồi kéo tay chờ lượt vẽ nền. So DOM và CSS 3D đang có với một mẫu Three.js giới hạn ở kệ khi có nhu cầu cụ thể về độ cong gáy hoặc che khuất. Giữ chữ, nút và trạng thái truy cập được qua DOM. Một nguồn sáng chính và bóng tiếp xúc đơn giản là mốc nhẹ để so trước khi bật bóng động. Với WebGL, thử dừng khi đứng yên, mất ngữ cảnh, hạ độ phân giải và mở sách khi tắt WebGL.

Đọc thêm [chi phí bóng](https://threejs.org/manual/pages/shadows.html), [số điểm ảnh](https://threejs.org/manual/pages/responsive.html), [vẽ khi cần](https://threejs.org/manual/pages/rendering-on-demand.html), [quyền xử lý cử chỉ](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) và [tính hủy được của sự kiện con lăn](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event). Thử chuột có nấc, bàn di chuột, Ctrl + lăn và thu phóng bằng hai ngón. Không chặn cuộn trang trên toàn màn hình.

## 6. Cách ra quyết định ở vòng sau

Trước khi triển khai, đối chiếu ba trạng thái ở 390 × 844 và 1440 × 900 với cùng sách và cùng nền. Đầu tiên là Kiếm Lai đứng yên, tiếp đến là đang xem lướt Xứ Tuyết, cuối cùng là lúc chuyển giữa hai cuốn. Trên cảm ứng, thay thao tác rê bằng vuốt dở. Thử thêm một bộ nhiều tập bìa chữ và một cuốn có tên dài. Đặt A và B cạnh nhau, dùng C làm đối chứng khi cần. Hỏi người xem cuốn nào đang được chọn, bấm Đọc sẽ mở cuốn nào và có còn muốn lướt sang cuốn bên cạnh không.

Khi được yêu cầu làm mẫu chuyển động, kiểm tra cả cảnh quay chậm và tốc độ thường ở 360, 390, 430, 1440 và 2560 px. Ghi số gáy nhìn trọn, các khung bìa che nhau, lần chạm sai sau vuốt, số lần đổi nhãn, thời gian khung ở phân vị 95, dung lượng ngoại tuyến và hoạt động khi rời kệ. Chạy trên Android thật để kết luận về độ mượt. Lượt nghiên cứu này chưa dựng mẫu hoặc thử máy thật. Không sửa phòng đọc, phần Khám phá, tủ sách hay dữ liệu.
