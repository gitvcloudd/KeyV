# KeyV | Kế hoạch Phiên 4 · Phòng đọc văn xuôi

13/12/2026 · Bản 1.3 · Mã chính 2.3.9. Nhánh Dot đã có bản thử 4A–4B tại `ceca0488`.

**Đọc kèm [bàn giao thực hiện và nghiệm thu 4A–4F](PHIEN_4_DOT.md).** Tiếp tục trên `dot/keyv-phien-4b-20261213`. Dot ổn định 4A–4B rồi làm 4C, 4D, 4E, 4F. Codex review tổng thể sau 4F. Không tự hợp nhất hoặc triển khai.

**Quyết định sản phẩm.** Loại hoàn toàn sách nói, TTS, tạo và xuất âm thanh khỏi mọi phiên. Giữ hỗ trợ công nghệ trợ năng. Không đưa Notebook hoặc công cụ biên tập vào Phiên 4.

**Mục tiêu nghiệm thu.** Người đọc mở một cuốn nhiều chương, chuyển giữa cuộn và lật, thu hẹp khổ sách, đổi phông, đóng rồi mở lại và vẫn tìm thấy đúng câu. Thử cả khi mất mạng với sách đã có trên máy. Giữ React 18, TypeScript, Vite, IndexedDB và chữ HTML.

**Thứ tự thực hiện.** 4A chuẩn hóa mốc đọc → 4B dàn trang và chỉnh khổ → 4C trình bày nội dung → 4D điều hướng → 4E chuyển động giấy → 4F kiểm thử tổng thể và PWA. Dùng thao tác chuyển trang trực tiếp trong bản thử 4B để kiểm tra nội dung trước khi thêm chuyển động. Sau 4B cần có bản chạy đối chiếu được trên máy tính và điện thoại.

**Giới hạn.** Dùng sách KVB có sẵn hoặc dữ liệu thử nội bộ. Không yêu cầu SPEDIT, KeyV Editor, tài khoản, kho trực tuyến hay triển khai Vercel để bắt đầu. Mục 5 là định hướng cho các phiên sau. Chưa chọn nhà cung cấp hoặc đăng ký dịch vụ.

## 1. Căn cứ và điều chỉnh phạm vi

**Phạm vi biên tập.** Phiên 4 đọc và trình bày dữ liệu KVB, không phụ thuộc công cụ tạo dữ liệu. SPEDIT hiện là nguyên mẫu chuyên chỉnh văn phong truyện Trung Quốc từ bản convert sang văn phong truyện dịch tiếng Việt. Nếu sau này cần công cụ chung để biên tập và chuẩn hóa các loại sách theo KVB, hướng đề xuất là phát triển KeyV Editor và tích hợp SPEDIT như một mô-đun chuyên biệt. Chưa lên lịch phát triển Editor.

Đối chiếu 00_PRODUCT_INSIGHTS_AND_LAZIBOOK_BENCHMARK.md, 01_MASTER_PLAN_BLUEPRINT.md, 02_TECH_SPEC_AND_DATA_SCHEMA.md trong handover_full_2, bản HTML KeyV_v1_Full_Reader_Variant_3, PIVOT_DOCX_EXTRACTED, review/legacy-review-evidence.json và nguồn handover_full/src_react_vite. Dùng quyết định của chủ dự án khi tài liệu cũ khác hiện trạng.

| Hạng mục cũ | Đề xuất |
|---|---|
| Phiên 4 tập trung ProsePaginator và lật giấy mang chữ thật | Giữ làm lõi. Bổ sung chuyển chương, neo trong đoạn và kiểm thử ngoại tuyến để nghiệm thu được cả luồng. |
| CSS nhiều cột, pagedStride, lề 52 px, khoảng cột 104 px | Giữ nhiều cột làm phương án thử đầu. 52/104 là mốc desktop. Tính lại theo không gian thực, cỡ chữ và gáy. |
| Bìa 530 ms trong bản gốc | Giữ bìa 650 ms và ngoại hình 2.3.9. Lật trang ruột có nhịp riêng, mục tiêu 410 ms. |
| Chữ, nền giấy, thơ, chú thích, tìm kiếm và dấu trang | Chia thành các mốc dưới đây. Không bắt mọi điều khiển xuất hiện cùng lúc. |
| PWA để tới Phiên 10 | Đưa kiểm tra cài đặt, tải lại ngoại tuyến và cập nhật an toàn vào cuối Phiên 4. Giữ kiểm thử triển khai diện rộng ở Phiên 10. |
| Nhập sách, truyện tranh, PDF, kho sách, Drive | Giữ lần lượt ở Phiên 5–9. Chuẩn bị hợp đồng dữ liệu trước. Notebook sau các chức năng chính, không thêm TTS hoặc Writer. |

