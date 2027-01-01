# KeyV P5 · Bản tích hợp ngày 22/12/2026

> Lịch sử. Dùng [điểm bắt đầu hiện hành](../../START_HERE.md) cho trạng thái và quyết định mới nhất.

Nhánh `codex/keyv-p5` của `gitvcloudd/KeyV`. Tài liệu này cập nhật phần công việc sau khi thiết lập Google Drive. Các mục cũ trong nhật ký dùng để tra lịch sử. Chưa hợp nhất main hoặc triển khai.

## Những thay đổi có thể tự kiểm tra

1. Trong Nguồn & Tệp, chọn nhiều tệp, thả tệp hoặc chọn thư mục khi trình duyệt hỗ trợ. Kiểm tra số tệp thực tế, kết quả, thời gian từng tệp và cảnh báo. Có thể hủy phần còn lại và thử lại từng tệp lỗi. Giới hạn 16 tệp mỗi lượt và 32 MiB mỗi tệp. Chương, hồ sơ, tệp gốc và chỉ mục của một ấn bản được ghi trong một giao dịch IndexedDB. Phần chuẩn bị nằm trong RAM, không có bản ghi tạm cần dọn sau khi đóng tab. Đã lưu xong cuốn nào thì hủy hàng đợi vẫn giữ cuốn đó.
2. Tìm trong tủ theo tên hoặc tác giả không dấu, lọc loại, trạng thái và nội dung có trên máy. Đổi giữa ba trang rồi quay lại để kiểm tra vị trí, lựa chọn và điều kiện lọc trong phiên. Trên điện thoại, chạm lại tab hiện hành để về đầu. Kệ hiển thị tối đa 10 cuốn, ưu tiên sách ghim và cuốn có mốc đọc hợp lệ.
3. Mở hồ sơ ấn bản. Gỡ nội dung giữ hồ sơ, mốc và dấu trang. Nhập lại tệp gốc có cùng mã SHA-256 và định dạng để nối lại. Đổi tên tệp không tạo bản thứ hai. Hai tệp cùng tên khác nội dung vẫn là hai ấn bản. Xóa hồ sơ là thao tác riêng có xác nhận và xóa cả dữ liệu đọc của cuốn đó. Không thử xóa trên kho thật.
4. Từ Hồ sơ và Lưu trữ, chọn Xuất bản sao để giữ hồ sơ, tiến độ, dấu trang và tùy chọn. Chọn Kèm tệp gốc nếu cần chuyển cả nội dung nhập cục bộ. Tổng nguồn tối đa 64 MiB, JSON tối đa 128 MiB. Giữ riêng tệp gốc nếu vượt ngưỡng hoặc đã gỡ nội dung. Không có tự động đồng bộ sách lên Drive.
5. Gộp bản sao kiểm tra cấu trúc, dựng lại từng nguồn, đối chiếu mã, số chương và định dạng trước khi ghi. Xem số hồ sơ trùng, nguồn thiếu và tiến độ xung đột trước khi xác nhận. Ưu tiên mốc trên thiết bị, bổ sung mốc còn thiếu kể cả 0%, không dịch mốc theo số trang. Hủy hoặc nguồn sai phải giữ nguyên kho. Không khôi phục phiên đăng nhập.

## Định dạng

