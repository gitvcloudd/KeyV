# KeyV | Lộ trình P5 đến P9, Engine đa định dạng và hệ sinh thái xuất bản

**20/12/2026 · Định hướng được chủ dự án chấp thuận.** 4H Sequoia v8 đã được chấp nhận để chuyển phiên và đã hợp nhất main. Tiếp tục trên `codex/keyv-p5`. KVB được dùng làm chuẩn tối ưu nội bộ; các định dạng gốc đều được hỗ trợ theo lộ trình, không bắt buộc người dùng đổi đuôi hay chuyển sách thành KVB. Tài liệu này thay kế hoạch P5–P9 trước đó; giữ lịch sử và bằng chứng 4H. Chưa triển khai mã P5, chưa có lệnh merge/deploy mới.

## 1. Kiến trúc và tiêu chí sản phẩm

Sách người dùng tự nhập phải mở nhanh, đầy đủ, trung thành với ấn bản, điều hướng được, đọc ngoại tuyến và giữ tiến độ. Sách đã biên tập cho kho chung KeyV có chuẩn chất lượng cao hơn: trình bày chỉn chu, mục lục sạch, không nội dung thừa ngoài ý đồ xuất bản, kiểm tra desktop/mobile trước khi phát hành. Hai loại kho không bị đồng nhất.

**Quyết định kiến trúc:** giữ file nguồn nguyên vẹn (hash, định dạng, metadata, tài nguyên), adapter chuyên biệt nhận diện định dạng thực, Editor Engine phân tích và chuẩn hóa an toàn, lưu kết quả theo mô hình nội bộ dựa trên KVB (KeyV Book Model). Reader sử dụng mô hình chung và phương tiện kết xuất đúng loại nội dung. Editor sau này dùng chung Engine và Reader để chỉnh sửa có chủ đích. Không ép PDF/ảnh/EPUB fixed-layout về văn bản, cũng không bắt buộc chuyển mọi tệp thành EPUB hay KVB JSONL. Có thể giữ tài liệu gốc và tạo chỉ mục/ảnh xem trước/cache dẫn xuất, tái tạo được; không nhân bản nguyên gói vô ích. Gói KVB phát hành cho kho chung là tùy chọn tương lai, chỉ thiết kế khi có yêu cầu; chuẩn xuất/trao đổi mở như EPUB được ưu tiên khi phù hợp.

KVB v1 (`.kvb.jsonl`) giữ vai trò tương thích ngược. Hiện `src/types/keyv.ts` có các khối ngữ nghĩa, chương, chú thích và mốc chữ; chưa biểu diễn đầy đủ tài nguyên, CSS, định dạng cố định và liên kết EPUB. `src/store/fileIngestActions.ts` còn tạo hồ sơ và thông số giả với tệp nhị phân; cần sửa, không coi đó là nhập thành công. Tách schema nội bộ khỏi biểu diễn tệp trao đổi, không xóa KVB cũ, không đổi schema lưu trữ khi chưa có căn cứ và thử migration. Không có phụ thuộc chức năng vào Spedit; tương thích đầu ra Spedit như một nguồn nhập nếu hợp lệ, không dùng Spedit làm Editor của KeyV.

| Lựa chọn đã cân nhắc | Quyết định |
|---|---|
| Chuyển tất cả thành một file KVB | Không chọn: mất đặc điểm nguồn, tăng chi phí chuyển đổi, khóa định dạng |
| Mỗi định dạng chạy đường độc lập xuyên suốt | Không chọn: lặp lại mục lục, tiến độ, thư viện, ghi chú và đồng bộ |
| Adapter riêng + mô hình KVB chung + renderer theo loại | Chọn: bảo toàn nguồn và thống nhất điều hướng, mốc, thư viện |
 
Mô hình chung có ID tác phẩm/ấn bản/phiên bản, nguồn, metadata, bìa, cây mục lục, tài nguyên và địa chỉ nội dung ổn định. Payload phân biệt văn bản tái phân trang, tài liệu/trang cố định và chuỗi trang ảnh; hỗ trợ ấn bản lai qua từng phần khi cần. Reader giữ chế độ phân trang, giả lập sách và lật giấy mặc định cho văn bản, tùy chọn theo sách; loại fixed-layout/ảnh có điều khiển phù hợp. Hiệu ứng bìa cứng/mềm thuộc Reader, không chỉnh sửa ảnh bìa gốc.