## 2. Rà soát mã nguồn gốc 2.3.9 trước 4A

Bảng dưới ghi nhận vấn đề tại mốc gốc. Đối chiếu thay đổi thực tế trên nhánh Dot trước khi sửa.

| Bằng chứng trong src | Hệ quả | Việc nên làm |
|---|---|---|
| store/LibraryContext.tsx khoảng 347 dòng, chứa hồ sơ, nhập, xuất, kệ, tuỳ chọn và trạng thái đăng nhập mô phỏng | Thêm dàn trang vào đây sẽ ghép hai vòng đời khác nhau | Giữ giao diện thư viện ổn định. Tách thao tác kho sách, nhập và sao lưu khi đụng tới. Giữ trạng thái lật, đo chữ cục bộ trong reader. |
| LibraryContext.tsx tại openDossier gọi getChaptersForBook. db/storageAdapter.ts lấy toàn bộ bản ghi chương | Dựng vài chục nút mục lục vẫn đọc toàn bộ ruột sách | Tách danh mục chương nhẹ gồm khoá, thứ tự, tiêu đề, vai trò, phiên bản, tình trạng tải. Chỉ đọc thân chương theo khoá. Ảo hoá danh sách dài. |
| db/chapterAccess.ts lấy bản ghi đầu của chỉ mục by_bookId khi thiếu khoá, RAM sắp theo chapterIndex | Khoá chuỗi có thể đưa chương 10 lên trước chương 2 | Thống nhất thứ tự theo chỉ mục chương và khoá phụ, thử chương khuyết, khoá không theo số, chương rỗng. Đích được chỉ định bị mất cần báo rõ. |
| LibraryContext.tsx tại saveCatalogBook ghi 5%, reading và số giờ mẫu khi mới lưu hồ sơ | Phát sinh tiến độ giả ngay cả khi chưa có nội dung | Sửa trước thử luồng Phiên 4. Tách đã thêm, đã tải, đã đọc. Sách mới là unread, 0%, không sinh mốc. Không xoá hàng loạt mốc 5% cũ vì có thể là dữ liệu thật. |
| reader/ReaderBody.tsx hiển thị cả chương, quét khối khi lưu. useReadingLayout.ts có Range tạm và caretRangeFromPoint | Mốc lưu chỉ tới đầu khối, đo lại dễ tốn thời gian với chương dài | Dùng cùng bộ ánh xạ chữ cho lưu, chuyển chế độ, chọn chữ và tìm kiếm. Ưu tiên caretPositionFromPoint, dự phòng Range, đo theo đợt. |
| types/keyv.ts có ruby, footnote, id tuỳ chọn. ReaderBody mới hiển thị một phần. BookmarkRecord chỉ nêu chương, nhãn, trích đoạn | Không thể phân biệt hai đoạn giống nhau hoặc quay lại đúng câu | Chuẩn hoá mã khối, tham chiếu chú thích, vai trò chương và đích dấu trang. Tách dữ liệu gốc khỏi cách trình bày. |
| db/bookMutations.ts duy trì completed nếu sách từng hoàn thành | Đọc lại có thể không tạo mốc đọc dở cho lần mới | Chốt quy tắc đọc lại. Đề xuất giữ lịch sử hoàn thành và tạo lượt đọc hiện tại sau khi người đọc thực sự đọc lại. |
| db/storageAdapter.ts xuất bản sao metadata, preferences, progress và bookmarks, không chứa thân chương. ReaderSurface.tsx lưu giấy/cỡ chữ riêng trong localStorage | Khôi phục máy mới thiếu sách và một phần tuỳ chọn | Ghi rõ phạm vi bản sao. Gom tuỳ chọn cần mang theo, tách tệp cục bộ và thông tin thiết bị. Không đưa ảnh lớn, token hay trạng thái đã đăng nhập vào đồng bộ. |
| vercel.json có rewrite về index.html. index.html chưa khai báo manifest, chưa thấy đăng ký service worker | HTML xem thử hoạt động offline chưa chứng minh PWA cài được | Kiểm tra MIME và 404 thật cho manifest, worker, font, dữ liệu và bản cũ sau deploy. |

