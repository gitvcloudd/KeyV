# KeyV · Ổn định 4A theo kế hoạch 1.3

13/12/2026. Nguồn trước sửa: c7ac3a0 trên nhánh dot/keyv-phien-4b-20261213, mã 4B Lề Thoáng kèm tài liệu 1.3. SHA-256 HTML trước sửa: da456dbef515a91978d5b6b99d795d780c469255c8b574a1feaf71a6f1073220. Sau sửa: 39fb9deb6a5e68cb72beb69712627e0f4988598e34bb6261b01f5f34870829be.

## Sửa và chống hồi quy

- Bản cũ: hai tab Chromium, một tab kiểu cũ sửa thân chương 1 từ r sang r2 dưới cùng khóa mà bỏ qua chỉ mục. Tải lại, mở từ Hồ sơ thấy chữ r2 nhưng không thể sang chương 2. Đối chứng độc lập cũng tái hiện trường hợp ngược: nội dung đổi khi chương vẫn mở, chỉ mục còn r nên bản trước có thể sang chương khác và thay mốc.
- Bản sửa: đọc chương đang mở và chương liền kề đã xác định trong giao dịch với chỉ mục. Chỉ sửa các hàng đã xác minh là lệch, đọc lại danh mục tối đa một lần trong giao dịch, không trả kết quả khi chưa commit. Giao dịch lỗi không lưu một phần và có thể thử lại. Chương thiếu hoặc mơ hồ không bị bỏ qua. Nếu chương đang mở đã đổi nội dung, không lưu thay mốc cũ; hiển thị yêu cầu mở lại.
- Ca sửa chỉ mục và đi sang chương đích đọc thân chương nguồn một lần, thân chương đích một lần, rồi kiểm tra đúng thân đích khi lưu. Không quét mọi thân chương. Chế độ IndexedDB v2, kiểu neo, cuộn dọc mặc định và nguyên tắc bản đọc thử không ghi tiến độ giữ nguyên.
- Hai lượt kiểm tra chéo phát hiện bản sửa đầu tiên lẫn bản gốc vẫn có thể thay mốc khi tab khác sửa chữ cùng độ dài, cùng ID khối và giữ nguyên revision. Bản chốt so trực tiếp nội dung chữ, kiểu/ranh giới khối và các thành phần đang hiển thị với thân chương đã đọc trong giao dịch, không thêm lượt đọc IndexedDB hoặc trường dữ liệu. Từ chối ghi và báo mở lại dù mã revision không đổi.
- Các ca mới trong tests/browser/stale-chapter4a.spec.cjs: mục lục lệch sau tải lại; sửa khi tab còn mở; hủy giao dịch rồi thử lại và không bỏ qua chương thiếu; giữ mốc và đưa đúng hướng dẫn khi lật trang trong chương có thể đã đổi hoặc giữ revision. Ca ghi bị chặn kiểm đúng một lượt đọc thân chương, không put tiến độ.

## Đo thực ghi tiến độ với 2.400 chương

Hai HTML chạy ngoại tuyến lần lượt trong cùng tiến trình Chromium 151.0.7922.34, mỗi bản một hồ sơ cách ly. Node 24.24.0, Playwright 1.66.0, Linux, 1440 × 900, 1 trang, giảm chuyển động. Một lượt làm nóng ngoài mẫu, 100 lượt tuần tự trên chương 2.400 có 300 đoạn tổng hợp. Thời điểm ghi thành công là complete của giao dịch IndexedDB, không phải callback của put.

| Chỉ số | Trước sửa | Sau sửa |
| --- | ---: | ---: |
| Lượt ghi khớp vị trí và phần trăm trong IndexedDB | 100/100 | 100/100 |
| Giao dịch lưu, trung vị / p95 (ms) | 58,7 / 123,3 | 46,9 / 97,2 |
| Thao tác đến commit, trung vị / p95 (ms) | 66,0 / 127,8 | 51,0 / 112,0 |
| Thao tác đến bắt đầu giao dịch, trung vị / p95 (ms) | 4,0 / 14,8 | 3,6 / 8,1 |
| JS heap của renderer sau GC, trước → sau (MiB) | 4,53 → 5,21 | 4,54 → 5,21 |
| Số lần đọc thân chương / ghi tiến độ / ghi hồ sơ | 100 / 100 / 100 | 100 / 100 / 100 |
| Tổng số khóa chương / hàng mục lục lấy về | 240.000 / 240.000 | 240.000 / 240.000 |

