# KeyV · Bàn giao Cloud · 17/12/2026

## 17/12/2026 · Sau bản IV, chuẩn bị thử kính WebGL2

Đọc [kế hoạch thử Liquid Glass WebGL2](review/cloud/TEMP_DOT_4H_LIQUID_GLASS.md). Lượt này chỉ bàn giao kế hoạch. Dot làm một HTML độc lập, kiểm chứng trên điều khiển thật, so với kính mờ cùng cảnh và đo hiệu năng. Không mở rộng sang tích hợp. Giữ bản I–III, IV và các quyết định 4H trước đó.

## 17/12/2026 · Bước tiếp theo dành cho Dot

Chủ dự án tự giao [nhiệm vụ minh họa ba hướng thiết kế](review/cloud/TEMP_DOT_4H_DESIGN.md) cho Dot trên Cloud. Chỉ chuẩn bị tài liệu ở lượt bàn giao này. Khi nhận việc, Dot lấy đầu nhánh codex/keyv-4h-library mới nhất, giữ cập nhật về sau. Mốc 11327b7 là mã đã đánh giá, 3ccaa1c là bàn giao bằng chứng. Dùng lại [đối chiếu 4H](review/cloud/KEYV_4H_FEEDBACK.md), không cần nghiên cứu lại từ đầu.

Mục tiêu là so sánh cùng thao tác ở kệ B, Kho sách, hồ sơ tác phẩm, phòng đọc, Nguồn & Tệp và các hộp thoại. Giữ màn đầu điện thoại theo phương án A ở cả ba hướng. So Apple Native truyền thống, phong cách xuất bản tối giản và hướng kết hợp. Chưa chọn hướng thắng, chưa duyệt thông số hay lịch chia tiểu phiên. Đánh giá độ thuận tiện của cài đặt qua việc tìm, chỉnh, quan sát và chỉnh tiếp ngay khi bảng còn mở.

Ghi nhận mới từ chủ dự án về nút, popup phòng đọc và cảm giác lật hai chiều khác nhau. Đối chiếu cả hai chiều theo tinh thần LaziBook. Chưa xác định nguyên nhân kỹ thuật. Minh họa chuyển động chỉ phục vụ lựa chọn, việc sửa cơ chế đọc thật cần được duyệt riêng. Giữ các ranh giới Phiên 5 đến 9 trong hồ sơ phản hồi. Chưa merge, deploy hay chuyển phiên.

## Đọc trước khi tiếp tục 4H

Dùng [START_HERE.md](START_HERE.md) và [KEYV_PROJECT_MEMORY.md](KEYV_PROJECT_MEMORY.md). Tại thời điểm ghi nhận, `main` ở `8827d2d` là nguồn chuẩn. Công việc chưa hợp nhất nằm trên `codex/keyv-4h-library`. Tiếp nhận đầu nhánh có tài liệu này. Mốc `11327b7` là mã thử đã đo, không phải chỉ dẫn đặt lại nhánh.

1. Đọc [bản thử, ảnh và cách kiểm tra](review/cloud/KEYV_4H_LIBRARY.md) cùng [đánh giá ngày 17/12, các mốc video và phạm vi](review/cloud/KEYV_4H_FEEDBACK.md).
2. Mốc dừng là sau phản hồi của người dùng, trước phê duyệt phương án. Đã xác nhận chạm nhầm trên điện thoại, khác biệt hồ sơ giữa hai loại màn hình, và mất trạng thái khi rời Kho sách. Không cần lặp lại toàn bộ khảo sát.
3. Khi được yêu cầu, trình bày phương án và đánh đổi trong phạm vi giao diện 4H trước khi viết mã. Không tự chuyển Phiên 5, thay đổi quyền, hợp nhất hay triển khai. Bàn giao lần này chỉ cập nhật Markdown.

## Lịch sử R4 ngày 14/12/2026