**350 dòng.** Áp dụng ngưỡng cảnh báo theo [AGENTS.md](../AGENTS.md). Chỉ tách khi có lợi cho việc đọc, kiểm thử hoặc phân chia trách nhiệm. Không tái cấu trúc toàn dự án trước Phiên 4.

## 3. Kiến trúc Phòng đọc

**Lõi độc lập DOM.** Dữ liệu KVB, địa chỉ nội dung, thứ tự chương, quy tắc điều hướng và tiến độ là dữ liệu thuần. React quản lý màn hình. Trình duyệt dàn chữ và đo vùng hiển thị. DOM Range và tọa độ chỉ sống trong phiên đo. Không lưu phần tử, số trang hay pixel làm mốc bền vững. Không phục dựng toàn bộ bằng innerHTML. Vercel phục vụ tệp tĩnh và không đòi hỏi loại bỏ DOM.

**Mốc đọc.** Dùng định danh ấn bản nhất quán, chapterKey, blockId, contentRevision và offset trong văn bản chuẩn của khối. Quy định offset là chỉ số UTF-16 tại ranh giới cụm ký tự, có quy tắc ghép runs, xuống dòng thơ, bỏ số chú thích trang trí và chữ ruby phụ. Không cắt dấu tiếng Việt hoặc emoji. Dùng chỉ số nguồn để ánh xạ kết quả tìm tiếng Việt không dấu. Mốc 2.3.9 thiếu offset quay về đầu khối. Nếu nội dung thay đổi, chỉ khôi phục khi có đối sánh tin cậy. Nếu mơ hồ, giữ mốc cũ và thông báo. Không ghi đè khi xem thử, đang dàn lại hoặc đang lật.

**Đo và dàn trang.** Đo vùng nội dung sau thanh điều khiển, mép an toàn, lề và bóng gáy. Chọn một hoặc hai trang theo bề rộng chữ còn lại, có chế độ tự động và chọn tay khi đủ chỗ. Với hai trang, nếu W là chiều rộng vùng cột sau lề ngoài, G là khoảng giữa cột thì mỗi cột rộng (W − G)/2. Bước một lần chuyển cả cặp là W + G. Kiểm tra bằng vị trí cột thực tế, giữ phần lẻ, không nhân số đã làm tròn. Đếm cột cuối có nội dung, xử lý cặp cuối lẻ. Không dùng chung công thức với cuộn dọc.

**Khi đổi bố cục.** Chụp mốc chữ đang thấy, huỷ thao tác lật chưa chốt, chờ font và kích thước ổn định, đo lại và tìm trang chứa mốc. Gắn số phiên đo để bỏ kết quả cũ. Nếu ảnh chưa tải, dự trù kích thước rồi đo lại khi cần. Khoá bộ nhớ đệm gồm phiên bản chương, vùng chữ, font thực, cỡ, độ đậm, lề, giãn dòng, căn chữ, số cột và phiên bản bộ dàn trang. Không lưu bản đồ trang lên Drive.

**Phương án dự phòng.** Thử CSS nhiều cột trên một chương trước. Nếu trôi trang, cắt khối đặc biệt hoặc không lấy được mặt giấy đúng, giữ nguyên giao diện dữ liệu và chuyển phần chia trang sang đo Range, ngắt theo dòng và khối. Không duy trì hai bộ dàn trang đầy đủ khi chưa có bằng chứng cần thiết. Worker dành cho xử lý dữ liệu và tìm kiếm. Đo chữ vẫn ở luồng giao diện.