Engine chỉ tự động sửa lỗi kỹ thuật chắc chắn, như BOM/mã hóa xác định được, đường dẫn, ký tự kiểm soát hoặc khoảng trắng thừa không mang ngữ nghĩa. Giữ thơ, bảng, ruby, chỉ số trên/dưới, tiêu đề, font nhúng, CSS hợp lệ, hình minh họa, caption, link nội bộ, ghi công và mục lục nhúng. Không tự sửa chính tả/câu văn, xóa mục lục nguồn hay nâng/hạ chương khi không chắc; cảnh báo và giữ bản gốc. Chú thích chuẩn hoặc liên kết chú thích được xác minh phải mở được cạnh vị trí tham chiếu, đóng về đúng vị trí, không nhảy trang; liên kết chưa chắc chắn vẫn là liên kết bình thường. Chế bản, OCR/reflow tùy chọn, sửa chính tả và bỏ mục lục nhúng thuộc Editor hoặc chức năng chủ động sau này.

## 2. Phân kỳ hỗ trợ định dạng

Đây là mục tiêu hỗ trợ, không phải danh sách đã hoạt động. "Hỗ trợ" nghĩa là tái mở được nội dung thực, không phải chỉ có hồ sơ metadata. Mỗi adapter có ma trận phiên bản, tính năng giữ được, giới hạn, trường hợp khóa/hỏng, môi trường chạy và tệp kiểm chứng. Nhận diện theo chữ ký/header/cấu trúc, không tin đuôi tệp. Không vượt DRM; báo rõ tệp được bảo vệ và không lưu mật khẩu.

| Phiên | Định dạng và phạm vi |
|---|---|
| P5 | KVB v1, EPUB 2/3 (cả reflow, nhận diện fixed-layout để P7 kết xuất), TXT/MD; MOBI, PRC có header ebook hỗ trợ, AZW/AZW3 (không DRM); HTML, DOCX |
| P6 | CBZ, CBR, CB7, ZIP chỉ khi là gói truyện tranh hợp lệ; trang ảnh, ComicInfo nếu có |
| P7 | PDF chữ và scan, EPUB fixed-layout, FB2, KEPUB, RTF; đánh giá KFX không DRM, DjVu, CHM, XPS và các biến thể ít gặp; xác minh KDX là định dạng nào bằng mẫu thật |
| Sau P7 nếu còn hạn chế | Định dạng mức ưu tiên thấp/phụ thuộc chưa phù hợp được ghi rõ, có kế hoạch adapter riêng, không báo hỗ trợ giả hoặc tự chuyển đổi mất dữ liệu |

Chọn thư viện parsing/render có giấy phép phù hợp, thử dung lượng, tốc độ, offline, HTML độc lập/HTTP/PWA trước khi cam kết. Engine TypeScript không phụ thuộc DOM/UI, dùng worker/stream hoặc chia tác vụ nặng khi môi trường cho phép. Giữ React/Vite và IndexedDB v2 trước mắt; không chốt native/Electron/Tauri/Android hay thay nền tảng nếu chưa có đo đạc. Có thể tách runtime đọc sau khi chứng minh giới hạn standalone; giữ HTML để nghiệm thu UI.

## 3. Lộ trình tích hợp

| Phiên | Mục tiêu | Bằng chứng kết thúc |
|---|---|---|
| 4H | UI/UX Sequoia v8 | Đã chấp nhận để chuyển P5; còn hồi quy |
| P5 | Editor Engine + nhập và đọc sách văn bản, quản lý cá nhân | Nhập thật, chú thích, mục lục, nội dung đầy đủ, đóng/mở offline, khôi phục |
| P6 | Truyện tranh | Đúng ảnh, số trang, hướng đọc, phóng, webtoon |
| P7 | PDF, fixed-layout, mở rộng tương thích, chốt Reader local-first | Đọc chéo định dạng, kiểm tra hiệu năng/giới hạn, nghiệm thu toàn cảnh |
| P8A | KeyV Editor và chuẩn ấn bản | Biên tập có kiểm tra, xem trước Reader, xuất/tái nhập và phục hồi |
| P8B | Kho dùng chung KeyV | Ấn bản có quyền phân phối, danh mục, tải/đọc/cập nhật, rollback |
| P9 | Kết nối nguồn/đồng bộ tùy chọn | Hai thiết bị, xung đột, mất mạng và phục hồi |