| Nguồn | Phạm vi và cách xử lý giới hạn |
|---|---|
| KVB, JSONL | Khối hoặc chương tuyến tính hợp lệ. Dòng lỗi, thứ tự sai hoặc cấu trúc chưa hỗ trợ bị từ chối. |
| TXT, Markdown | Giữ nguồn và xuống dòng. Hỗ trợ tiêu đề ATX, trích dẫn và khối mã đơn giản. Cú pháp chưa chiếu sang mô hình đọc vẫn giữ dạng chữ. |
| EPUB 2 và 3 | Sách chữ dàn lại, mục lục NCX hoặc nav, liên kết nội bộ, chú thích, bảng, ảnh và phông được hỗ trợ. Bố cục cố định chưa hỗ trợ. Giữ CSS gốc trong tệp, chỉ áp dụng phần ngữ nghĩa đã kiểm tra. |
| HTML, HTM | Chữ, cấu trúc cơ bản, bảng đơn giản và ảnh raster nhúng. Không chạy mã của sách. Ảnh ngoài hoặc cấu trúc chưa hỗ trợ cần đóng gói phù hợp trước khi nhập. |
| DOCX | Chữ, định dạng đơn giản, bảng, ảnh nhúng và chú thích dạng văn bản. Không dựng bố cục Word phức tạp. |
| MOBI, PRC, AZW | Kiểu Mobipocket không khóa, không nén hoặc PalmDOC. PRC và AZW được đối chiếu bằng mẫu tạo riêng. Chưa có đủ bộ sách độc lập cho mọi biến thể. |
| AZW3 | KF8 độc lập, dựng skeleton và fragment, đọc ảnh nhúng và lớp SVG chứa một ảnh. Không nhận hybrid, HUFF/CDIC hay DRM. Liên kết Kindle chỉ hoạt động khi ánh xạ được tới mốc xác định. |
| PDF, CBZ | Ngoài phạm vi đọc của P5. Không tạo hồ sơ thành công giả khi người dùng chọn tệp chưa hỗ trợ. |

## Dấu vết kỹ thuật