### 3.1. Quy tắc đọc và lưu mốc từ 4A

- Giữ luồng Phiên 3. Lần đầu dừng ở bìa và chờ người đọc mở. Đọc tiếp vào thẳng nội dung nếu mốc hợp lệ, kể cả khi làm tròn thành 0%. Chọn mục lục mở đúng đích. Sách thiếu nội dung hoặc bản thử không sinh tiến độ thật.
- Dùng chung một địa chỉ nội dung cho cuộn, lật, dấu trang và kết quả tìm kiếm. Khi đổi khổ hoặc đổi chế độ, trang mới phải chứa vị trí cũ. Khi cuộn, đối chiếu cùng ký tự theo chương, khối và vị trí trong khối trước và sau khi phông, kích thước đã ổn định. Đo khoảng cách từ ký tự đến mép trên vùng đọc bằng Range. Mục tiêu thử từ 4A là độ lệch tối đa một dòng theo chiều cao dòng mới. Khi chạm giới hạn cuộn đầu hoặc cuối chương, ghi khoảng cuộn cho phép và xác minh ký tự vẫn thấy được. Dàn lại không tự tăng tiến độ.
- Tách ba đại lượng. Mốc chữ dùng để khôi phục. Số trang trong chương được tính lại theo bố cục. Phần trăm toàn sách dựa trên vị trí trong thứ tự nội dung, ưu tiên độ dài văn bản chuẩn đã lập chỉ mục. Khi thiếu dữ liệu tổng, chỉ hiện thông tin chắc chắn về chương và trang. Không cần dàn trước toàn sách để tính tiến độ.
- Mục lục hỗ trợ tập, phần và chương. Nút nhóm chỉ mở rộng nếu không có nội dung. Tách thứ tự đọc tuyến tính khỏi cây hiển thị. Sách cũ có mục lục phẳng vẫn đọc được.
- Chụp mốc trước khi gập, chuyển chương, đổi khổ hoặc rời phòng đọc. Chỉ cập nhật mốc sau khi người đọc thực sự di chuyển và đích hiển thị thành công. Khi đọc lại sách đã xong, bảo toàn lịch sử hoàn thành, chỉ tạo lượt đọc mới khi bắt đầu đọc nội dung. Không tự đánh dấu hoàn thành vì đã hết phần tải về.

### 3.2. Khổ sách độc lập cỡ chữ từ 4B

Tham khảo [khảo sát LaziBook Web](LAZIBOOK_WEB_2026-12-13.md). Số đo của LaziBook dùng để so sánh, không cố định khoảng cột của KeyV theo số đo đó.

1. Ở chế độ lật trên màn hình rộng, cho kéo từ hai góc trên. Giữ tâm sách, thay đổi chiều rộng đối xứng, giữ chiều cao khi đủ chỗ. Nhấp đúp trả về tự động. Hỗ trợ phím mũi tên khi tay kéo có tiêu điểm. Màn hình hẹp tự vừa khung, tránh đặt tay kéo lên vùng vuốt trang.
2. Tách khổ giấy, lề trong trang và cỡ chữ. Không phóng toàn quyển bằng CSS scale. Kéo khổ không thay đổi cỡ chữ hay giá trị lề người đọc đã lưu. Giới hạn lề thực tế theo bề rộng còn lại và vùng an toàn của gáy.
3. Khi bắt đầu kéo, giữ mốc chữ, tạm dừng nhận lệnh lật. Trong lúc kéo, cập nhật khung nhẹ theo nhịp vẽ. Khi thả, đo lại bố cục cuối cùng và khôi phục mốc. Escape hoặc mất thao tác kéo thì huỷ thay đổi và trả về bố cục trước đó. Khi xoay màn hình phải huỷ phép đo cũ.
4. Nếu hai trang quá hẹp, chuyển sang một trang. Dùng hai ngưỡng chuyển khác nhau để tránh nhấp nháy khi kéo gần ranh giới. Lưu tỷ lệ khổ theo thiết bị, riêng cho chế độ lật. Giữ lựa chọn cũ khi tạm thu hẹp cửa sổ. Không đồng bộ kích thước desktop sang điện thoại. Lưu khổ trang đơn và trang đôi riêng, kiểm tra hai ngưỡng ngay khi chưa thả tay kéo.
5. Kiểm tra ở 1440 × 900 và 2560 × 1480, kéo từng bên, đổi số cột, đổi phông, nhấp đúp, tải lại và thu về 390 × 844. So vị trí chữ trước và sau, kiểm tra lề gáy, độ sắc nét và tính đối xứng. Ghi tọa độ tâm sách, gáy, hai mép mỗi trang và vùng chữ. So độ rộng hai trang và độ dịch tâm khi kéo hai bên cùng khoảng. Lưu ảnh đối chiếu cùng viewport, DPR, trình duyệt và phông đã tải. Ghi riêng kết quả hình học và đánh giá thị giác về độ sắc nét. Không yêu cầu số trang hiển thị giữ nguyên.