Mỗi lần lưu trong chương đọc một thân chương, nhưng lấy 2.400 khóa và 2.400 hàng mục lục để tính tiến độ toàn sách. Đây là chi phí tăng theo số chương, không phải 2.400 lần đọc thân chương. Một phép đối chiếu cặp không đủ kết luận nhanh hay chậm hơn; heap JS không phải tổng RAM.

Thử thêm 10 thao tác dồn dập: thoát phòng đọc và yêu cầu Đọc tiếp trong lúc cả 10 chưa commit, tối đa 9 đứng sau giao dịch đầu. Cả hai bản commit 10/10; p95 từ thao tác đến commit trong lượt dồn là 965,4 / 946,7 ms (trước / sau). Khoảng thao tác tới bắt đầu giao dịch gồm xử lý UI và chờ hàng đợi, không tính lẫn vào thời gian bên trong giao dịch. Mở lại và tải lại giữ đúng b199:215 trên trang 112. Đổi bố cục, thoát hoặc mở lại không tự phát sinh ghi. Chưa thử tắt cưỡng bức tiến trình trình duyệt. Chạy lại sau khi build hai bản: KEYV_BROWSER_EXECUTABLE=/path/to/chromium node scripts/measure-progress4a.cjs baseline.html candidate.html.

## Nghiệm thu và bước tiếp

- Kiểm tra độc lập chỉ mục: 21/21 ca HTML ngoại tuyến và 9/9 ca HTTP trên sách tổng hợp 31 chương, hai tab. Gồm lúc tab ghi giữ khóa/mã phiên bản, giao dịch ghi còn giữ khóa, lật trong chương và qua ranh giới, hủy giao dịch sửa hai hàng, thiếu đích và đi tới/lùi đúng chương.
- Kiểm tra độc lập ghi tiến độ trên Chromium giả lập 390 × 704: 100/100 giao dịch hoàn tất; thoát khi 8 lượt chờ vẫn trở lại đúng ký tự. Thử hủy giao dịch sau yêu cầu ghi ở cả hai kho, kiểm tra hoàn tác nguyên vẹn rồi ghi lại. Thay chữ cùng hoặc khác revision không ghi tiến độ và giữ mốc. Kết quả đo thô của phép so cặp có SHA-256 022868555800c4430a7d37f5293b26932e1e0d63d4d849e99f7365ebb00925fa.
- Dot: cài sạch, build, 24/24 unit, 33/33 Chromium HTML ngoại tuyến, 33/33 Chromium HTTP, không retry, không skip. Các ca độc lập ở trên không được cộng vào tổng 90 lượt hồi quy.

- Chưa kiểm Edge trên Windows hoặc A57 thật. Nhấp nháy khi kéo khổ, khổ riêng đơn/đôi và ca viền bìa cứng Edge vẫn là việc cần nghiệm thu khi xử lý 4B theo [bàn giao 1.3](PHIEN_4_DOT.md). Chưa bắt đầu 4C.
- Hai subagent thực hiện và hai subagent khác kiểm tra độc lập trên Cloud của Dot, đều GPT‑6.3 Astra mức Ultra. Không mở việc trên Codex Cloud hay Work, không dùng Windows của chủ dự án, không dùng Actions. Không merge hoặc deploy.
- Không đổi dữ liệu người dùng hoặc đưa dữ liệu đo thô vào kho. Muốn đối chiếu trước thay đổi dùng c7ac3a0; ceca0488 là mã 4B Lề Thoáng trước đợt ổn định. Không đụng tới main hoặc bản ZIP gốc.
