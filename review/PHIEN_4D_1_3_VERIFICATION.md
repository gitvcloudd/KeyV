# KeyV · Phiên 4D · Đọc tập trung và điều hướng

13/12/2026. Tiếp tục từ `5e99fff` của Phiên 4C trên nhánh `dot/keyv-phien-4b-20261213` theo [kế hoạch 1.3](PHIEN_4_DOT.md#4d--đọc-và-điều-hướng). Không đổi mặc định cuộn dọc, luồng mở bìa lần đầu, đọc tiếp tại vị trí 0% có mốc thật, chữ/giấy và khổ từ 4A–4C. Không thêm chuyển động lật giấy 4E, PWA, trải nghiệm nghe hoặc tab ghi chú rỗng.

## Công cụ đọc tập trung

- Chạm giữa vùng đọc, dùng phím F2 hoặc Enter ở vùng đọc để thu/gọi công cụ. Giữ hình học trang, đúng ký tự và không tạo giao dịch lưu tiến độ chỉ vì thu/gọi. Khi hiện, công cụ dùng khoảng trống hai bên trên desktop; trên khung hẹp Aa và Mục lục mở từ dưới. Thử vùng an toàn, thu bàn phím/VisualViewport mô phỏng, và trả lại tiêu điểm.
- Trong chế độ phân trang, chạm hai cạnh hoặc vuốt ngang chuyển trang trực tiếp, một thao tác hợp lệ một bước. Không chuyển trang khi cuộn dọc, chọn chữ, kéo bảng, kéo khổ, tương tác vùng nhập/slider hoặc chú thích. Hủy vuốt ngắn/đổi ý/xoay hoặc để hệ thống tiếp nhận pinch. Tách hoàn toàn khỏi chuyển động lật ruột tương lai. Toàn màn hình chỉ gọi khi được hỗ trợ.
- Escape và Quay lại xử lý lớp trên cùng. Sửa khi đóng Aa/Mục lục hoặc khi tay nắm đang có focus làm mất click đầu tiên. Tải lại phòng đọc không làm chồng mục lịch sử/quãng Back trống. Sửa vuốt khởi đầu ở cả hai lề trắng trên 390 × 704; vẫn kéo ngang bảng riêng và giữ cuộn dọc.

## Mục lục, tìm trong sách và dấu trang

- Cây Tập/Phần/Chương dùng metadata của IndexedDB v2 và tách khỏi thứ tự đọc tuyến tính. Nhóm không có thân chỉ mở/thu; lọc nhóm rồi chọn hiển thị mục con. Phím chuyển hàng bỏ qua chương chưa tải/bản thử; mục lục chỉ dựng lân cận vùng đang xem và hàng có tiêu điểm. Mở/lọc không đọc thân. Nhảy từ chương 1 tới 2.400 xác minh nguồn và đích, đọc 2 thân, chỉ dựng 1 chương. Lọc tiêu đề tách hẳn tìm toàn văn.
- Tìm chữ KVB đã có trên thiết bị, chỉ đọc theo lô tối đa 8 chương và hiện tối đa 40 kết quả mỗi lượt, có **Tìm tiếp**. Worker đóng gói cùng HTML; không gửi chữ lên mạng. Tìm tiếng Việt không dấu với nguồn UTF-16, tôn trọng NFC/NFD, dấu, emoji và runs/ruby; không gộp hai khối thành một câu. Kết quả có văn cảnh; hiện đúng chữ khớp theo Range và CSS Custom Highlight (nếu thiếu chỉ tô viền khối), không sửa DOM gốc. Có hủy tìm và kiểm chéo race: đổi truy vấn/giao diện trong lúc đợi IndexedDB không tự mở đích cũ.
- Khi xem kết quả, tạm ngưng ghi tiến độ kể cả cuộn/lật trực tiếp. **Về câu cũ** khôi phục mốc trước đó; **Đọc từ đây** mới xác nhận vị trí đang xem. Giữ soát chương, khối, revision, offset và dấu vân tay nguồn để không nhảy tới chữ sai khi nội dung đổi cùng revision. Không tự ghi tiến độ chỉ vì mở mục lục/dấu trang; nếu tiếp tục đọc thì áp quy tắc 4A.
- Dấu trang dùng kho bookmarks v2 và thêm trường tùy chọn cho dấu vân tay nguồn, không nâng phiên bản DB. Giữ dấu cũ; test tách khỏi tiến độ. Xuất và khôi phục gộp `.kvbackup.json` giữ dấu mới lẫn cũ; cần đúng nội dung gốc để mở lại chữ, vì backup không kèm thân sách. Không sửa giới hạn bộ nhập EPUB mới chỉ có hồ sơ, chưa dựng thân chương.

## Nghiệm thu và số liệu

Cài sạch npm ci, build production và kiểm mở Chromium đều đạt trên Dot Cloud Linux, Node 24.24.0, Playwright 1.66.0, Chromium 151.0.7922.34. Đúng SHA dưới đây có **146/146 ca**: 36 unit, 55 file ngoại tuyến và 55 localhost HTTP. Hai bộ chạy tuần tự một worker, không skip, retry hoặc flaky. Không cộng các ca nghiệm thu độc lập vào số 146.

Kiểm độc lập điều khiển trên đúng `acafa1ba`: 35/35 kịch bản file và 7/7 HTTP trọng điểm. Đo tại 390 × 704 hai lề (7 → 8 → 7) và 390 × 844 khi kéo bảng ngang 257 px, giữ nguyên trang. Thu/gọi, Back, Escape và đổi focus không ghi tiến độ; 7 thao tác lật hợp lệ ghi đúng 7 lần. So ảnh Chromium cùng văn bản/phông/DPR ở 320 × 568, 390 × 704/844, 844 × 390, 1440 × 900, 2560 × 1600: vùng đọc khi hiện công cụ khớp RGB với 4C; khi thu, vùng chữ mobile khớp, ở desktop có khác tối đa 1/255 mỗi kênh tại chi tiết trang trí, không dịch chữ hoặc khổ giấy. Không tính góc mô phỏng bàn phím ảo/safe-area là máy thật.

Kiểm độc lập điều hướng: 52/52 file và 17/17 HTTP trên mã JavaScript trùng bản cuối (bản `d59fb18` chỉ khác CSS lề vuốt và tệp kiểm thử so `acafa1ba`); 13/13 ca chọn lọc trên đúng final, thêm 2 luồng ảnh sách thử. Test có hai kết quả trùng tiêu đề, Đêm đứng đợi dạng NFD qua runs, quay về đúng ký tự, 2 tab tạm giữ giao dịch để bắt race, chương thiếu, mục lục 2.400 dòng, dấu trang qua đổi khổ/tải lại. Đã thử Quay lại trong lịch sử của trình duyệt, không coi đó là kiểm tra nút Back hệ thống trên Android thật.

**Đối chứng 2.400 chương:** 4B ổn định `e900677` → 4C `5e99fff` → 4D `acafa1ba`, cùng Chromium Linux, HTML ngoại tuyến, 1440 × 900, cùng dữ liệu tổng hợp/19 px, làm nóng 1 lượt rồi trung vị 5.

| Hành động | 4B → 4C → 4D | I/O và dựng |
|---|---:|---|
| Mở Hồ sơ đến mục lục nhìn thấy | 230,1 → 217,2 → 149,2 ms | 0 thân và 0 chương dựng; 2.400 khóa + 2.400 metadata, 12 hàng |
| Đọc tiếp thẳng chương 2.400 | 96,7 → 101,7 → 44,2 ms | 1 thân, 1 chương dựng; bảng trang 3,8 → 1,3 → 1,9 ms |
| JS heap sau GC (Hồ sơ / Đọc tiếp) | 5,59/5,62 → 5,66/5,69 → 5,74/5,79 MiB | Không phải RAM cả ứng dụng |

**Mục lục ảo trong phòng đọc 4D:** cùng điều kiện và trật tự đo. Mở 137,8 ms/13 hàng, lọc còn 1 hàng trong 65,4 ms; cả hai 0 thân, lọc không đọc lại danh mục. Nhảy từ chương 1 đến cuối qua kết quả lọc 91,0 ms, dựng bảng trang 0,6 ms, đọc 2 thân đúng đích và chỉ dựng 1 chương, không ghi tiến độ. JS heap của mở/lọc/nhảy 6,07/6,05/5,63 MiB. Đây không phải tuyến Đọc tiếp của bảng trên. Không gộp số đo hoặc khẳng định tăng tốc trên thiết bị người dùng.

Raw SHA-256 layout `38ff54b068bf7746b703fc1ce392279632238eb6be875a073dcdac85d95047ec`; mục lục ảo `2a084d6bdfaf7645b938f3b93253268edbc295930cad1c0c93fe025b4fd355b9`. Đo bằng `scripts/measure-layout4b.cjs` và harness kiểm độc lập, mỗi số thời gian gồm chờ hiển thị/phông theo mô tả bản thử, không phải thời gian CPU thuần.

**Hồi quy lưu tiến độ sau 100 lượt chuyển trang:** 4C → 4D, cùng một Chromium ngoại tuyến, viewport 1440 × 900 và sách tổng hợp 2.400 chương. Cả hai lưu đúng **100/100** lượt nối tiếp, 1 thân/chuyển trang, 2.400 khóa và 2.400 dòng metadata mỗi lượt. Trung vị/p95 giao dịch 42,95/67,4 → 47,40/90,2 ms; từ bấm đến lưu xong 46,05/70,5 → 53,35/101,9 ms. Heap JS sau GC trước/sau 4,62 → 5,30 MiB và 4,70 → 5,41 MiB. Bấm nhanh 10 lần rồi thoát và mở lại khi còn hàng đợi (đỉnh 9 sau lệnh đầu): cả hai ghi đủ 10, tải lại đúng b199:321, không ghi do chỉ dàn lại. p95 bấm đến lưu xong của lô nhanh 985,9 → 1.106,9 ms; không đặt ngưỡng hoặc kết luận tốc độ thực từ lượt đo. Raw SHA-256 `711a6f4c7ccd61ad9c44700bc6bc5e95edb7b41d0ee220266e0b58601817e7dc` (`scripts/measure-progress4a.cjs`).

## Bàn giao và giới hạn

Hai agent thực thi và hai agent nghiệm thu nội bộ Dot, đều dùng GPT-6.3 Astra mức Ultra. Không dùng Windows của chủ dự án, Codex Cloud, ChatGPT Work, hay ảnh/báo cáo GitHub Actions. Chromium mô phỏng không thay Galaxy A57, Edge Windows hoặc Android content:// thật. Không bắt đầu 4E. `main` và ZIP 2.3.9 giữ nguyên; chưa merge/deploy. Quay lui bằng mốc `5e99fff`; không hạ hoặc xóa IndexedDB, không giả định tệp HTML đổi tên dùng chung vùng lưu.

HTML ngoại tuyến: `KeyV_4D_Doc_Va_Dieu_Huong.html`, SHA-256 `acafa1baa813c4a22c99a95fe3982c858e9a5cb9d5defad0c0f8db7dd67f1984`.
