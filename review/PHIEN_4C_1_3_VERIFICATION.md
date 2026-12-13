# KeyV · Phiên 4C · Chữ, giấy và trình bày nội dung

13/12/2026. Tiếp tục trên `dot/keyv-phien-4b-20261213` từ `e900677` của 4B. Phạm vi [kế hoạch 1.3](PHIEN_4_DOT.md#4c--chữ-và-giấy). Không sửa trang chủ, không đưa tính năng điều hướng 4D, lật giấy 4E hay PWA 4F vào phiên này.

## Trải nghiệm và dữ liệu

- Nút **Aa** mở hai nhóm **Giao diện** và **Trang**. Giao diện có 15 nền giấy có thể chọn, độc lập cảnh nền, giữ nguyên màu/mực cũ đã lưu; **Trắng dịu #FAFBFD** chỉ mặc định cho người mới. Có hai lưới 3 × 5 phông, cỡ chữ, đậm, giãn dòng, lề riêng với khổ giấy, căn trái/đều. Literata và Plus Jakarta Sans có trong HTML; lựa chọn phông máy chỉ được thử sau khi người đọc chọn, không tải font qua CDN. Dùng cỡ 19 px, Literata 400, giãn dòng 1,75 cho mặc định chưa có thiết lập.
- Trang quản lý cuộn/phân trang, số cột, kiểu bìa, khung sách/trang phẳng, tiêu đề chạy và số trang đặt ở đầu, chân hoặc tắt. Cuộn dọc vẫn mặc định. Trang phẳng không tắt hiệu ứng bìa; vắng vùng trang phù hợp không ép hiển thị lựa chọn. Khi tắt tiêu đề chạy, tiêu đề nội dung thật vẫn còn. Không thay phiên bản IndexedDB, không ghi tiến độ chỉ vì thay kiểu trình bày, không xóa tỷ lệ khổ 4B hay lựa chọn cũ.
- Tiêu đề mở quyển, chương và phụ đề dùng trường thực có sẵn; không bịa nội dung thay chỗ thiếu. Thơ giữ khổ và dòng, cho dòng dài xuống hợp lý. Chú thích bật tại chỗ, đóng trả tiêu điểm và không lật trang. Bảng và mã có đường cuộn; ảnh hợp lệ là raster cục bộ, không tải URL từ xa; thiếu ảnh chỉ hiện chú thích thật nếu có.
- **Các điểm được sửa sau kiểm tra chéo:** h2 có cụm dấu ở đầu trang 320 × 568 bị cắt khi chữ 27 px, nay không cắt pixel ở ca đối chiếu; các nút lấn vùng an toàn 704/844 × 390 nay nằm trong khung. Mốc ở ô cuối bảng rộng/cao từng bị khuất dù mở đúng trang; nay khôi phục vùng cuộn con theo đúng ký tự khi vào hoặc dàn lại, không giành thao tác cuộn của người đọc. Riêng chế độ cuộn 390 × 704, chữ 32 px / 1,4 / 400 với NFC và NFD ở DPR 1/2, mặt nạ giữ đủ nét ở cả hai mép và không để dư mực dòng khuất trong ca thử. Ở mức đậm 700 cực hạn vẫn có thể ló vài chấm 1 px từ dòng khuất; không mất mực của dòng đang đọc trong ảnh đối chiếu.
- Tương thích nội dung được kiểm với chương Tam Thể nhúng và dữ liệu KVB tổng hợp, không tuyên bố tương thích rộng nhiều tác phẩm hoặc EPUB nhập mới. Các EPUB mới chỉ tạo hồ sơ sách ở bộ nhập hiện tại, chưa có thân chương thì không giả đọc. Điều hướng bên ngoài vẫn đánh số theo chapterIndex; đổi nhãn mục quyển/phần của điều hướng là việc theo dõi sau, không xóa tiêu đề thật ở 4C.

## Đối chiếu thị giác

Chromium của Dot, cùng đoạn văn thử tổng hợp và cùng viewport, DPR, font đã tải, không dùng ảnh CI. Literata 400, tắt tiêu đề chạy và số trang in trên giấy khi so.

| Khung mô phỏng | Phân trang 4B và 4C, 19 px / 1,75 | Riêng thử 4C, 18 px / 1,55 |
|---|---:|---:|
| 390 × 844 | 20 dòng trọn | 24 dòng trọn |
| 390 × 704 | 16 dòng trọn | 19 dòng trọn |

Lề ngoài phân trang ≈ 17,16 px mỗi bên, lề chữ bên trong 16 px; vùng chữ mặc định ≈ 323,69 × 682,41/542,41 px. Cuộn mặc định ở hai khung trên có lề ngoài 8 px, chữ bắt đầu cách mép ≈ 25,94 px, tương ứng 20/15 dòng trọn. Đây là phép đo đúng đoạn thử, không cố định CSS theo LaziBook. So ở 1440 × 900, 2560 × 1600, dọc/ngang, khung ngắn và vùng an toàn; zoom 125/150/200% là mô phỏng CSS/DPR, không phải zoom vật lý hay Safari/Android thật. Kết quả 18/1,55 không được áp làm mặc định. HTML tham chiếu cũ (3) khai báo Literata 19/1,75 nhưng vẽ Liberation Serif khi offline CDN; không dùng làm nguồn số dòng đối chứng.

15 giấy: đo mực thân bài với 22 điểm trên vùng lề paper của từng ảnh, thấp nhất 8,29:1 ở Giấy cũ, không suy rộng ra toàn bộ giao diện. Chromium CDP thấy Literata/Plus Jakarta Sans vẽ thật Regular, SemiBold, Bold; việc mở danh sách không dò phông máy. Ca phông không có, đến muộn và giới hạn ASCII vẫn giữ ký tự. Mẫu NFC dùng Literata 91 glyph; NFD giống mốc 4B, 83 Literata và 8 Liberation Serif. Một vài nét tổ hợp mảnh hơn, không phát hiện dấu bị mất trong các ảnh thử; không chuẩn hóa làm thay đổi offset nguồn.

## QA và hiệu năng

Cài sạch bằng npm ci, build và kiểm mở Chromium đạt. Nền tảng: Dot Cloud Linux, Node 24.24.0, Playwright 1.66.0, Chromium 151.0.7922.34. Bản a081901a qua **129 ca**: 33 unit, 48 mở HTML ngoại tuyến và 48 qua localhost HTTP, không skip, retry hoặc flaky. Hai bộ chạy trên đúng mã ứng dụng, riêng một worker; chỉ tăng ngân sách cho *toàn bộ* bộ browser để chạy đủ 48 ca, không đổi timeout từng ca của ứng dụng hay bỏ xác nhận. Không cộng các lượt chẩn đoán và đối chiếu độc lập vào tổng.

Reviewer chữ/giấy: 24/24 tiêu chí độc lập trên mã ghép trước vá mép cuộn, kiểm lại ảnh và mặt cắt trên a081901a, giữ mốc UTF-16 và không ghi thêm trong các lượt đổi trình bày. Reviewer nội dung: đối chiếu 140 đoạn Tam Thể, 29.255 đơn vị UTF-16 và 22.884 cụm không trắng trên 52 trang đơn ở 390 × 844 và 41 mặt giấy ở 1440 × 900; không thiếu hay trùng. Mốc NFD của ô cuối bảng vẫn nhìn được ở 27/27 trạng thái. Thử chú thích trả focus, đổi kiểu, ba ca font muộn, qua biên chương và bảo vệ tiến độ khi nội dung đổi cùng revision. Riêng a081901a xác nhận ảnh so mặt nạ và đủ 1.411 cụm chữ đo được trong một thử nghiệm cuộn; trạng thái khác mô tả theo đúng phép đo trước/sau. Không coi chương nhúng là kết quả nhập EPUB.

**Mở hồ sơ và tới chương 2.400.** So `e900677` (4B ổn định) → 4C, HTML ngoại tuyến, cùng Chromium/1440 × 900, cùng ấn bản tổng hợp và cỡ 19 px, một lượt làm nóng + trung vị 5. Hồ sơ đọc **0 thân, dựng 0 chương** ở cả hai bản, lấy 2.400 khóa và 2.400 dòng danh mục, 12 hàng hiện tại. Trung vị đến mục lục nhìn thấy 260,6 → 141,4 ms, heap 5,57 → 5,70 MiB. Đọc tiếp vào chương 2.400 đọc đúng **1 thân, dựng 1 chương**, trung vị đến trang 110,9 → 89,5 ms; dựng bảng trang 3,7 → 1,1 ms, heap 5,60 → 5,73 MiB. Nội dung đều dùng Literata nhúng; chuỗi phông dự phòng có thay đổi, không kết luận tăng tốc từ phép đo. Raw SHA-256 `b615aafd57d653c534207af4605ac32a7994c70b45182e9476c6a68f3afc9d52` (`scripts/measure-layout4b.cjs`).

**Lưu sau 100 lần chuyển trang.** Trên cùng máy, mở cùng sách giả 2.400 chương, 100/100 lần lưu nối tiếp hợp lệ ở cả hai bản, 1 lần đọc thân và một lần ghi mỗi kho sách/tiến độ mỗi bước. Vẫn tra 2.400 khóa và 2.400 bản ghi mục lục mỗi bước, không đọc thêm thân. Trung vị/p95 giao dịch 98,95/157,70 → 95,15/141,10 ms; thời gian bấm đến lưu xong 106,80/163,70 → 101,35/151,00 ms. Heap JS sau GC: 4,58 → 5,15 MiB ở 4B và 4,66 → 5,23 MiB ở 4C (không phải RAM toàn ứng dụng). Bấm nhanh 10 lần rồi thoát và mở lại trước khi ghi xong: 10/10 lần cuối cùng được ghi, về đúng vị trí từng bản sau mở lại và tải lại; offset trang 112 không nhất thiết giống nhau giữa bố cục. p95 bấm đến ghi xong của lô nhanh 1.152,4 → 1.324,4 ms và vẫn có hàng đợi 9, không suy diễn đạt FPS hay tốc độ thiết bị. Không phát sinh ghi do dàn lại. Raw SHA-256 `72bb895bff0e494b3f865d2d8e35018e8356ad3abadeb6f9a6842ae26c781131` (`scripts/measure-progress4a.cjs`).

## Giới hạn và bàn giao

Hai agent làm và hai agent nghiệm thu độc lập đều nội bộ Dot, GPT-6.3 Astra mức Ultra. Không dùng Windows của chủ dự án, ChatGPT Work, Codex Cloud hoặc ảnh GitHub Actions. Phép đo không thay cho Samsung A57 thật hoặc Edge Windows. Nền động mặc định trên máy dựng phần mềm vẫn là điểm theo dõi 4B; không đổi mặc định ở 4C. Chưa làm 4D, chưa merge, chưa deploy. Quay lui bằng `e900677`, không xóa IndexedDB, giữ bản ZIP 2.3.9. Không giả định hai HTML khác tên dùng chung vùng lưu.

HTML offline `KeyV_4C_Chu_Va_Giay.html`: SHA-256 `a081901aa97dfeebe5bd8dca41b18e270da8c9809055abb02a17fc3f6c2f546e`.
