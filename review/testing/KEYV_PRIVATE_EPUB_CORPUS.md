# Corpus ebook thật, riêng tư (P5)

Chủ dự án cho phép lấy một số nguyên bản từ kho ebook để kiểm thử. Không đặt tệp nguồn, oracle, tiêu đề hoặc đoạn văn nguồn trong Git. Không thay quyền chia sẻ, không tự đồng bộ toàn bộ kho. Bộ corpus công khai độc lập và fixture hồi quy vẫn giữ nguyên; mẫu riêng không thay thế các gate này.

## Chạy tại môi trường có các tệp nguồn và Chromium

Tải EPUB nguyên bản vào một thư mục **ngoài checkout** qua quyền Drive hiện có, đối chiếu SHA-256 nguồn. Tệp oracle tạo tại cùng thư mục, chứa giá trị văn bản dùng đối chiếu, không công khai. Dùng bí danh khi ghi nhận kết quả. Ví dụ:

```sh
python3 scripts/private-epub-oracle.py /private/epubs
export KEYV_PRIVATE_CORPUS_MANIFEST=/private/epubs/keyv-private-oracle.json
node scripts/private-epub-corpus.cjs
npm run build
npx playwright test --config=playwright.private-corpus.config.cjs --project=chromium
KEYV_TEST_TRANSPORT=http npx playwright test --config=playwright.private-corpus.config.cjs --project=chromium
```

Oracle dùng ZIP/XML Python, không dùng KeyV để sinh đáp án. Lớp archive xác minh hash toàn tệp, danh sách và SHA-256 từng mục giải nén. Browser suite riêng kiểm hai tỉ lệ 1440×900 và 430×691: nhập bằng UI, IndexedDB nguyên bản được hash lại, số spine/chapter, marker độc lập, đọc sau reload, không gọi mạng ngoài loopback. HTML kiểm offline; HTTP cần máy chủ loopback. Không bao gồm private suite vào bộ test tự động chung. Không tạo report HTML/JSON, trace, screenshot, video chứa sách riêng. Chỉ chạy trong môi trường tin cậy, không bật các chế độ ghi debug nhạy cảm và không upload output chứa nội dung sách. Xóa bản sao tạm theo chính sách môi trường, giữ file Drive gốc.

## Mốc kiểm chứng

- 5 nguồn EPUB thật, 246 tài nguyên giải nén khớp oracle, 197 chương/spine được oracle đọc XML. Các nguồn có bìa, ảnh, NCX, CSS và một số font nhúng. Phạm vi tối đa 32 MiB/tệp theo Engine hiện tại.
- Hai kiểu tương thích tái hiện bằng fixture không chứa nội dung sách thật: cờ ZIP 0x0816 và XHTML dùng `&nbsp;`. Chưa chứng minh toàn bộ văn bản, ảnh, font hoặc mốc đọc của 5 mẫu thật ở UI.
- `--list` xác nhận 10 ca browser riêng; executable Chromium chưa có tại môi trường Cloud hiện hành. GitHub Actions chỉ được phép đọc corpus công khai hiện nay, chưa có cơ chế cấp quyền riêng tải mẫu cá nhân. Không thay quyền hoặc chèn URL/credential riêng vào workflow.
- Ở các lần mở rộng, ưu tiên EPUB nhiều chương, font/chú thích/ảnh và ZIP khác producer; ghi rõ lý do từ chối. PDF/CBZ và EPUB fixed-layout phụ thuộc renderer tương ứng, không gọi đạt chỉ vì ZIP hợp lệ.

## Bổ sung mẫu truyện dài

Hai nguồn thật khớp SHA-256 Drive, lần lượt có 560 và 2.471 mục spine; 566 và 2.481 tài nguyên ZIP khớp hash oracle. Cả hai không vượt 32 MiB đầu vào, nhưng bản cũ từ chối vì cap 512 spine. Engine mới giữ LRU nhỏ có ngân sách đọc lại, cho phép đến 4.096 spine trong mọi giới hạn ZIP cũ. Ca tổng hợp 2.471 phần kiểm lưu đúng số lượng, TOC, đích chữ xa, chú thích và mở lại; không dùng làm thay thế chứng cứ browser truyện thật.