P8 được chia hai mốc để Editor chuẩn bị các đầu sách trước khi kho chung vận hành; không làm thay đổi các mốc P6/P7 đã định. P9 có thể thử sao lưu/đồng bộ cục bộ sớm nhưng chưa cấp quyền hoặc triển khai dịch vụ. Notebook, audio/TTS, thương mại vẫn ngoài phạm vi.

## 4. P5 | Editor Engine và thư viện cá nhân

**P5.1. Kiểm kê và khóa hành vi hiện có.** Đọc `src/types/keyv.ts`, `src/db/storageAdapter.ts`, `src/db/bookMutations.ts`, `src/store/fileIngestActions.ts`, `src/db/parseTextBlocks.ts`, tests hiện có. Kiểm kê IndexedDB v2 và các đường sử dụng KVB; mẫu KVB v1 hợp lệ nhiều chương, ghi chú, dấu trang, 0% và preview. Nhập thật, mở offline, kiểm mốc. Viết test cơ sở chứng minh lỗi hồ sơ rỗng/đếm giả hiện có. Không xóa kho; migration chỉ khi cần, thử trên bản sao và hai tab. Chốt hợp đồng adapter/mô hình trước khi nhân rộng.

**P5.2. Engine và chất lượng EPUB/TXT/KVB.** Adapter trả nguồn và metadata, cấu trúc thứ tự, tài nguyên, cảnh báo, payload và khả năng đọc; dữ liệu định dạng-specific nằm sau adapter, không rò vào UI. Đối với EPUB: OPF/container, manifest/spine, nav/NCX, phân cấp chương, anchor liên chương, bìa, metadata, hình, CSS/font, bảng, thơ, chú thích bằng ngữ nghĩa hoặc liên kết có căn cứ. Không tự xóa trang mục lục nhúng. Nhận diện fixed-layout; khi chưa có renderer phù hợp giữ trạng thái chưa hỗ trợ, không giả lập reflow. TXT/MD giữ tiếng Việt, xuống dòng thơ, xử lý BOM; chỉ tách chương tự động nếu đủ tin cậy. KVB v1 kiểm tra phiên bản, cấu trúc và tham chiếu; giữ mốc. Sanitize nội dung không tin cậy, không thực thi mã, không tải tài nguyên ngoài ý muốn, giới hạn giải nén, path traversal, dung lượng, kiểm hash. Reader đọc nội dung thực, chú thích popup/đi và quay lại, ảnh phóng khi cần, font/chữ/định dạng an toàn, bìa gốc hoặc dự phòng, mục lục đa cấp.

**P5.3. Adapter ebook khác và nhập nhiều.** MOBI, PRC, AZW/AZW3 không DRM, HTML, DOCX: thử parser bằng mẫu hợp pháp, tôn trọng nội dung gốc, ghi giới hạn biến thể; chỉ đánh dấu hỗ trợ sau khi qua tiêu chí. Tệp không hỗ trợ/nén lỗi/khóa báo rõ, không tạo sách thành công giả. Tất cả nguồn vào dùng cùng hàng đợi (file, thả, thư mục nếu hỗ trợ). Ghi vùng tạm, xác nhận đủ nguồn và kết quả rồi commit; hủy, thử lại riêng, quét dữ liệu dang dở, loại trùng theo hash/ấn bản, không gộp chỉ vì cùng tên. Hiển thị tiến trình thật và đo thời gian chọn đến mở bìa/đọc được; LaziBook trên video EPUB 736 KB khoảng 1–2 giây là tham chiếu quan sát, không là SLA phần cứng chung. Từng adapter phải có ca nhập và đọc thật, không chỉ kiểm đếm.

**P5.4. Tủ sách cá nhân.** Tìm tên/tác giả có hoặc không dấu; lọc loại/trạng thái/offline; giữ từ khóa, bộ lọc, thứ tự, cuốn chọn và vị trí giữa ba trang. Kệ B tối đa 10 cuốn ưu tiên lựa chọn cá nhân/đọc gần đây. Tủ trống có lối nhập; gỡ nội dung và xóa hồ sơ là hai thao tác riêng. Hiển thị đúng bìa, định dạng gốc, metadata và trạng thái, không báo đã đọc nếu chưa đọc. Lần đầu từ bìa, đọc tiếp vào mốc hợp lệ dù 0%, preview không đổi mốc thật.