## 4. Các mốc thực hiện và điều kiện qua

| Mốc | Công việc | Điều kiện chuyển tiếp |
|---|---|---|
| 4A · Dữ liệu và mốc | Sửa tiến độ giả, thứ tự chương, tách danh mục, bổ sung offset, đọc tương thích dữ liệu v2. Chỉ nâng phiên bản IndexedDB nếu cần kho hoặc chỉ mục mới. | Nâng cấp không xoá kho. Thử mở DB ở hai tab, chương thiếu, sửa nội dung, mất quyền ghi, đọc lại và thoát nhanh. |
| 4B · Dàn trang và khổ sách | Thử một chương, sau đó nhiều chương. Một trang, hai trang, cuộn dọc, kéo khổ theo mục 3.2, chuyển chế độ và điều hướng đầu/cuối chương. Ngắt ở ranh giới chương, không chèn trang trắng bắt buộc. | Đọc tiến rồi lùi về cùng mốc. So chuỗi vị trí nguồn qua toàn chương để phát hiện chữ thiếu hoặc trùng. Giữ đúng câu sau kéo khổ, xoay và tải lại. |
| 4C · Kiểu chữ và nội dung | Mặc định Trắng dịu #FAFBFD cho người mới, giữ tuỳ chọn cũ. Tách khung sách, đầu/chân trang và hiệu ứng lật. 15 nền giấy độc lập cảnh nền. Cỡ, đậm, font, giãn dòng, lề, căn trái/đều. Lưới 3 × 5 là bố cục chọn font, cho phép nhiều nhóm. Font máy chỉ nạp khi chọn. | Thử font thiếu dấu, tải chậm, font riêng vắng ở máy khác, nền tối và zoom. Hiển thị thơ phương án 1 theo mẫu cũ, giữ khổ và dòng, điều chỉnh dòng dài. Chú thích tại chỗ trả focus về chữ gọi. Không cắt bảng, code hoặc hình quá khổ. |
| 4D · Điều khiển | Thu công cụ khi đọc, giữ mốc khi gọi lại. Mục lục ảo hoá, nhảy chương, tìm kiếm trong sách, dấu trang theo mốc, quay lại kết quả, phím, chạm, vuốt, toàn màn hình nếu hỗ trợ. Chỉ hiện tuỳ chọn hợp chế độ. | Không lật khi bôi đen, chọn chú thích, kéo bảng, dùng thanh trượt hoặc cuộn dọc. Escape đóng lớp trên cùng. Giữ ngữ cảnh thư viện và hồ sơ. Tìm kiếm chỉ rõ phạm vi chương đã tải. |
| 4E · Lật giấy | Lật giấy, trượt hoặc không chuyển động. Dùng hai mặt giấy có nội dung đúng. Từ cặp 2–3 sang 4–5, mặt trước lá lật là 3, mặt sau là 4, nền đích là 5. Đảo ngược khi lật lùi. Tách lớp chuyển động khỏi chữ thật. | Chỉ chốt mốc sau khi lật thành công. Vuốt dở, đổi kích thước, thoát hoặc huỷ không để lại lớp cũ. Kiểm tra 0/25/50/75/100% hai chiều, một/hai trang, cặp lẻ và chuyển chương. Lớp tạm ẩn với trình đọc màn hình, không nhân đôi ID, huỷ khi xong. Tôn trọng giảm chuyển động. |
| 4F · Hiệu năng và PWA tối thiểu | Giới hạn chương đang dựng, nạp trước phần liền kề khi cần, không nhân bản toàn chương mỗi lần lật. So tab thường và standalone. Manifest, icon, HTTPS, worker, font cục bộ, thông báo có bản mới sau khi lưu. | Đóng hẳn ứng dụng rồi bật chế độ máy bay và mở lại sách đã tải. Kiểm tra lần cài đầu, bản cập nhật bị gián đoạn, thiếu dung lượng, dữ liệu cũ, tab khác và phục hồi khi có mạng. |