[Bàn giao phòng đọc R4 và LaziBook](review/cloud/KEYV_R4_LAZIBOOK_HANDOFF.md) vẫn dùng để đối chiếu phòng đọc. Toàn bộ phần dưới ghi lại mốc đầu vào cũ `89d40cc`. Nhánh và trạng thái nghiệm thu thời điểm đó không thay thế hướng dẫn 4H ở trên.

## Nguồn và trạng thái tại thời điểm R4

Nhánh `codex/keyv-r4-cloud-handoff-20261214` tiếp nối `main` tại `aaa7bb7`, đưa mã R4 cục bộ lên GitHub. `src/` trên nhánh này là nguồn tiếp tục. Không bắt đầu lại từ mã 2.3.9 trên main, nhánh Dot cũ hoặc các ZIP lịch sử.

R4 là bản cần người dùng duyệt trải nghiệm, **chưa phải Phiên 4 được nghiệm thu UI**. Chưa merge, chưa deploy. Package vẫn giữ số 2.3.9; R4 là mốc bàn giao, không phải phiên bản schema mới.

Bản đầu vào cục bộ là `NEW DONE PHASE 4-KeyV-Phien-4-Handoff.zip`, được tinh chỉnh qua Tinh-Chinh, R2, R3 rồi R4. Dấu vết bàn giao đầy đủ trước khi dọn nằm ở `review/history/LOCAL_MEMORY_PRE_CLOUD.md`. Đây là lịch sử, không lấn át hướng dẫn hiện hành.

Build sản phẩm đã kiểm tra trên Windows: `28e9203708c148770d00335f`. `review/cloud/R4_SOURCE_SHA256.json` đối chiếu từng tệp của snapshot đã chạy. Thay đổi sau snapshot chỉ nhằm bàn giao, tổ chức tài liệu và thời hạn/chạy song song của kiểm thử Cloud.

## Ý định của chủ dự án

KeyV là tủ sách cá nhân local-first và trình đọc ấn bản. Cảm hứng trang chủ là cụm sách tương tác của Khoaverse; mốc sử dụng phòng đọc là HTML cũ do chính người dùng điều chỉnh và LaziBook. Kế thừa trải nghiệm cũ, đưa vào mã nguồn có thể build, chứ không dùng việc viết lại làm lý do hạ chất lượng UI.

Người dùng cho tự do về visual, nhưng khống chế vị trí, tương quan và hành vi trải nghiệm. Không đồng nghĩa có thể đổi bố cục cài đặt hoặc luồng đọc tùy ý. Họ rất mệt với việc phải chỉ ra từng lỗi nhỏ, các câu trả lời vòng quanh và việc báo số kiểm thử thay cho nhìn sản phẩm.

- UI phải được đánh giá đồng thời trên desktop và mobile, không sửa xong bên này rồi coi bên kia là phiên bản thu nhỏ.
- Sách chiếm diện tích hợp lý, có lề thực, gáy và cạnh giấy tinh tế. Tránh khung thẻ viền đậm, bóng thô hoặc sách nhỏ lọt giữa màn lớn. Không tối đa số chữ bằng cách ép sát lề.
- Bìa, trang giới thiệu và nội dung giữ cùng canvas. Bìa cứng quay nguyên cánh, bìa mềm cong nhẹ. Không thêm nút mở tức thì để né lỗi hoạt ảnh.
- Lần đọc đầu dừng ở bìa để người đọc tự mở. Đọc tiếp có mốc hợp lệ thì vào đúng nội dung, kể cả tiến độ 0%. Bản đọc thử không ghi đè tiến độ thật.
- Công cụ hiện theo nhu cầu, không lấy một phần màn hình cố định khi ẩn. Trang giới thiệu không tự bật toolbar. Trên điện thoại không cần nút kéo rộng/hẹp khổ; cỡ chữ, giãn dòng, cách đoạn, lề ở cài đặt.
- Liquid Glass dành cho điều khiển và popup. Màu kính trung tính, không đổi thành vàng be theo giấy. Không phủ kính lên chữ sách. Ưu tiên tương phản rõ và chuyển động vừa phải.
- Phông đọc ưu tiên serif thực dùng được, không triển lãm danh sách dài các tên phông không có trên Android. Không tăng số nền giấy để đánh dấu hoàn thành tính năng.