Chạy hai bộ riêng (5 sách nhỏ / 2 truyện dài) hoặc gom vào một thư mục corpus riêng ngoài checkout và tạo lại oracle. Có 14 ca browser riêng mỗi transport khi cả 7 sách được chọn. Với sách dài, đối chiếu inventory bằng cursor IndexedDB trong một transaction thay vì mở DB hàng nghìn lần. Chưa chạy browser thật do thiếu Chromium cục bộ và chưa cấp quyền đọc mẫu cá nhân cho Actions.

Quick trên 47df50b đạt 6/6 ca corpus công khai độc lập và 16/16 ca HTTP; ca HTML thao tác Aa còn đỏ (15/16). Đây là bằng chứng cho commit trước mở rộng truyện dài, không phải browser đã chạy trên 7 nguồn riêng hay trên commit mới.

## Kiểm tra nội dung ngày 23/12

Tạo lại oracle trước khi chạy. Mỗi mục spine có đoạn văn dài hơn 30 ký tự được lấy tối đa 60 ký tự đầu và cuối từ đoạn đầu tiên và cuối cùng đủ dài. Giữ khoảng trắng tại thẻ br và nối các span liền nhau theo văn bản nguồn. Phép đo này kiểm các mốc ở từng phần, không đảm bảo khớp mọi ký tự. Các mục chỉ có hình hoặc đoạn ngắn vẫn cần có bản ghi đúng chỉ số. Bộ browser riêng kiểm các mốc qua cursor trong cùng giao dịch. Tất cả dữ liệu đối chiếu nằm bên ngoài checkout.

Thử nghiệm cục bộ trên mã 13fd6a9 dùng prepareBook của sản phẩm với cây XML từ Python ElementTree thay DOMParser qua bộ chuyển đổi tạm trong scratch. CSSStyleSheet của trình duyệt không có trong phép thử này. Kiểm khóa, chỉ số, trạng thái không phải preview, SHA-256 của Blob gốc, các mốc đoạn văn và đích liên kết nội bộ đã được chiếu. Không chạy IndexedDB, giải mã ảnh bằng trình duyệt, dàn trang hoặc tương tác UI trong phép đo này.

| Mẫu ẩn danh | Phần | Mốc văn bản khớp | Liên kết có đích trong dữ liệu |
|---|---:|---:|---:|
| Ngắn 1 | 12 | 20/20 | 398 |
| Ngắn 2 | 36 | 70/70 | 4 |
| Ngắn 3 | 53 | 92/92 | 210 |
| Ngắn 4 | 53 | Chưa hỗ trợ | Chưa đo |
| Ngắn 5 | 43 | 80/80 | 114 |
| Dài 1 | 560 | 1118/1118 | 559 |
| Dài 2 | 2471 | 4932/4932 | 4933 |

Mẫu 4 có img trỏ đến tài nguyên image/svg+xml nhiều lớp với chữ, đường vẽ, nhóm và ảnh nền. P5 chỉ xử lý SVG nội tuyến bọc một ảnh raster an toàn. Mẫu bị từ chối trong prepareBook trước ghi DB. Không bỏ lớp hình hoặc thay bằng ảnh nền để coi như nhập thành công. Cần renderer SVG cô lập và đối chiếu hình trước khi nhận dạng này. Giữ mẫu trong danh sách giới hạn, không tự đánh dấu đạt khi chạy browser riêng.

Sáu nguồn còn lại có 3175 phần và 6312 mốc đoạn văn khớp. Kiểm tra SHA-256 ở lớp archive vẫn đạt cho cả 3293 tài nguyên của 7 nguồn. Chưa có bằng chứng UI cho 7 mẫu riêng. Các phép thử Chromium CI chỉ dùng fixture và corpus công khai.