**Mẫu nghiệm thu.** Tam Thể hiện có một EPUB thật. Bộ cũ từng báo 37 phần được chọn và 55 chú thích, chưa kiểm đếm độc lập. Cần thêm hai tác phẩm thực khác trước khi khẳng định tương thích rộng, ưu tiên truyện tiếng Việt dài kỳ và sách nhiều thơ, bảng, chú thích. Có thể chuẩn bị KVB phục vụ thử nghiệm nội bộ trước Phiên 5. Lập bảng kỳ vọng cho từng ấn bản trước khi chạy, gồm số và thứ tự chương, chú thích, thơ, bảng và các mốc đọc mẫu. Ghi rõ cấu trúc không có trong mẫu hoặc chưa kiểm chứng. Dữ liệu giả 2.400 chương chỉ dùng đo tải. Không đưa EPUB thử vào kho công khai.

**Ma trận tối thiểu.** 320 × 568, 390 × 704, 390 × 844, 844 × 390, ngưỡng 760/761, tablet dọc và ngang, 1440 × 900, 2560 × 1600, zoom 125/150/200%, chữ nhỏ và lớn. Chrome, Edge, Firefox và Android thật khi có. Hồi quy đoạn 34 của 2.3.9, thêm một đoạn dài nhiều màn hình, lần này so cả offset. Đo thời gian mở, dàn lại, khung hình chậm và bộ nhớ sau 100 lần lật. So với mốc đầu trên cùng máy. Không mặc nhiên nhận 60 fps từ tài liệu cũ.

### 4.1. Kiểm thử xuyên suốt và bàn giao

- **Trước 4A.** Chạy lại bản chuẩn 2.3.9 trong hồ sơ thử riêng. Lưu mốc đối chiếu cho đọc tiếp 0%, gập tại đoạn 34 rồi xoay màn hình, thoát giữa chuyển động và quay về đúng hồ sơ. Dùng tests/readerRotation.browser.cjs làm cơ sở kiểm tra thêm offset.
- **Từ 4B.** Dùng nguyên tắc tải theo chương. Đo số chương đang dựng, thời gian dàn lại và bộ nhớ ngay từ bản thử. Với 2.400 chương, kiểm tra mở hồ sơ và nhảy tới cuối mà không đọc toàn bộ thân chương. Tìm kiếm toàn văn được phép quét theo lô có thể huỷ. Ghi số thân chương đã đọc, số chương đang dựng, thời gian dàn lại (ms) và bộ nhớ (MiB, nếu đo được) riêng cho mở hồ sơ và nhảy cuối. So trung vị 5 lần sau một lượt làm nóng với mốc đầu 4B, cùng thiết bị, trình duyệt, dữ liệu, viewport và phông. Ghi commit, số liệu gốc và chênh lệch. Đọc toàn bộ thân chương khi mở hồ sơ hoặc nhảy cuối là lỗi. Chưa đặt ngưỡng thời gian hoặc RAM trước khi có số đo. Không giữ toàn bộ kết quả đo trong RAM.
- **4C–4D.** Kiểm tra lại bố cục 4B sau mỗi thay đổi font, thơ, bảng hoặc chú thích. Gom thiết lập theo Giao diện và Trang. Điều khiển khổ nằm trên sách. Tách thông tin chương, trang và tiến độ toàn sách. Trên màn hình nhỏ, thanh công cụ không che câu đang đọc khi xuất hiện.
- **4E.** Chỉ thêm chuyển động sau khi kiểm chứng thứ tự chữ. So mốc khi lật và khi chuyển trực tiếp. Kiểm tra một lần vuốt chỉ chuyển một lần, bản sao tạm biến mất sau khi lật hoặc huỷ, trang ẩn không ghi tiến độ. Đo cả thiết bị giảm chuyển động.
- **4F.** Thử qua localhost hoặc HTTPS với service worker. Tải lại đường dẫn thẳng vào chương khi mạng chậm, ngoại tuyến, sách chưa tải hoặc chương đã bị xoá. Có đường quay về thư viện nếu không thể mở. Tách bộ nhớ đệm giao diện khỏi sách và mốc cá nhân. Bản HTML mở trực tiếp chỉ để xem thử. Chưa cần phát hành công khai.
- **Mỗi mốc.** Chạy kiểm thử, build và ghi lại kết quả, giới hạn chưa kiểm chứng, thay đổi dữ liệu và cách quay lui trong KEYV_PROJECT_MEMORY.md. Không ghi đè bản ZIP 2.3.9. Phân biệt kiểm thử trên cửa sổ mô phỏng với thiết bị thật.