**P5.5. Sao lưu, khôi phục, nghiệm thu tích hợp.** Backup hiện tại keyv-backup-v2 thiếu thân chương; ghi rõ phạm vi, hỗ trợ backup hồ sơ và cân nhắc lựa chọn kèm nguồn nội dung. Cho xem trước xung đột, mục thiếu, trùng; nối lại đúng ấn bản/hash, chỉ di trú mốc nếu có căn cứ; giữ mốc cũ nếu không khớp. Không lưu thông tin đăng nhập. Mốc chữ là ID khối/offset/phiên bản, không phải số trang. Dùng bộ KVB/TXT, tối thiểu 3 EPUB có quyền dùng (EPUB2, EPUB3 dài, phức tạp), mẫu tiếng Việt, EPUB thiếu nav, chú thích chéo chương, trang mục lục nhúng, hình/bảng/thơ, file hỏng, adapter khác theo phạm vi. So nguồn với đầu ra bằng kiểm đếm và kiểm thủ công, đổi font, xoay, lật/cuộn, mở lại offline, trùng và phục hồi trên hồ sơ sạch. Đo thời gian, bộ nhớ, dung lượng lưu; không thay hiệu ứng 4H vô cớ. Từng định dạng chưa đạt có danh sách lỗi/cách khắc phục; không tuyên bố hoàn thành P5 toàn bộ nếu định dạng mục tiêu chưa được nghiệm thu hoặc chưa được chủ dự án đồng ý chuyển mốc.

## 5. P6 | Truyện tranh đa định dạng

**P6.1. Nhập và đánh số.** Dùng lại hàng đợi và hợp đồng adapter P5. CBZ trước, CBR/CB7 sau kiểm chứng thư viện giải nén và giấy phép. ComicInfo hợp lệ dùng cho metadata/thứ tự/hướng đọc, giữ bản gốc. Kiểm tra gói nén trước khi giải, giới hạn lượng dữ liệu giải nén, bỏ tệp hệ thống, nhận thư mục lồng và sắp xếp tự nhiên để trang 2 đứng trước trang 10. Chọn bìa theo thông tin hợp lệ hoặc ảnh đầu tiên có thể đọc. Báo trang hỏng đúng vị trí, không âm thầm dồn số trang. Lập danh sách trang nhẹ, chỉ giải mã ảnh đang xem và một số trang lân cận.

**P6.2. Điều khiển.** Hỗ trợ một trang, hai trang, cuộn dọc, trái sang phải và phải sang trái. Giữ bìa đơn, xử lý tranh đôi và số trang lẻ. Khi phóng ảnh, kéo để xem ảnh trước khi chuyển trang. Dùng lại khung Aa, mục lục và dấu trang, thay nhóm kiểu chữ bằng hướng đọc, vừa chiều rộng, vừa trang và thu phóng. Không buộc tranh liền mạch chịu bóng gáy.

**P6.3. Nghiệm thu.** Chạy bộ có trang 1/2/10, tên Unicode, thư mục con, ảnh dọc dài, ảnh đôi, một ảnh hỏng và tập lớn. Đọc cả hai hướng rồi đổi bố cục, xoay máy và mở lại ngoại tuyến. Đúng trang, đúng vùng tranh, không lật ngoài ý muốn khi chụm tay. Theo dõi bộ nhớ sau nhiều vòng đọc và đóng sách, kiểm tra ảnh ngoài vùng xem được giải phóng. Kiểm chứng cho mỗi định dạng mục tiêu, chế độ webtoon và tệp nén có đường dẫn bất thường.
 
## 6. P7 | PDF, fixed-layout và tương thích mở rộng

**P7.1. Kiểm tra khả năng mở tệp trước khi làm giao diện.** Thử bộ dựng PDF trên HTML độc lập, HTTP và PWA ngoại tuyến. Ghi rõ kích thước phụ thuộc, cách nạp thành phần xử lý nền và phông chữ khi ngắt mạng. Dùng tài liệu có lớp chữ, bản quét, khổ trang hỗn hợp và tệp có mật khẩu. Nếu không mở được, hướng dẫn rõ, không lưu mật khẩu hay đánh dấu nhập thành công.

