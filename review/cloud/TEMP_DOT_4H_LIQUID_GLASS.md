# Dot · KeyV 4H · Thử vật liệu Liquid Glass bằng WebGL2

## Mục tiêu và giới hạn

Chủ dự án nhận xét bản IV vẫn giống kính mờ. Hãy dựng một bản thử độc lập để anh trực tiếp quyết định chất liệu kính có đáng đưa vào KeyV hay không. Mở tệp lên phải thấy và dùng được ngay các điều khiển trên phong cảnh kệ B. Chi tiết nền đi qua mép kính phải cong theo hình khối, vùng giữa giữ chi tiết, biểu tượng và nhãn vẫn sắc. Không cần bật thấu kính rời mới nhận ra hiệu ứng.

Đây là phần tiếp sau mẫu I–III của Dot và IV dùng SVG/CSS. Không làm lại ba hướng cũ, không thiết kế lại cả ứng dụng. Làm trong Cloud độc lập, lấy HEAD mới nhất của gitvcloudd/KeyV nhánh codex/keyv-4h-library, ghi SHA và bảo toàn cập nhật. Đọc START_HERE.md, AGENTS.md, CLOUD_HANDOFF.md, KEYV_PROJECT_MEMORY.md, review/cloud/KEYV_4H_FEEDBACK.md và KEYV_HOME_LIGHT.md trong cùng thư mục review/cloud. Tệp TEMP_DOT_4H_DESIGN.md chỉ là bối cảnh. Làm trong bản sao tách biệt. Không thay mã, phụ thuộc hoặc bản dựng sản phẩm, quyền, lưu trữ, phòng đọc thật, không merge, deploy hay chuyển phiên. Chỉ dùng dữ liệu mẫu, không tạo AI art.

Nếu có quyền Library, dùng KeyV_4H_Liquid_Glass.html làm đối chứng IV và KeyV_4H_So_Sanh_Thiet_Ke.html làm nguồn bố cục. Nếu không có, lấy kệ B từ repo, ghi rõ mẫu kính mờ tự dựng là đối chứng gần đúng. Không thay kệ bằng ảnh chụp tĩnh.

## 1. Xác minh trước khi chọn cách dựng