## 5. Định hướng vận hành miễn phí cho các phiên sau

| Nơi lưu | Vai trò đề xuất | Giới hạn và cách xử lý |
|---|---|---|
| Máy biên tập và Drive chủ kho | Bản gốc riêng, công cụ chuyển đổi chạy cục bộ, chọn sách được phép phân phối | Không nhúng thông tin đăng nhập, thư mục cá nhân hay URL riêng vào bản build. Không cần bật máy sau khi xuất bản. |
| Vercel Hobby | Phục vụ HTML, JS, CSS, font, icon và worker. Dùng tên miền có sẵn, cố định địa chỉ production | Cá nhân hoặc phi thương mại. 100 GB Fast Data Transfer và 10 GB Fast Origin Transfer là hai hạn mức khác nhau. Có khả năng bị tạm dừng. Không dùng hàm Vercel chuyển tiếp từng lượt tải sách. |
| Cloudflare Workers Static Assets Free | Thử một danh mục công khai nhỏ với bìa thu nhỏ và gói KVB nén phục vụ trực tiếp như tài sản tĩnh. Cấu hình CORS cho web KeyV. | 20.000 tệp mỗi phiên bản, mỗi tệp tối đa 25 MiB. Yêu cầu trực tiếp tới tài sản tĩnh miễn phí. Tránh gọi mã Worker cho từng tệp. Kiểm tra điều khoản sử dụng trước khi mở rộng phân phối tệp lớn. |
| R2 Standard tuỳ chọn | Chỉ xem xét khi kho vượt khả năng phục vụ tĩnh hoặc cần cập nhật độc lập | 10 GB-tháng, 1 triệu thao tác A và 10 triệu B mỗi tháng trong mức miễn phí. Egress miễn phí. Phần vượt có giá, cần đăng ký R2. r2.dev dành cho thử nghiệm. Nếu ngân sách tuyệt đối 0 đồng thì chưa bật. |
| Thiết bị độc giả | Cache Storage lưu vỏ ứng dụng, IndexedDB lưu nội dung KVB, tiến độ, dấu trang và hàng đợi đồng bộ. | Tránh lưu trùng tệp nén và dữ liệu đã giải nén nếu không cần. Dùng estimate và xin persist khi hợp lý. Có thể bị từ chối hoặc người dùng xoá dữ liệu. Cho gỡ sách tải về mà giữ mốc. |
| Drive riêng độc giả | Tuỳ chọn OAuth drive.appdata cho mốc, dấu trang, tuỳ chọn phù hợp, ghi chú sau này. Hồ sơ cục bộ dùng được khi chưa liên kết. | Dùng Standard Tier, theo dõi quota chung của dự án OAuth. Gộp thay đổi theo sách. Khi hết hạn xác thực có thể cần thao tác người dùng. Không hứa đồng bộ nền sau khi đóng app. |