**P7.2. Hoàn thiện thao tác tài liệu.** Dùng chung điều hướng trang, phóng và di chuyển từ P6. Bổ sung nhập số trang, mục lục nhúng nếu có, ảnh thu nhỏ, chọn và tìm chữ khi có lớp văn bản. Phân biệt nhãn trang in và thứ tự trang trong tệp. Với bản quét, nói rõ thiếu lớp chữ. OCR hoặc chuyển PDF sang reflow chỉ là xử lý tùy chọn về sau, không thuộc nhập mặc định. Giới hạn số trang đang dựng, hủy tác vụ cũ khi đổi trang hoặc mức phóng.

**P7.3. Nghiệm thu bản ngoại tuyến.** Mở liên tiếp EPUB, CBZ và PDF từ cùng tủ, đổi thiết bị mô phỏng, thử đóng đột ngột rồi khôi phục từng cuốn riêng. Với PDF kiểm tra điểm trong trang sau khi đổi độ rộng và xoay máy, tìm chữ có dấu, nhảy mục lục và quay về. Với tất cả định dạng đã công bố hỗ trợ, xác nhận mở lại sau khi ngắt mạng trong cùng môi trường lưu trữ. Không mặc định HTML mở trực tiếp và PWA dùng chung dữ liệu. Bản cục bộ phải hoạt động khi chưa có tài khoản và chưa cấu hình kho.
 
**P7.4. Cổng tương thích.** Hoàn thiện EPUB fixed-layout và các adapter mở rộng theo bảng định dạng mục 2. Với KFX/KDX và biến thể chưa xác định, tìm mẫu có quyền dùng, xác minh header/đặc tả, thử parser và quyết định giới hạn công khai; không suy diễn KDX là KFX. Kiểm tra mỗi adapter với mẫu đủ/hỏng, xoay, điều hướng, dấu trang và offline. Đánh giá thực tế standalone so HTTP/PWA về thời gian, RAM, khả năng lưu và worker; đề xuất runtime riêng nếu cần, không tự đổi nền tảng. Nghiệm thu UI tổng thể Sequoia cùng chủ dự án sau khi đủ luồng đọc.

## 7. P8A | KeyV Editor và chuẩn ấn bản

Editor là workspace riêng trong hệ sinh thái KeyV, không phải bước bắt buộc khi nhập. Nghiên cứu LaziBook Editor Windows/Mac nếu có môi trường; lấy chất lượng sách mẫu làm chuẩn đầu ra, không sao chép nguyên giao diện. Biên tập trên bản làm việc/phiên bản dẫn xuất; file gốc bất biến. Dùng chung Engine và Reader để tránh chênh lệch hiển thị.

- P8A.1: quản lý dự án/phiên bản, biên tập metadata, bìa, trang đầu, phân cấp chương; undo/redo, lưu nháp và quay về gốc.
- P8A.2: chuẩn hóa chính tả có xác nhận, khoảng trắng, ngắt dòng, hình và bảng, CSS an toàn; nhận diện mục lục nhúng, cho bỏ khi cây mục lục KeyV và đích liên kết đã kiểm tra. Giữ thông tin quyền, tác giả, dịch giả và ghi công; không xóa tự động.
- P8A.3: hiển thị bản xem trước trong chính Reader desktop/mobile, kiểm tra mục lục, link, chú thích, ảnh, trang trống, tràn nội dung. Xuất EPUB tiêu chuẩn khi thích hợp, gói KVB tối ưu tùy chọn chỉ nếu có giá trị đo được. Vòng xuất/tái nhập phải giữ thứ tự, nội dung và tài nguyên; kiểm tra ấn bản update giữ mốc hoặc cảnh báo xung đột. PDF/CBZ xuất theo khả năng định dạng, không ép reflow.
- Nghiệm thu: tối thiểu một ấn bản mẫu hợp pháp được biên tập từ nguồn thô đến bản sạch, có QA nội dung và hình ảnh, rollback và xem thử trực tiếp; chưa đưa lên mạng khi chưa được phép.

## 8. P8B | Kho sách dùng chung KeyV