## R4 đã làm gì

1. Bỏ giới hạn mặc định 1240×800 của R3. Hai trang lấy vùng bàn đọc thực, tỷ lệ cơ bản khoảng 1,58; desktop dọc tự dùng một trang lớn hơn. Fullscreen nới vùng sách và giảm tỷ lệ lề. Khổ người dùng đã lưu vẫn được ưu tiên. Kéo mép chỉ đổi chiều ngang, không làm co cả chiều cao.
2. Sửa đúng quy tắc cũ ghi đè khiến viền xanh 4–6 px vẫn tồn tại sau R3. R4 dùng mép ván mảnh, lớp giấy có đường cắt tinh, gáy chuyển sắc gọn. Giữ hiệu ứng mặt trong bìa theo đúng trang trái, dọn bản dựng khi hủy/kết thúc.
3. Aa, Mục lục/Tìm kiếm và chú thích dùng kính trung tính sáng/tối, một lớp blur chính và fallback nền rõ. Giữ nhóm điều khiển desktop/mobile đã chốt.
4. Picker còn Literata, Noto Serif, Lora, Georgia, Times New Roman, Palatino Linotype. Ba họ đầu đóng gói cùng app, có tiếng Việt và nghiêng, dùng ngoại tuyến. Registry tên phông cũ chỉ để đọc lựa chọn cũ, không hiển thị 30 lựa chọn nữa.
5. Mặc định mới: 19 px, giãn dòng 1,60, cách đoạn 0,25 em; không ghi đè giá trị đã lưu. Mobile lề tự động 20–26 px. Lật trang 460 ms, bìa 650 ms.

Đối chiếu cùng chương Tam Thể và Literata 19 px: ở vùng web 1707×944, R3 cần 37 trang, R4 cần 25; vùng 390×670 là 52 → 49, trong khi lề rộng hơn. Đây là đo cùng nội dung, không dùng hai tác phẩm khác nhau trên LaziBook để suy ra số từ.

## Đánh giá của Codex

R4 đã xử lý được các nguyên nhân cụ thể làm sách quá nhỏ, viền thô, đổi kích thước qua các pha và popup lệch chất liệu. Nền dữ liệu/mốc đọc, phân trang, tìm kiếm, dấu trang và PWA có kiểm thử đáng kể. Điều đó chỉ chứng minh các bất biến kỹ thuật, không chứng minh UI đã ngang LaziBook.

Điểm còn phải đánh giá bằng mắt và thao tác: độ tinh của gáy/mép giấy ở từng tỷ lệ, bìa trên GPU Android, độ tự nhiên khi vuốt, font và độ đậm thực tế trên máy thật, lượng nội dung vừa mắt khi thanh trình duyệt thay đổi. Chưa có xác nhận Android thật cho R4.

Nợ kỹ thuật đáng chú ý là nhiều lớp CSS kế thừa/ghi đè trong phòng đọc. Đã có lỗi vì tính ưu tiên selector, nên phải xem computed style và ảnh. Có thể hợp nhất stylesheet theo trách nhiệm khi có bằng chứng hồi quy; không mở một đợt viết lại toàn bộ chỉ vì tệp vượt một số dòng.

Dữ liệu KVB và mốc lưu độc lập vị trí DOM. Tuy nhiên bộ phân trang hiện tại **vẫn đo DOM và dùng CSS columns**. Không nói rằng hệ thống đã hoàn toàn không phụ thuộc DOM, cũng không tự đổi sang canvas để giải quyết khẩu hiệu lịch sử. Semantic source và mốc ký tự mới là thứ phải giữ ổn định.