**Đường tải.** Mở Khám phá chỉ lấy danh mục và bìa cần xem. Mỗi ấn bản có ID ổn định, revision, dung lượng, danh sách gói và SHA-256. Khi chọn tải, kiểm tra dung lượng rồi tải trực tiếp từ nơi phát hành. Xác minh và giới hạn kích thước giải nén trước khi ghi theo từng lô. Chỉ đánh dấu hoàn tất sau khi đủ gói. Giữ bản cũ nếu cập nhật thất bại. Thử mạng đứt và tải tiếp. Với truyện dài cho tải từng tập hoặc cụm chương. Không tự lấy toàn bộ kho khi cài PWA.

**Ước lượng minh hoạ.** 1.000 cuốn × 2 MB × 10 lượt tải = 20 GB dữ liệu sách, chưa tính bìa và tải lại. Tách nguồn giúp phần này không đi qua Vercel. 1.000 cuốn × 2 tệp cộng danh mục là 2.001 tệp. Nếu mỗi cuốn chia 20 gói cộng bìa thì đã vượt 20.000 tệp. Cần thống kê số cuốn, dung lượng nén, tệp lớn nhất và lượt tải dự kiến trước khi chốt hạ tầng. Không suy ra sức chứa từ số người đăng ký.

**Đồng bộ.** Ghi ngay tại máy, đẩy theo đợt khi còn quyền, thử lại khi mở ứng dụng và trực tuyến. Mỗi thiết bị có mã riêng. Mỗi thay đổi có ID, phiên bản gốc, thời điểm và dấu xoá. Tránh hai máy ghi đè một tệp chung, có thể dùng tệp thay đổi riêng theo thiết bị và điểm kiểm định kỳ. Tự hợp nhất các mục độc lập, giữ cả hai bản ghi chú nếu xung đột. Mốc mới nhất không nhất thiết là phần trăm xa nhất. Khi không xác định được thứ tự, giữ cả hai điểm đọc để chọn. Tách dữ liệu khi đổi tài khoản. Xuất bản sao thủ công vẫn cần thiết. drive.appdata không cho duyệt kho Drive thông thường. Nếu cần chọn sách cá nhân, thiết kế quyền riêng cho thao tác đó ở Phiên 9.

**Ranh giới miễn phí.** Đề xuất ưu tiên không phát sinh hoá đơn. Nếu vượt ngưỡng thì ngừng xuất bản thêm, thu gọn danh mục hoặc tạm dừng tải mới. Đọc ngoại tuyến các sách đã tải vẫn là mục tiêu. Không dùng URL preview làm địa chỉ chính vì dữ liệu web tách theo origin. Chuyển từ file HTML sang web cần xuất/nhập dữ liệu và nạp lại sách. Địa chỉ phát hành ổn định cần chọn trước khi có độc giả.

## 6. Tài liệu dịch vụ đã kiểm tra

- [Điều khoản Vercel, mục Hobby](https://vercel.com/legal/terms) · [Hạn mức](https://vercel.com/docs/plans/hobby) · [Tạm dừng](https://vercel.com/docs/limits/fair-use-guidelines)
- [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Giới hạn](https://developers.cloudflare.com/workers/platform/limits/) · [CORS](https://developers.cloudflare.com/workers/static-assets/headers/) · [Điều khoản CDN](https://www.cloudflare.com/service-specific-terms-application-services/)
- [R2 pricing](https://developers.cloudflare.com/r2/pricing/) · [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/) · [R2 subscription](https://developers.cloudflare.com/r2/get-started/)
- [Drive appDataFolder](https://developers.google.com/workspace/drive/api/guides/appdata) · [Drive API quotas](https://developers.google.com/workspace/drive/api/guides/quotas) · [OAuth trên web](https://developers.google.com/identity/oauth2/web/guides/use-token-model)
- [Cài PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) · [Service worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) · [Lưu trữ](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) · [Đo vị trí chữ](https://developer.mozilla.org/en-US/docs/Web/API/Document/caretPositionFromPoint)

Chưa kiểm kê Drive cá nhân, chưa cấp OAuth, chưa triển khai lên mạng. Kiểm tra lại điều khoản và hạn mức khi bắt đầu phát hành.
