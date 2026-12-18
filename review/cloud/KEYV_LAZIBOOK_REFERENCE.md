# KeyV · Tư liệu LaziBook desktop · 18/12/2026

## 18/12/2026 · Cuộn dọc

[Video 23-03-49](https://github.com/gitvcloudd/KeyV/blob/9b7480b23d29a49d8eb47d00c95373fd938c7817/review/reference/lazibook/23-03-49.mp4) dài gần 35 giây, 1600 × 1000, 60 fps, giữ toàn khung, không âm thanh. Từ 7 đến 21 giây xem điều hướng phần đầu sách, 28 đến 33 giây xem ranh giới chương. Ngưỡng cuộn mạnh là đề xuất riêng của KeyV. Các quy cách cắt hình dưới đây chỉ áp dụng với loạt trước.

Tư liệu do chủ dự án quay, dùng riêng cho nghiên cứu KeyV. Không đưa vào dist, không dùng làm asset hay tái tạo giao diện LaziBook nguyên xi. Trục thiết kế duy nhất vẫn là Sequoia 15. Không sửa main, không nghiệm thu 4H, không sang Phiên 5. Mốc bản thử v2 gây phản hồi là 4084a4d; tiếp tục từ đầu nhánh Sequoia mới nhất.

## Nguồn và cách tra cứu

Bản gốc 2560×1600, 60 fps còn trong Library. Video rút gọn giữ 60 fps, 960×568, bỏ taskbar, không âm thanh. Không dùng proxy để đo chính xác màu, kích thước chữ hoặc hiệu năng của KeyV. Mốc thời gian dưới đây tính theo **bản gốc**, xấp xỉ theo khung đã quan sát.

| Video gốc | Thời lượng | Clip rút gọn và độ lệch | Nội dung |
|---|---:|---|---|
| [16-07-18.mkv](https://chatgpt.com/library?file_id=libfile_923753cdbe408191b0164322fd78d584&account_id=27d6ae93-d9c3-4b21-8053-5bff7809e10b) | 117,674 s | 16-07-18.mp4; toàn bộ 0–117,67 s | Tổng quan desktop, chuyển trang và bảng nổi |
| [21-35-55.mkv](https://chatgpt.com/library?file_id=libfile_ca025730dff481919dbbddf4c3e87b20&account_id=27d6ae93-d9c3-4b21-8053-5bff7809e10b) | 64,490 s | 21-35-55.mp4; gốc 37–63 s | Kiểu bìa, mở/đóng, cài đặt Trang |
| [21-37-17.mkv](https://chatgpt.com/library?file_id=libfile_25d542a724688191a06ad362c147a92b&account_id=27d6ae93-d9c3-4b21-8053-5bff7809e10b) | 40,639 s | 21-37-17.mp4; gốc 2–40 s | Chế độ đọc, mô phỏng sách và trang |
| [21-38-41.mkv](https://chatgpt.com/library?file_id=libfile_3f1e7a5b9cc881918d154b71729e5989&account_id=27d6ae93-d9c3-4b21-8053-5bff7809e10b) | 41,045 s | 21-38-41.mp4; gốc 0–40 s | Màu giấy, kiểu chữ và lật trang |

Bốn clip nằm trên nhánh tư liệu riêng [codex/keyv-lazibook-reference](https://github.com/gitvcloudd/KeyV/tree/be0fd6a93feeba42dd5d57def9b67323c23236ad/review/reference/lazibook). Không merge nhánh tư liệu.

## Mốc xem nhanh

- 16-07-18: 0–42 s tổng quan thư viện; 42–53 s bìa và lật trang; khoảng 55 s bảng điều hướng nội dung neo thấp giữa màn hình, khoảng 45% chiều rộng; 64 s và 88–94 s Aa rộng khoảng 53%, hai cột; khoảng 73 s tab Trang có nhóm cách đọc, chuyển động, mô phỏng quyển sách, tiêu đề/số trang; 108–112 s công cụ.
- 21-35-55: 0–29 s các màn thư viện, gồm tính năng ngoài phạm vi; 29–37 s vào Liêu Trai Chí Dị và đọc; 37–39 s xem mục lục/giới thiệu; 40–42 s bìa trước; 43–48 s Aa (Trang, kiểu sách Bìa cứng/Bìa mềm, mô phỏng quyển sách); khoảng 49–53 s đóng bảng và thay kiểu; 54–58 s giới thiệu, nội dung và thiết lập; 59–63 s lật về giới thiệu rồi bìa. Bìa đóng trong spread rộng vẫn neo nửa phải, không cần chuyển giữa toàn màn hình.
- 21-37-17: 2–16 s spread và điều khiển đọc, 17–26 s Aa tab Trang, thay tùy chọn; 27–32 s chuyển chế độ đọc/cuộn; 33–36 s lại hai trang, 37–39 s lật/đọc. 
- 21-38-41: khoảng 3–21 s bảng Giao diện (giấy và phông/định dạng), 21–25 s Trang và mô phỏng quyển sách, 26 s spread màu giấy, 27–36 s điều chỉnh thêm, 37–39 s lật trang. 

## Hướng cải thiện KeyV v3 (chưa thực thi)

1. Ưu tiên hiệu năng trang chủ: đo frame time khi lia chuột, di chuyển nền và hover; giới hạn cập nhật pointer mỗi frame, tránh tái vẽ toàn bộ cảnh và đọc/ghi layout luân phiên, ưu tiên transform/opacity cho nền hoặc sách khi phù hợp. Giữ hệ cảnh/bìa hiện có; không tắt mọi chuyển động để giả đạt. Đo trên desktop 1440×900, 2560×1600 và mobile; mô phỏng Cloud không thay kiểm chứng máy anh.
2. Header: logo KeyV đứng độc lập, không ô trắng; dùng độ tương phản hoặc viền nhẹ nếu cần. Nhóm thao tác phải có khoảng cách cân bằng và màu theo nền sáng/tối, không tăng nền trắng toàn thanh khi cuộn quá mức. Nav Trang chủ / Kho sách / Nguồn & Tệp giữ đúng vị trí và tâm icon/chữ; mobile luôn dưới, không che nội dung. Giữ kệ B.
3. Hệ điều khiển chung Sequoia: nút, segmentation, hàng cài đặt, switch, thanh trượt, tìm kiếm, bảng nổi, màu và focus nhất quán giữa trang chủ và phòng đọc. Không chỉ đổi màu popup cũ. Không đơn giản hóa chức năng trong Aa vì chỉ xuất hiện khi người đọc gọi.
4. Desktop Aa và mục lục: bảng nổi đặt thấp, giữa vùng đọc, thay cho sidebar chật và modal cao rỗng. Aa đủ rộng để bố trí hai nhóm chức năng, trang giấy vẫn quan sát được. Tab Trang tách cách đọc/lật/bố cục khỏi mô phỏng sách, kiểu bìa, tiêu đề/số trang. Mục lục/tìm/dấu trang dùng chung hệ thành phần; độ cao theo nội dung có giới hạn, danh sách dài cuộn trong bảng. Mobile bảng dưới thích ứng viewport, không tranh cử chỉ lật. Không thêm các tab nghe hoặc tính năng LaziBook ngoài phạm vi KeyV.
5. Mô phỏng sách: giảm vừa phải độ rộng và đậm bóng rãnh giữa; giảm bóng mép ngoài nhưng giữ chiều sâu. Hai trạng thái bìa có hình học riêng: cứng giữ tấm bìa vững, xoay quanh gáy; mềm uốn có độ cong khi chuyển nhưng vẫn đục như giấy/bìa, độ dày phù hợp. Các lá trong ruột dùng hiệu ứng lật riêng không phụ thuộc loại bìa. Không lấy opacity để giả tờ giấy lật; không thấy chữ xuyên giấy. Bìa trước → giới thiệu → thân sách và chiều ngược lại cùng trục, không giật ở mốc chuyển. Đối chiếu cùng cặp trang ở hai hướng, kéo chậm, nhả/hủy, lật liên tiếp, phím/mouse/touch và reduced motion. Đây là nguyên tắc thiết kế KeyV, không phải khẳng định thuật toán dựng của LaziBook.
6. Không thay các quyết định tiến độ đọc, mốc, dữ liệu, quyền, local-first hoặc thử đọc. Giữ các chế độ đọc sẵn có. Video không chứng minh timing chính xác, nguyên nhân giật hay hiệu năng mục tiêu; đo trên bản KeyV. 
7. Những màn thư viện/thống kê/âm thanh xuất hiện tình cờ chỉ là ngữ cảnh, không dùng làm lý do thêm chức năng. Tư liệu mobile cũ tiếp tục có giá trị; xem KEYV_4H_FEEDBACK.md và KEYV_SEQUOIA_DEMO.md nếu cần.

**Kết luận:** đủ bằng chứng để tiến hành vòng v3; không yêu cầu anh quay thêm ngay. Cần kiểm định thực tế bằng bản sửa, nhất là cảm giác mở bìa, lật hai chiều, FPS và Aa trên Galaxy A57. Chưa chốt nghiệm thu bất kỳ mục nào.