- `8279974` sửa cặp chỉ số lặp KF8 của Calibre. `75296d1` tích hợp tủ và sao lưu. [Quick 50844114543](https://github.com/gitvcloudd/KeyV/actions/runs/50844114543) có 5/6 mẫu đạt. Bìa AZW3 dùng kindle:flow tham chiếu SVG thay vì trỏ trực tiếp đến ảnh.
- `cf4a52c` đọc lớp SVG, mục lục Kindle và chú thích Word. [Quick 50845805169](https://github.com/gitvcloudd/KeyV/actions/runs/50845805169) đạt 6/6 mẫu công khai, HTML bị timeout khi bấm Nguồn & Tệp. Bằng chứng Drive rút gọn đã đọc lại và kiểm tra SHA-256. Đã xem ảnh tủ desktop và 430 × 691.
- `2b16a44` bổ sung gộp mốc 0%, xung đột, xóa trên hồ sơ thử và chạy tuần tự smoke. [Quick 50867019118](https://github.com/gitvcloudd/KeyV/actions/runs/50867019118) đạt 95 unit, build, 11 HTML, 11 HTTP, 2 PWA và 6 mẫu độc lập. [Manifest Drive riêng](https://drive.google.com/open?id=1R4JiEQlqF_AqEBU3QFKxA7rbxUs-zlEg).
- `2b2a5aa` mở liên kết Kindle đã kiểm tra trong phòng đọc, hạn chế tải nền khi trình duyệt báo WebGL chậm, bổ sung đo kiểm và ảnh sách. Cập nhật ca trang trắng một cột, khôi phục vị trí tủ và fixture một trang không có lời giới thiệu. Không sửa danh sách lỗi lịch sử hay thêm retry.
- [Quick 50868241015](https://github.com/gitvcloudd/KeyV/actions/runs/50868241015) đạt 12/13 HTML, 13/13 HTTP, 2 PWA, 6/6 mẫu công khai. Ca HTML personalP5 vượt 75 giây khi thử hai hồ sơ sạch. Kiểm tra ảnh 6 tài liệu phát hiện tiêu đề lặp và tiêu đề lấy từ ghi chú dài. Full ở SHA này có lỗi bấm Kiếm Lai khi chưa đọc hoặc đã hoàn thành do nằm ở vị trí thứ sáu trên điện thoại.
- `bbd9f2a` giữ nguyên khối gốc và mốc văn bản, ẩn tiêu đề tạo thêm khi trùng hoặc quá dài ở EPUB. Đánh dấu thứ tự spine là phần thay vì tự coi mọi phần là chương. Đồng nhất hai trình duyệt thử với nền tĩnh, giữ ca tải lại sau phục hồi, đọc lại mốc và dấu trang sau gộp xung đột. Lượt chạy riêng được GitHub thay bằng lượt của commit kế tiếp theo chính sách concurrency của Quick.
- `4eccbee` sắp xếp nhóm ghim theo thời gian, độc lập với đã đọc, đang đọc hoặc chưa đọc. Đưa ca tìm trong sách khi còn ở trang bìa vào Quick và kiểm tra sau khi quay lại vẫn ở bìa, tiến độ bất biến. Chỉ chấp nhận đúng 14 ca mỗi môi trường, cấm retry. Build cục bộ đã qua 97 kiểm thử. Bản HTML độc lập SHA-256 `4211ed49c58df91200dd207cf2fdd291175efb3c2b98db8f6a6c790f3e612eca`.

## Cách tái hiện

Dùng Node 24, chạy `npm ci`, `npm test`, `npm run build`, sau đó `npm run test:browser:install`, `npm run test:browser:check`. Để kiểm tra nhanh, chạy `npm run test:smoke`, `npm run test:smoke:http` và `npm run test:pwa`. Để kiểm tra sách công khai, dùng workflow Quick với chỉ thị `[corpus]` hoặc chạy tay và giữ nguyên các bản tải từ Project Gutenberg, IDPF và python-docx. Mỗi mẫu phải ghi được nguồn, kiểm tra nội dung và mở lại sau khi ngắt mạng. Không đưa sách hay khóa Drive vào Git.

Khi dùng bản HTML, mở riêng tệp bằng trình duyệt và kiểm tra trạng thái IndexedDB. Kho thuộc hồ sơ trình duyệt và có thể phụ thuộc địa chỉ tệp. Xuất bản sao kèm nguồn trước khi chuyển bản, trình duyệt hay máy. Không coi chế độ RAM là lưu bền vững.

## Kết quả trên 4eccbee

[Quick 50870578926](https://github.com/gitvcloudd/KeyV/actions/runs/50870578926) thành công trên Chromium Linux. Đạt 97/97 unit, build, 14/14 HTML, 14/14 HTTP, 2/2 PWA và 6/6 mẫu công khai. Không retry. Ca tủ và hồ sơ sạch mất lần lượt 21,8 giây và 20,1 giây. Kiểm tra dấu trang từ kết quả tìm kiếm và ca trở về bìa trên điện thoại đều đạt. Kiểm tra bằng ảnh từ [manifest Drive riêng](https://drive.google.com/open?id=1XWHM2AXzGJ2oZLPW3tSfS9FNTbD5RR7e). Đã tải lại gói 2.858.367 byte, shared=false và đối chiếu SHA-256 với Drive. Đã xem sáu ảnh phòng đọc cùng ảnh tủ desktop và điện thoại mô phỏng. Alice và Moby-Dick không lặp tiêu đề, đoạn ghi chú của Gutenberg không còn xuất hiện như một tiêu đề lớn.

| Tệp | Nguồn (byte) | Nhập (ms) | Mở (ms) | Heap JS khi đọc (byte) | Dung lượng origin (byte) |
|---|---:|---:|---:|---:|---:|
| gutenberg-46.mobi | 704608 | 236 | 1030 | 25817368 | 1609728 |
| gutenberg-11.epub | 187953 | 234 | 426 | 12101236 | 753664 |
| gutenberg-46.epub | 641217 | 336 | 892 | 19542032 | 1736704 |
| gutenberg-46.azw3 | 715038 | 321 | 503 | 23552580 | 1769472 |
| idpf-moby-dick.epub | 1628868 | 925 | 214 | 45303044 | 4165632 |
| word-independent.docx | 31773 | 95 | 506 | 13349660 | 139264 |

Nhập là thời gian Playwright gửi tệp tới khi thấy hồ sơ trong IndexedDB, bao gồm chờ truy vấn. Mở tính từ lúc chọn phần đọc sau khi tải lại tới khi khớp văn bản trong trình đọc, không tính thời gian tải trang hoặc tìm sách. Các mẫu chạy một lượt trên máy GitHub. Heap JS là ảnh chụp tại một thời điểm, dung lượng origin gồm cả dữ liệu ban đầu. Các số này không đại diện cho đỉnh RAM, FPS, thời gian thiết bị Android hoặc dung lượng riêng một cuốn sách.

Gutenberg #46 có 854 khối và 179.372 ký tự trên MOBI, 855 khối và 179.347 ký tự trên AZW3. Đây là hai nguồn xuất bản khác nhau. Đã kiểm tra dấu hiệu đầu và cuối, mã byte của từng nguồn và đoạn đọc sau khi ngắt mạng. Không kết luận hai bản tương đương từng ký tự. DOCX đối chiếu với văn bản trích bằng XML độc lập. EPUB kiểm tra 14, 4 và 144 phần spine của Alice, A Christmas Carol và Moby-Dick.

## Ranh giới nghiệm thu

Bản tích hợp được kiểm bằng Chromium Linux. Chưa có kết quả trực tiếp trên Galaxy A57, Windows, macOS hoặc Safari. Đánh giá UI của chủ dự án và kiểm tra hồi quy diện rộng vẫn được tách riêng. Chưa có quyết định chuyển P6, merge hoặc deploy.

[Full 50868241017](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017) trên bản tích hợp trước hai sửa cuối `2b2a5aa` đạt 275/384, còn 109 lượt lỗi gồm 91 đã có trong danh sách lịch sử và 18 ngoài danh sách. Trên `4eccbee`, Quick đã kiểm lại thành công cả HTML và HTTP cho personalP5 và pagedFrontTools. Chưa chạy lại toàn bộ 384 lượt ở SHA cuối, chưa nghiệm thu phát hành hay thiết bị thật. [Chi tiết](../testing/P5_INTEGRATION_REGRESSION.md).

## 23/12/2026 · Kết quả thay thế trạng thái hồi quy ngày 22/12

[Full 51126944222](https://github.com/gitvcloudd/KeyV/actions/runs/51126944222) trên 13fd6a9. Bốn shard lần lượt chạy 52, 48, 46, 48 ca mỗi transport, tất cả đạt ở cả HTML và HTTP. Tổng 388 lượt trên Chromium Linux. Báo cáo Playwright không có ca flaky, skipped hoặc unexpected. Hai job chẩn đoán tùy chọn không được kích hoạt. PWA 2/2, unit 99/99 và build đạt. Drive lưu bằng chứng ở cả bốn shard, shard 3 chỉ có chẩn đoán một phần. Log GitHub vẫn có bảng kết quả cho cả hai transport của từng shard.

[Quick mở rộng 51129506495](https://github.com/gitvcloudd/KeyV/actions/runs/51129506495) trên b8f6027 không đổi sản phẩm. Mã shell giống Full, b762ba44df688c5f59443620. Đạt unit 99/99, HTML 19/19, HTTP 19/19, PWA 2/2 và 6 mẫu công khai. Không cộng Quick vào Full như các ca độc lập. Ca đọc KVB, MD, TXT UTF-16 sau reload được bổ sung ở Quick. Ca cũ chạm Aa sau lật và ca mới ngăn kích hoạt kép đều đạt ở Full và Quick mở rộng. Đã hoàn thành vòng hồi quy P5 trong phạm vi đã kiểm chứng.

Giới hạn định dạng phía trên vẫn áp dụng. [Thử nghiệm riêng](../testing/KEYV_PRIVATE_EPUB_CORPUS.md) ghi nhận 6 EPUB qua bước chuẩn bị dữ liệu, một bản có SVG nhiều lớp cần renderer chuyên biệt. Chưa nghiệm thu các mẫu cá nhân trên UI hoặc thao tác máy thật. Không đồng nhất dữ liệu mẫu PRC/AZW với mọi biến thể xuất bản. Chưa có xác nhận UI của chủ dự án, chưa chuyển phase, merge hoặc triển khai.