**P8B.1. Chốt nguồn và quy cách danh mục.** Tách bản gốc riêng của chủ kho khỏi gói cho phép phân phối. Dùng bộ mẫu có quyền phát hành để thử danh mục tĩnh cục bộ trước. Mỗi ấn bản có mã ổn định, phiên bản, tác giả, dịch giả nếu có, thể loại, bìa nhỏ, định dạng, kích thước, danh sách gói và mã kiểm tra SHA-256. Dùng các ấn bản qua P8A, chỉ phân phối định dạng/gói đã qua kiểm chứng, gồm EPUB hoặc gói tối ưu KVB nếu thực sự cần. Đánh giá giới hạn và chi phí thực trước khi chọn nơi lưu. Không bật dịch vụ có nguy cơ phát sinh phí hoặc công khai tệp riêng.

**P8B.2. Khám phá.** Mở Kho sách chỉ lấy danh mục và bìa cần hiển thị. Cho tìm nhanh thể loại, phối hợp điều kiện, chuyển nhóm và xem tất cả trong lưới. Dùng cơ chế giữ trạng thái P5.4 cho từng dải ngang. Thử danh mục rỗng, nhóm ít sách, tiêu đề dài, nhiều bản dịch và kho lớn. Lưu hồ sơ, đọc thử, tải về và đọc tiếp có nhãn riêng. Kết quả tìm kiếm không được tự động tạo bản lưu.

**P8B.3. Tải và cập nhật.** Kiểm tra chỗ trống, tải từng cuốn hoặc cụm chương, kiểm tra gói trước khi công nhận, dùng lại cơ chế ghi tạm P5.3. Thử đứt mạng giữa gói, hủy, tải lại, sai mã kiểm tra, thay đổi phiên bản giữa hai lần tải và gỡ nội dung. Khi mất mạng vẫn đọc được phần đã xác nhận. Bản cập nhật lỗi không phá bản cũ. Đối chiếu mốc trước khi đổi sang nội dung mới.

**Điều kiện kết thúc P8B.** Từ một danh mục sạch, duyệt hai nhóm, đọc thử, lưu hồ sơ, tải một phần, tải đủ, cập nhật lỗi, quay lại đúng dải và đọc ngoại tuyến. Ghi số yêu cầu và dung lượng tải ở từng bước để phát hiện tải thừa. Phân biệt kết quả trên máy thử và dịch vụ thật. Chưa triển khai công khai khi chỉ hoàn tất thử nghiệm nội bộ.
 
## 9. P9 | Nguồn và đồng bộ tùy chọn

**P9.1. Kiểm chứng trước khi kết nối.** Dùng hai kho dữ liệu độc lập và bản sao P5.5 để thử trao đổi thay đổi. Đồng bộ tiến độ, dấu trang và tùy chọn phù hợp. Giữ riêng kích thước trang, trạng thái thiết bị, tệp sách và thông tin xác thực. Thiết bị thiếu nội dung nhận hồ sơ và mốc để nối lại khi có đúng ấn bản. Không gắn mốc vào tệp chỉ vì trùng tên.

**P9.2. Drive tùy chọn.** Trước khi tích hợp thật, kiểm tra tài liệu hiện hành về quyền, hạn mức, chi phí và điều kiện phát hành. Chỉ kết nối sau thao tác rõ ràng. Tách vùng dữ liệu ứng dụng khỏi quyền chọn tệp cá nhân. Ghi cục bộ trước, gộp thay đổi theo đợt, thử lại khi mở ứng dụng và có mạng. Hiện lần thành công gần nhất, số thay đổi đang chờ và cách kết nối lại. Không hứa đồng bộ sau khi đóng ứng dụng. Đổi tài khoản phải cô lập hàng đợi cũ.

**P9.3. Xử lý xung đột.** Mỗi thay đổi có mã riêng, thiết bị, phiên bản gốc và dấu xóa khi cần. Áp dụng lại cùng thay đổi không nhân đôi. Gộp dấu trang độc lập, không hồi sinh mục đã xóa do thiết bị cũ gửi lại. Nếu người đọc quay về chương trước, không lấy phần trăm lớn nhất làm mặc định. Khi thiếu căn cứ xác định thứ tự, giữ cả hai mốc và cho chọn bằng tên chương, trích đoạn hoặc số trang.