## Sai lầm không được lặp lại

Tôi đã có lỗi trong cách lập kế hoạch và đánh giá, không thể quy hết cho Dot:

- Chấm theo số tính năng/ca kiểm thử, chưa định nghĩa đủ hình ảnh và thao tác để nghiệm thu. Ví dụ khen 15 nền giấy trong khi picker và mẫu giấy kém trực quan hơn bản cũ.
- Thay bố cục cài đặt quen thuộc bằng một bố cục mang tính bảng kiểm, để lại nút phục vụ thử nghiệm trong sản phẩm.
- Dùng nền đặc ngả be để giải quyết độ rõ, làm mất Liquid Glass đã thống nhất. Giấy và popup là hai vật liệu khác nhau.
- Gắn trần pixel cố định để tạo khoảng thở khiến sách quá nhỏ trên màn lớn; ép bìa về 5:7 rồi scale ngược làm đổi khổ khi mở.
- Sửa mobile theo chiều rộng mà thiếu thử chiều cao thực khi có thanh địa chỉ, PWA, đổi hướng và desktop dọc.
- Tưởng CSS mới đã sửa được viền nhưng chưa kiểm computed style; selector cũ thực tế vẫn thắng.
- Đưa nhiều phông hệ thống vào picker dù trên máy thật chúng có thể đều rơi về cùng một fallback.
- Tích lũy nhiều tệp “final/preview” mà không có một nguồn chuẩn và bản đồ lưu trữ rõ.
- Có test so cả thời gian layoutMs như trạng thái đọc. Thời gian chạy không phải bất biến vị trí; đã loại khỏi so sánh hình học, không nới lỏng kiểm tra giữ mốc chữ.

Không chữa các lỗi trên bằng cách xóa hiệu ứng, bỏ lề, tăng số lựa chọn, thêm nút né lỗi hoặc làm mọi thứ thành một thẻ phẳng.

## Tài liệu và thứ tự đọc

1. `START_HERE.md`, tài liệu này, `KEYV_PROJECT_MEMORY.md`.
2. `references/KeyV-legacy-3.html`: bản phòng đọc HTML đầy đủ mà người dùng coi là mốc trải nghiệm; không chỉ đọc CSS, cần mở dùng.
3. `review/cloud/COMPARE.html`: ảnh gốc có chọn lọc, gồm LaziBook desktop/mobile, bố cục cài đặt cũ và R4. Ảnh LaziBook do người dùng cung cấp; ảnh mobile KeyV là mô phỏng trên Chrome Windows.
4. `review/PHIEN_4_R4.md`, `review/cloud/*metrics.json`, `review/cloud/logs/`.
5. Các kế hoạch cũ `review/PHIEN_4_REVIEW.md`, `review/PHIEN_4_DOT.md` để tra lịch sử, không để kéo công việc trở về 4B.

Video đầy đủ không đưa vào ZIP nhỏ. Bản gốc được giữ trên máy người dùng tại `C:/Users/admin/Videos/Lazibook video screenshot`; máy Cloud không đọc được đường dẫn ấy. Không tuyên bố đã xem video nếu mới xem ảnh. Các ảnh chọn lọc cần thiết đã nằm trong gói.

## Cách làm tiếp trên Cloud

Mục tiêu trước mắt là tiếp tục nghiệm thu và sửa trải nghiệm Phiên 4 từ R4, không tự mở Phiên 5.

Chạy môi trường và build trước, mở cả bản web HTTP và HTML độc lập. Thử tối thiểu: 1440×900, 1707×944, 2560×1600; desktop dọc 900×1440/980×1680; điện thoại 390×670 và 390×844, ngang 844×390. Cỡ cửa sổ CSS không đồng nhất với số pixel ảnh trên máy có zoom/DPR khác; ghi lại khi so sánh.