- Xem [One More Think](https://liquidglass.onemorethink.dev/), [tài liệu](https://liquidglass.onemorethink.dev/llms.txt), [nút với lưới](https://liquidglass.onemorethink.dev/docs/button.md) và [mã nguồn](https://github.com/bilalgursen/liquid-glass). Xem thêm [gallery](https://liquidglassdesign.com/ui) để đối chiếu điều hướng, công tắc và bảng cài đặt. Phân biệt hình tham khảo với cơ chế đã kiểm chứng.
- Thử nút trong và thanh chọn của thư viện trên lưới mảnh rồi trên nền KeyV. Kiểm tra cách lấy dữ liệu nền, hỗ trợ canvas, DOM, chuyển động, file:// và trình duyệt cảm ứng. Ghi phiên bản hoặc SHA, giấy phép, giữ thông báo bản quyền nếu đóng gói lại. Không phụ thuộc CDN lúc chạy.
- Xác định nguồn nền mà shader thực sự đọc được. WebGL2 không mặc nhiên nhìn thấy DOM phía sau. Đối chiếu đường núi, gáy và chữ khi kéo nền. Nếu thư viện không lấy đúng cảnh, thử chia sẻ kết quả dựng cảnh qua texture hoặc dựng lớp nền tương ứng trong bản thử riêng. Đồng bộ kích thước, tỷ lệ điểm ảnh, cuộn, giờ và vị trí kệ. Chỉ rõ lớp nào khúc xạ được, lớp nào chưa. Tránh chụp lại cả DOM mỗi khung. Nếu không thể dùng thư viện, có thể viết shader riêng và báo rõ khác biệt.
- Trước khi nhân rộng, chứng minh một nút có mép cong trên nền di động. Nếu thất bại, sửa đường lấy mẫu hoặc tọa độ trước khi tăng bóng và độ sáng. Tiếp tục các phần độc lập và báo giới hạn trung thực.

## 2. Một cảnh, ba chế độ kiểm chứng

Mặc định mở **Kính lỏng WebGL2** trên kệ B. Cho chuyển ngay giữa **Nền gốc**, **Kính mờ IV** và **Kính lỏng WebGL2** ở cùng tọa độ. Chế độ nền gốc bỏ vật liệu nhưng giữ nhãn và tương tác. Giữ nguyên cuốn sách, giờ, vị trí, giá trị, bảng đang mở khi đổi. Bộ thử thu gọn được, không chen vào bố cục hoặc chặn chạm. Hiện chính xác chế độ kết xuất đang chạy trong bảng thử.

- Nền thật có sáng, tối, phong cảnh chuyển động, kệ xoay và vuốt. Giữ màn đầu điện thoại phương án A, thanh điều hướng dưới nhóm thao tác, Tủ sách ở phần cuộn tiếp. Không dịch kệ chỉ để tạo nền đẹp cho kính.
- Thêm tùy chọn bật lưới mảnh có đường thẳng và vài chi tiết màu chạy sau chính điều khiển. Cho kéo lưới, dừng và đặt lại. Khi nền thật ít chi tiết, cho kéo mẫu nút qua bìa để kiểm chứng thêm. Không dùng lưới làm nền mặc định.
- Tách lớp nền bị uốn khỏi chữ và biểu tượng. Ưu tiên tâm trong, độ cong tăng gần mép và góc bo, phản xạ theo hướng sáng, bóng tiếp xúc vừa đủ. Thử sắc sai rất nhẹ sát mép, tắt nếu làm viền chữ nhòe. Tránh viền trắng dày, nền sữa, quầng neon hoặc kính phóng đại toàn mặt.
- Bảng tinh chỉnh phụ gồm độ khúc xạ, độ rộng mép, độ mờ, phản sáng, sắc sai và đặt lại. Thử tắt riêng khúc xạ khi giữ nguyên độ mờ, màu và bóng để thấy phần đóng góp của shader. Chọn sẵn cấu hình đẹp, anh không cần tự căn từ đầu.

## 3. Năm tương tác phải thử được

| Thành phần | Tác vụ và điều cần quan sát |
|---|---|
| Nút | Thử Đọc thử hoặc Đọc tiếp và Hồ sơ trên nền sáng, tối. Nhấn xuống có độ nén và phản sáng nhẹ, thả hoặc hủy trở về tự nhiên. Mở nội dung mẫu phù hợp. |
| Thanh điều hướng | Chuyển Kệ sách, Kho sách, Nguồn giữa các cảnh mẫu gọn. Miếng kính chọn trượt theo vị trí, thay đổi độ dài theo nhãn. Thử đổi liên tục giữa chừng. Không cướp chạm Hiển thị hoặc bộ lọc. |
| Thanh trượt | Kéo giờ trong Không gian để đổi ánh sáng thật. Núm kính làm cong vạch phía dưới, giá trị đọc rõ và bám ngón tay. |
| Công tắc | Bật tắt chuyển động nền. Núm dịch chuyển, phản sáng và trở lại đúng trạng thái khi hủy. Thử bằng chạm và bàn phím. |
| Popup cài đặt đọc | Mở Aa trên trang văn mẫu. Đổi cỡ chữ hai nấc, giãn dòng, màu giấy, quan sát và chỉnh tiếp khi bảng vẫn mở. Ưu tiên tiện dụng. Thử kính ở viền, núm và nhóm chọn, có thể tăng độ đặc phần chứa nhãn. Desktop cạnh nút gọi, mobile bảng dưới mở rộng được. |

Hỗ trợ thao tác cảm ứng không cần hover. Đảm bảo nút đóng, tiêu điểm, Esc, hủy kéo, thay đổi hướng giữa chừng, giảm chuyển động. Không bóp méo chữ và không cho hiệu ứng trang trí bắt sự kiện. Giữ việc sửa lật trang hai chiều trong hồ sơ tồn đọng riêng.

## 4. Kiểm chứng và tối ưu

1. Ở 430 × 691 và 1440 × 900, đối chiếu cùng cảnh, cùng giờ, cùng vị trí trước và sau khi tắt khúc xạ. Xem lưới có cong cục bộ, tâm có rõ, nhãn có đứng yên và nền có bám đúng mép khi chuyển động. Kiểm tra lại trên phong cảnh thật. Nếu chỉ thấy khác biệt khi bật lưới, ghi rõ chưa đạt mục tiêu thị giác.
2. Thử thêm 360 × 635, 360 × 680, 390 × 844, 412 × 820, ngang 740 × 360 và 2560 × 1600. Đổi chiều cao trên cùng trang, cuộn, đổi giờ, vuốt kệ, kéo thanh, mở popup. Chạm tọa độ thực và kiểm tra đích. Kiểm tra lỗi console, tài nguyên thiếu, khởi động offline và khi tắt WebGL2.
3. Ưu tiên dùng chung bộ dựng kính, hạn chế số context, tái sử dụng texture, giới hạn độ phân giải khi cần. Khi cả nền và điều khiển đứng yên thì ngừng dựng lại. Khi nền động, cập nhật đúng vùng liên quan. Thử mất context, nền tảng không hỗ trợ và giảm chuyển động. Có CSS dự phòng dùng được, ghi rõ khi đang dự phòng.
4. So cùng trình duyệt và kích thước với kính tắt, kính mờ, WebGL2. Đo lúc nền tĩnh, nền động kèm vuốt kệ và kéo núm liên tục. Ghi thời lượng, số khung, trung vị và p95 khoảng cách khung, DPR, trình duyệt và GPU hoặc phần mềm kết xuất nếu xác định được. Tách chi phí nền khỏi kính. Không kết luận về độ mượt, nhiệt hay pin Galaxy A57 từ giả lập Cloud.

## 5. Bàn giao cho chủ dự án

- Một tệp KeyV_4H_Liquid_Glass_WebGL2.html tự chứa, mở trực tiếp offline. Kiểm tra chính tệp bàn giao khi ngắt mạng. Không ghi đè các mẫu cũ.
- Hai cặp ảnh thật desktop và điện thoại cùng cảnh so IV với WebGL2. Kèm đoạn quay ngắn cho thấy đường nền chạy qua kính, chuyển tab, kéo giờ và chỉnh Aa. Không dùng ảnh dựng thay bằng chứng. Nếu không quay được, cung cấp chuỗi khung thực và nêu giới hạn.
- Hướng dẫn thử ngắn, cấu hình mặc định, nguồn và giấy phép, cách lấy nền, kết quả đo và phần chưa đạt. Đề xuất thành phần nào đáng dùng kính, chỗ nào giảm hiệu ứng. Chờ chủ dự án đánh giá trước mọi tích hợp. Không tự tuyên bố duyệt 4H.