**Điều kiện kết thúc P9.** Máy A đọc tiếp, máy B đọc lại chương cũ khi ngoại tuyến. Hai máy thêm và xóa dấu trang rồi kết nối theo cả hai thứ tự. Thử mất quyền, gửi lặp, đổi tài khoản, ngắt kết nối và khôi phục thủ công. Không mất mốc, không lẫn dữ liệu và vẫn đọc ở máy khi dịch vụ lỗi. Kiểm thử mô phỏng không thay cho thử Drive thật có cấp quyền.
 
## 10. Nghiệm thu, quy tắc bàn giao và lịch sử

**Ma trận chung.** Desktop 1440 × 900 và 2560 × 1600. Điện thoại 360 × 640, 390 × 844, 430 × 691 và ngang 740 × 360. Ưu tiên 430 × 691 và xác nhận riêng Galaxy A57 với thanh Chrome, bàn phím, tệp thật và cử chỉ. Ghi tách Chromium Linux, Windows, mô phỏng và máy thật. Thử sáng/tối, chuyển động thường và giảm chuyển động. Kiểm tra HTML độc lập, HTTP và PWA theo khả năng của từng môi trường.

**Quyết định qua mốc.** Mất dữ liệu, ghi đè mốc, mở nhầm ấn bản, kẹt thao tác chính, nhận chạm sai, lộ nội dung riêng hoặc báo thành công sai đều phải sửa và chạy lại đúng ca trước khi đề nghị nghiệm thu. Lỗi thẩm mỹ còn lại ghi kèm ảnh, ảnh hưởng và mốc xử lý. Không lấy số kiểm thử đạt thay cho duyệt giao diện. Với hiệu năng, lưu máy, trình duyệt, kích thước mẫu và số đo gốc trước khi đặt ngưỡng. Không làm đẹp số bằng cách tắt hiệu ứng đã chọn.

**Bàn giao.** Ghi commit, cách tái hiện, kết quả mong đợi và thực tế, ảnh hoặc video, dữ liệu thử được phép lưu, phần chưa kiểm tra và bước tiếp. Cập nhật [điểm bắt đầu](../../START_HERE.md), [bàn giao](../../CLOUD_HANDOFF.md) và [ghi nhớ](../../KEYV_PROJECT_MEMORY.md). Giữ ZIP gốc, tệp riêng và dữ liệu người dùng ngoài bản phát hành. Notebook, audio/TTS, thương mại chưa vào lịch. OPDS/nhập liên kết xem sau khi hợp đồng nhập ổn định, không tự kết nối. Spedit độc lập. Ghi quyết định mới vào START_HERE.md, CLOUD_HANDOFF.md và KEYV_PROJECT_MEMORY.md.

Mỗi phiên có bản tích hợp và chứng cứ test/build, desktop/mobile và thiết bị thực nếu có. Thực hiện theo từng mốc, không dựng lại từ đầu. Mất dữ liệu, thiếu nội dung không báo, làm hỏng cấu trúc gốc hoặc mốc đọc đều là lỗi chặn. Không đánh đồng kết quả mô phỏng với máy thật. Xem [bàn giao P5](KEYV_P5_HANDOFF.md) để bắt đầu triển khai; lập kế hoạch kỹ thuật chi tiết theo từng adapter sau kiểm kê P5.1 trước khi viết code tương ứng.

### Tham chiếu yêu cầu