Mỗi thay đổi trải nghiệm đi theo một vòng nhỏ: đối chiếu HTML cũ/LaziBook → xác định lệch cụ thể → sửa → xem ảnh và thao tác cả hai nền tảng → chạy kiểm tra liên quan → giao HTML và ảnh trước/sau. Đọc nhiều báo cáo mà không nhìn trang thật không hoàn thành vòng này.

Nhìn cả bìa cứng/mềm, mở và đóng lại, trang tên dài, đổi cỡ chữ, ẩn/hiện công cụ, fullscreen, đổi hướng, đọc tiếp. Chú thích, thơ, ảnh và bảng phải còn dùng được. Giữ đúng câu đang đọc qua reflow, không chỉ so phần trăm.

Nếu thấy lỗi tái hiện được thì sửa trong phạm vi, không chỉ ghi rằng “sẽ tiếp tục”. Không tự phát minh thay đổi vị trí/cách dùng để lách vấn đề. Nếu là lựa chọn thẩm mỹ chưa có bằng chứng, đưa phương án cụ thể bằng hình, giữ bản quay lui.

## Môi trường và kiểm chứng

React 18, TypeScript, Vite; Playwright 1.66.0 chốt trong lockfile. Node 24 là môi trường CI. Nguồn trang chủ dùng WebGL riêng; đừng thêm Three.js vì lời nhắc lịch sử nếu chưa có nhu cầu cụ thể.

```sh
bash scripts/setup-codex-cloud.sh
npm test
npm run build
npm run test:browser
npm run test:browser:http
npm run test:pwa
```

Script setup phải chạy ở giai đoạn môi trường còn quyền tải gói/binary. Nếu Chromium bị chặn tải, ghi đúng lỗi và dùng workflow Ubuntu của **commit hiện tại**, không lấy ảnh CI cũ để nhận nghiệm thu mới. Không kết luận “thiếu Chromium” là lỗi mã ứng dụng. Không ép người dùng phải quay về máy Windows để Cloud có thể làm việc.

Snapshot R4 đã đạt trên Windows: 50/50 đơn vị, 113/113 Edge mở HTML, 113/113 Chrome HTTP, 2/2 PWA; không retry. Chưa đồng nghĩa đã chạy Linux hay Android thật. Cloud runner được tăng timeout phù hợp số ca mới; không thêm retry để che lỗi. Không rebuild xóa dist trong khi suite trình duyệt đang chạy, và dùng output khác nhau khi chạy hai transport song song.

## Phạm vi dài hạn chưa triển khai

- Giữ local-first và định hướng đủ dùng miễn phí. Website Vercel là frontend; kho mặc định được lập danh mục để người đọc tải cuốn cần dùng về máy. Drive/local là nguồn hiện có của chủ dự án. Chưa có cam kết quota/chi phí dịch vụ nào được triển khai.
- Định danh/hồ sơ để trải nghiệm sinh động, tiến độ/ghi chú có thể sync về kho do người dùng sở hữu trong tương lai; không mặc định thêm backend trả phí hoặc giả vờ đã có sync.
- Notebook làm sau các chức năng khác. Bỏ hoàn toàn sách nói, TTS, tạo/xuất âm thanh khỏi phạm vi, vẫn giữ trợ năng.
- SPEDIT chỉ là prototype sửa văn convert Trung Quốc; không phải hệ biên tập hiện tại của KeyV. KeyV Editor là dự án/chat tương lai, SPEDIT có thể là một phần. Không lôi bundle SPEDIT vào vòng sửa UI này.

Không đưa token, hồ sơ trình duyệt, dữ liệu đọc thật hoặc video riêng lên GitHub. Kho đang riêng tư; chưa được phép deploy, public hóa hoặc thay đổi thanh toán. Push nhánh bàn giao đã được chủ dự án cho phép.