- Video chủ dự án 22393.mp4: EPUB Khu Rừng Đen Tối nhập cục bộ, mở bìa nhanh, mục lục cây và nhảy chương.
- 22389.mp4: EPUB Tam Thể vẫn có mục lục nhúng, mục lục Reader 37 mục, định dạng và ảnh; tùy chọn bìa cứng/mềm. Không coi 37 là kết quả kỳ vọng cho mọi bản Tam Thể.
- 22370.mp4: thư viện/nguồn, LaziBook Editor, ví dụ định dạng nội dung sách; không suy đoán pipeline PDF từ video.
- image(10).webp: chú thích EPUB mở popup cạnh tham chiếu trên desktop. LaziBook Editor có bản Windows theo [Microsoft Store](https://apps.microsoft.com/detail/9plqjjh6hcww?hl=vi-VN&gl=VN), chức năng chưa kiểm chứng trực tiếp.
- [LaziBook Library](https://book.lazidi.vn/library), [chỉ mục tham chiếu](KEYV_LAZIBOOK_REFERENCE.md), [bàn giao 4H v8](KEYV_4H_SEQUOIA_V8.md), [định hướng Sequoia](KEYV_SEQUOIA.md).

## Phụ lục: phần hồi quy 4H đã ghi từ lộ trình trước

**Cập nhật 19/12/2026.** Mã chốt là `91e3372`, tài liệu tại `0332212` trên nhánh Sequoia. Xem [v8](KEYV_4H_SEQUOIA_V8.md) và [bàn giao P5](KEYV_P5_HANDOFF.md). Các bước đối chiếu v3 bên dưới là lịch sử và tham chiếu hồi quy. Không yêu cầu lặp lại vòng 4H trước khi bắt đầu P5. Những điều chưa xác minh trên máy thật vẫn mở.

Đối chiếu ngày 18/12 tại main 8827d2d, nhánh codex/keyv-4h-sequoia ở 21a9870, bản thử v2 ở 4084a4d. Khi triển khai phải kiểm tra lại đầu nhánh, ghi mốc được duyệt và nguồn tích hợp. Không lấy riêng main làm điểm bắt đầu nếu như vậy sẽ mất các sửa đổi Sequoia đã được chọn. Không nhập nhánh video vào sản phẩm.

1. **Đo trước khi sửa.** Ghi lại cùng đường lia chuột trên nền trống, qua mười gáy sách, cuộn kệ và rút/cất một cuốn. Chạy ba lượt mỗi trường hợp trên cùng máy, ghi trung vị, p95 thời gian khung hình, số khung trên 50 ms và thời gian tác vụ dài. Tách lần lượt nền, hiệu ứng rê và bố cục để tìm nguyên nhân. Đo lại khi bật đầy đủ. Nếu chưa tái hiện được, ghi rõ môi trường và giữ mục này mở.
2. **Chốt phần dùng chung.** Sequoia 15 là hướng duy nhất. Giữ kệ B, thanh giờ tự động và tùy chỉnh, chữ rõ, logo độc lập, công cụ sáng/tối cân đối. Trên điện thoại giữ điều hướng dưới ở cả ba trang. Thử chạm giữa và mép nút Hiển thị và lọc khi vào Kệ sách, kiểm tra chính phần tử nhận chạm. Thử thanh Chrome ẩn/hiện, bàn phím, xoay ngang, dải sách sát nhau vừa đủ, không nghiêng theo chuột trên cảm ứng.
3. **Chốt phòng đọc.** Đặt Aa và mục lục thấp giữa trên desktop, bảng dưới trên điện thoại. Tách thiết lập chữ, giấy, cách đọc và mô phỏng sách. Giữ tên chương và số trang trên phải, đường từ cuộn dọc về giới thiệu và bìa rồi trở lại đúng đoạn. So cùng cặp trang khi kéo hai chiều, nhả, hủy và lật nhanh. Bìa cứng xoay nguyên tấm, bìa mềm cong, giấy đục, bóng gáy và mép dịu. Kiểm tra cả phím, chuột, cảm ứng, Esc, trả tiêu điểm và giảm chuyển động.
4. **Chốt hồ sơ và cách duyệt.** Bìa rời cho lưới dày, thẻ khi có thông tin giúp chọn sách, dải ngang cho nhóm duyệt nhanh có đủ sách. Hồ sơ trình bày rõ ấn bản và hành động chính. Kiểm tra nắp bảng, nút đóng và đường quay lại. Không ngụ ý hồ sơ mẫu đã có chương. Tránh tạo thêm một trang Thư viện trùng Tủ sách.

Bàn giao v3 gồm HTML độc lập, ảnh cùng góc v2/v3, video lật hai chiều, bảng đo và lỗi còn mở. Dùng [chỉ mục bốn video](KEYV_LAZIBOOK_REFERENCE.md) để đối chiếu 16-07-18 ở 55 và 64 đến 94 giây, 21-35-55 ở 40 đến 63 giây, 21-37-17 ở 17 đến 32 giây, 21-38-41 ở 3 đến 39 giây. Tỷ lệ bảng trong video là tham khảo. Chuyển phiên sau khi chủ dự án duyệt phần trải nghiệm và giao triển khai P5.

**Bước tiếp:** P5.1 trên `codex/keyv-p5`. Chỉ cập nhật kế hoạch trong mốc 20/12/2026, chưa sửa mã chức năng, chưa chạy test/merge/deploy.
