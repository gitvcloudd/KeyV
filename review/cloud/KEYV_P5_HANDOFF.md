# KeyV · Bàn giao Phiên 5 · cập nhật 20/12/2026

> Lịch sử. Dùng [điểm bắt đầu hiện hành](../../START_HERE.md) cho trạng thái và quyết định mới nhất.

## 22/12/2026 · Kết quả hồi quy P5 trên codex/keyv-p5

Mã sản phẩm `4eccbee`, kiểm thử `a1fda34`, công cụ đối chiếu và chẩn đoán `35a4fe1`. [Báo cáo từng ca và bằng chứng Drive](../testing/P5_REGRESSION_20261222.md). [Full](https://github.com/gitvcloudd/KeyV/actions/runs/50875499581) đạt 312/384, gồm 156/192 HTML và 156/192 HTTP, còn 63 lượt lỗi có trong lịch sử và 9 ngoài danh sách. So với 2b2a5aa có 49 lượt đạt lại và 12 lượt mới lỗi. Không bỏ ca, không thay baseline.

[Kiểm tra riêng](https://github.com/gitvcloudd/KeyV/actions/runs/50878864977) đạt 24/24 với một worker, bao gồm 16 lượt lỗi ở Full. 56 lượt thuộc 28 kịch bản lịch sử chưa được kiểm tra riêng. [Quick](https://github.com/gitvcloudd/KeyV/actions/runs/50878864957) đạt 97 đơn vị, build, 14 HTML, 14 HTTP, 2 PWA. Chưa đạt nghiệm thu toàn bộ. Ưu tiên kệ di động, vùng an toàn, vị trí số trang, khổ giấy và công cụ đọc. Chưa merge, triển khai hoặc chuyển P6. Các mốc bên dưới lưu để tra cứu.

## 22/12/2026 · P5 tích hợp · nhánh codex/keyv-p5

Mã sản phẩm `4eccbeea707c86add99bcd4b3cad3d1097dd94e2`. [Quick 50870578926](https://github.com/gitvcloudd/KeyV/actions/runs/50870578926) đạt 97 unit, build, 14 HTML, 14 HTTP, 2 PWA và 6 mẫu độc lập đọc ngoại tuyến. Bản HTML `KeyV_P5_4eccbee.html` được lưu riêng cho chủ dự án. [Báo cáo tích hợp](KEYV_P5_INTEGRATION.md) có thông số, phạm vi định dạng, quy trình phục hồi và bằng chứng Drive.

[Full 50868241017](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017) trên bản tích hợp trước hai sửa cuối `2b2a5aa` đạt 275/384, còn 109 lượt lỗi gồm 91 đã có trong danh sách lịch sử và 18 ngoài danh sách. Trên `4eccbee`, Quick đã kiểm lại thành công cả HTML và HTTP cho personalP5 và pagedFrontTools. Chưa chạy lại toàn bộ 384 lượt ở SHA cuối, chưa nghiệm thu phát hành hay thiết bị thật. Xem [sổ hồi quy](../testing/P5_INTEGRATION_REGRESSION.md). Không hạ tiêu chí kiểm tra, xóa nguồn, đổi baseline, merge, deploy hoặc chuyển P6. Trạng thái ghi bên dưới là lịch sử.

## 21/12/2026 · Hạ tầng kiểm thử: Google Drive riêng tư, không phát sinh chi phí

Chủ dự án đã triển khai Apps Script và thiết lập hai GitHub Secrets `KEYV_DRIVE_URL`, `KEYV_DRIVE_TOKEN` (không lưu secret/endpoint vào tài liệu). Mã hạ tầng `c4ad145`: [Quick 50836303511](https://github.com/gitvcloudd/KeyV/actions/runs/50836303511) xác nhận probe chặn token không hợp lệ, upload tệp [85 byte](https://drive.google.com/file/d/1puj03wGM2HZqsYHDJFs4lnDsFj9bxbti/view?usp=drivesdk). Drive connector readback: SHA-256 `8ea31cd45a3a4862eb4de3c1cd37598d315499a37ef5611b69bd7e2ddad2681c` khớp byte gốc, shared=false, chỉ owner. Unit local và CI 88/88, build đạt, HTML 10/10, HTTP 10/10, PWA pass; corpus/full không chạy trong mốc hạ tầng. Lượt Quick kết luận success; Drive evidence success, GitHub Artifact fallback skipped. [Manifest](https://drive.google.com/file/d/1p42n2u-vNUJzRLvSRNP8CHShrbiw5mGk/view) và [gói 1075606 byte](https://drive.google.com/file/d/1BuY7PB1n0qnixdMOxJF2bo8MNEaosdPA/view) được đọc lại qua Drive connector, SHA-256 `f7ca2b1bcebd29d09c7691adffd551476108fed73d6239cfbbcb45a3171a8d35` khớp manifest; tar có 17 entries, đủ reports file/HTTP và pwa.tap. Cả hai file shared=false, owner-only. Chưa xác minh full shard hoặc fallback thật khi Drive hỏng; giới hạn 24 MiB/job vẫn áp dụng.

Quy trình mới: chỉ nhánh P5 tin cậy; probe trước khi gửi; gom báo cáo test thành tar.gz, phần tối đa 3 MiB, tối đa 24 MiB/job; manifest chứa hash và link. Khi Drive lỗi, GitHub Artifact giữ 1 ngày; cả hai lỗi vẫn có Job Summary/log và cảnh báo rõ, không thay trạng thái các bước kiểm thử. Không xóa dữ liệu cũ, không public, không tăng phí. Xem [hướng dẫn lưu bằng chứng](../testing/KEYV_DRIVE_EVIDENCE.md). Không thay mã sản phẩm, không đóng P5.3B, không merge/deploy. Tiếp tục P5.3C từ các blocker định dạng và ledger đã ghi phía dưới.


## 21/12/2026 · Kết quả thực chạy P5.3 B và điểm tiếp tục

[Quick 50730914061](https://github.com/gitvcloudd/KeyV/actions/runs/50730914061), SHA `35770ae`: unit 85/85, build đạt, HTML 10/10, HTTP 10/10, PWA 2/2; corpus 4/5, job đỏ vì KF8 và quota upload artifact. Gutenberg #46 MOBI legacy: 704608 byte, SHA 5304c0c1854dccd6ac3bc36b88514d1682795e9bf3032b1de43a7bf4c5326254; mở đầu và cuối đạt, 854 blocks, 179372 ký tự, hash nguồn và đọc lại offline đạt. Hai EPUB cũ và DOCX độc lập cũng đạt. Gutenberg #46 KF8 (715038 byte, SHA 11ac9e05b4875a7439a93f607ae48b9cdf354f7c0606c10b6492a17012d00cb7) bị từ chối với lỗi “KF8: thiếu cặp offset/length”; fixture tự dựng đạt nhưng không đủ chứng minh tương thích AZW3 thực tế. Không giảm assertion, không fallback mất nội dung. 

Checkpoint P5.3 B, **chưa đóng toàn bộ P5.3**: bước C ưu tiên phân tích tag/value INDX của KF8 thực tế, tái tạo ca tối thiểu độc lập, sửa và chạy lại corpus nguyên vẹn; tiếp theo ma trận tài liệu phức tạp, NCX/link/CSS flow Kindle, DOCX ảnh thực tế và HTML companion assets theo hợp đồng. Gate corpus phải đạt trước khi công bố hỗ trợ KF8. Không dùng sample tự dựng thay corpus độc lập. 4G.1 đạt 4 lần trên A/B và hai transport, nhưng chưa sửa nguyên nhân lật trang; tiếp tục diagnostic khi tái hiện. Full trước P5.3 còn 125/380 đỏ (100 historical, 25 new observations; xem review/testing/P53_REGRESSION_LEDGER.md), chưa có full trên SHA B. Ưu tiên lỗi mất dữ liệu/chặn đọc, rồi lật/anchor/scroll, rồi thẩm mỹ và hiệu năng. CI không thay được kiểm chứng cảm giác UI trên thiết bị thực; ảnh/trace bị quota, không tuyên bố đã nghiệm thu. Không merge/deploy; tiếp tục trên codex/keyv-p5.


## 21/12/2026 · P5.3 mốc B: DOCX ảnh nội tuyến, KF8 bounded reconstruction

[Quick 50730308956](https://github.com/gitvcloudd/KeyV/actions/runs/50730308956) SHA `af038c0`: unit 83/83, build, HTML 10/10, HTTP 10/10, PWA 2/2. 4G.1 đạt cả hai transport, chưa kết luận lỗi lật đã hết. Corpus 3/4: hai EPUB P5.2 đạt; DOCX độc lập (31773 byte, hash fba1c76b66ff30982e5281941ca1111eaeaeb092abb6dfbe1730bed3774f40b6, 2 blocks, 47 chữ, so XML oracle và SHA Blob) đạt. Gutenberg #46 legacy MOBI (704608 byte, hash 5304c0c1854dccd6ac3bc36b88514d1682795e9bf3032b1de43a7bf4c5326254) tạo book nhưng marker cuối không đạt. Chưa nghiệm thu MOBI thực tế và không xem tệp đã nhập là pass. Phát hiện rủi ro thẻ `mbp:pagebreak/>` ở HTML không-void nuốt nội dung nếu bỏ qua cây con; chuẩn hóa marker tự đóng, vẫn duyệt con, thêm fixture đoạn cuối ngay sau marker. Corpus giữ marker, chỉ chuẩn hóa whitespace và không in cả sách vào log; xác minh lại. Artifact quota vẫn chặn.

Mốc B: DOCX nhận một ảnh PNG/JPEG/GIF nội tuyến thông qua relationship nội bộ, giữ chữ trước/sau ảnh, alt; từ chối ảnh ngoài, vị trí nổi, cắt xén và bảng có ảnh. Giữ nguồn byte và không tái tạo bố cục Word. KF8 độc lập version 8 có dựng INDX/TAGX/IDXT skeleton/fragment giới hạn 512 phần, 8192 entries, 16 MiB nội dung, 64 MiB work ghép, kiểm tra offset/varint, FDST flow đầu, bao phủ fragment; không fallback hybrid, DRM, fixed-layout, HUFF/CDIC. Không đem runtime/renderer Foliate vào; tham khảo cấu trúc MIT (blob 20c77a83db677cc01a0549bc8dad073ab7e9f030), lưu license. Tạo fixture KF8 đầy đủ container để check unit/browser, thêm mẫu Gutenberg #46 KF8 từ URL chính thức. Chưa chứng minh tương thích thực tế KF8, không công bố hỗ trợ hoàn chỉnh. HTML/Kindle chỉ chiếu subset nội dung và ảnh raster, chưa giữ NCX/filepos/kindle:pos/CSS flow; cần bổ sung trong P5.3. Unit 85/85 và build local đạt trước bản sửa marker (sẽ chạy lại). Smoke giữ 10 ca/transport và corpus 5 ca; chưa rõ kết quả SHA B. Không merge/deploy.

Full 50728285311 trước P5.3 kết thúc HTML 131/190, HTTP 124/190, 255/380 tổng, 125 fail trong đó 100 historical + 25 new observation; quota cả 4 shard. Xem [ledger](../testing/P53_REGRESSION_LEDGER.md) (đường dẫn từ gốc repo). Không suy ra 25 lỗi đều do P5.3 (run trước P5.3). Ưu tiên dữ liệu/mốc và lật trang theo bằng chứng, không chặn phát triển adapter độc lập.


## 21/12/2026 · P5.3 mốc A: mở rộng adapter và gate nhập nhiều

Đầu nhánh P5.2 `abb56c4`; mốc này triển khai, chưa nghiệm thu browser. HTML/HTM độc lập dùng cây template inert, chiếu chữ/định dạng trực tiếp, tiêu đề, quote, code, bảng đơn giản, ảnh raster data URI; không thực thi mã/CSS/URL. DOCX là subset WordprocessingML transitional thân văn bản: metadata, đoạn/run, heading, table đơn giản; từ chối drawing/ảnh, field, note reference, tracked change, nhóm/nội dung không hiểu. MOBI/PRC/AZW legacy BOOKMOBI (version 2–7, PalmDOC hoặc không nén, UTF-8/Windows-1252, giới hạn, metadata EXTH, ảnh record raster) giữ nguồn và không tái tạo NCX/filepos; từ chối DRM, hybrid, KF8/AZW3, HUFF/CDIC. Không coi AZW3 đã được hỗ trợ. Gói 32 MiB; không thêm dependency, schema hay mạng runtime. Import nhiều khóa chống đợt nhập chồng, cập nhật từng kết quả khi đang nhập, giữ 16 tệp và chống trùng SHA. Không tự bỏ qua tệp hỏng. Còn phải mở rộng KF8, DOCX ảnh/chú thích, HTML asset liên quan, tùy kết quả corpus và phạm vi lộ trình.

Test cục bộ 83/83, build đạt; smoke kiểm kê 10 ca/transport (giữ 9 cũ thêm một mixed batch), corpus 4 ca gồm hai EPUB P5.2 và hai mẫu độc lập mới: Gutenberg #46 Older Kindles và python-docx test.docx (đọc độc lập XML oracle từ file tải thật). Không commit sách nguồn, runner temp, SHA in log; không đổi expected failure/retry. Chờ Actions thực chạy. Nguồn tham chiếu cấu trúc: https://wiki.mobileread.com/wiki/MOBI ; https://learn.microsoft.com/en-us/office/open-xml/word/structure-of-a-wordprocessingml-document ; https://github.com/python-openxml/python-docx/blob/master/tests/test_files/test.docx ; https://www.gutenberg.org/ebooks/46 .

Nợ UI: Full run 50728285311 SHA e165820 đã có shard 1 kết thúc HTML 36/49, HTTP 38/49; các lỗi gồm lật, cảm ứng, anchor, table/scroll, WebGL. Không coi đã giải quyết. Điều tra 4G.1: title face phụ thuộc spread và layout; bổ sung diagnostic khi thiếu h1 (phase, live title, data-blank, page-first, các face/chapter/ink) giữ nguyên assertion; chưa có căn cứ sửa mã lật. Nếu diagnostic chỉ ra nguyên nhân, sửa riêng và chạy hồi quy. Tiếp tục P5.3, không merge/deploy.


## 21/12/2026 · CHỐT P5.2 Engine, sẵn sàng tiếp P5.3 độc lập

[Quick CI 50728834401](https://github.com/gitvcloudd/KeyV/actions/runs/50728834401), SHA `61deef2`: unit 81/81, build/launch, HTML 9/9, HTTP 8/9, PWA 2/2, **corpus 2/2**. Tất cả 4 ca Engine P5 (ingest + 3 EPUB, gồm SVG raster và từ chối SVG phức tạp/URL ngoài, liên kết/mốc/font) qua cả hai transport. Gutenberg #46 đúng hash vòng trước, 4 spine, marker mở ở phần 2 và cuối phần 3; IDPF Moby-Dick đúng hash vòng trước, 144 spine, marker phần 7 và 142. Cả hai qua hash tính lại Blob, metadata, spine/TOC, mở lại ngoại tuyến từ UI. Không nhúng hai sách vào repo. Corpus chạy 1 lần mỗi ca, không retry. Lỗi HTTP duy nhất 4G.1 desktop lật bìa/trang: `.reader-paper-turn .reader-title-page h1` expected 1, got 0 ở dòng 33, có data-direction; HTML đạt. Không sửa/giảm assertion hoặc nhận đã hết lỗi lật. Artifact vẫn không upload được do quota; ảnh/trace không có trên GitHub, log vẫn đọc được. Full regression [50728285311](https://github.com/gitvcloudd/KeyV/actions/runs/50728285311) của `e165820` đang chạy, ít nhất một shard HTML báo đỏ; chưa có kết luận tổng hợp hay phân loại đầy đủ. Full của SHA cuối chưa chạy; không xem Quick là full/UI nghiệm thu.

Kết luận: **hoàn tất phạm vi triển khai và gate Engine P5.2** (KVB/TXT/MD cơ bản, EPUB2/3 reflow theo subset có bằng chứng, bảo toàn nguyên byte, cấu trúc, ảnh raster gồm wrapper SVG đơn, chú thích, TOC, liên kết, CSS ngữ nghĩa, phông nhúng theo sách, offline). Không đồng nghĩa hỗ trợ tất cả EPUB, full Markdown/CSS, SVG vector, DRM/obfuscated, fixed-layout hay đa rendition; giới hạn là chủ ý và cần thông báo. Không xem P5.2 là nghiệm thu phát hành UI. P5.3 được phép bắt đầu công việc độc lập theo chủ trương không chặn vì debt giao diện: MOBI/PRC ebook/AZW/AZW3 không DRM, HTML/DOCX, quy trình import nhiều; lập ma trận format và mẫu độc lập trước, không thêm tuyên bố hỗ trợ nếu chưa pass. Nợ lật desktop và full regression so baseline phải theo dõi ở tích hợp, sửa sớm nếu có lỗi dữ liệu, crash hoặc chặn đọc. Chưa merge, deploy, chưa triển khai P5.3 trong mốc này.


## 21/12/2026 · Corpus vòng 1: Moby-Dick đạt, sửa bìa SVG của Gutenberg

[Quick CI 50728285262](https://github.com/gitvcloudd/KeyV/actions/runs/50728285262), SHA `e165820`: unit/build/launch đạt, HTML 9/9, HTTP 9/9, PWA 2/2, corpus 1/2. IDPF Moby-Dick (1.628.868 byte, SHA-256 `81bc079841a38e91a02a7776d04786a2fc311cfd300064e9fc533ce7c54cf7b4`) nhập 144 spine, đầu chương 7/cuối 142; hash tính lại bản lưu, TOC và đọc ngoại tuyến đạt. Gutenberg #46 (641.217 byte, SHA-256 `8557960c8d5e62e23ebfeedacad8ad0a4ebf8d056c1ad37210b2a528c2a2d6cb`) bị từ chối vì SVG. Cả tải nguồn đều đạt. Artifact vẫn lỗi quota. Full regression [50728285311](https://github.com/gitvcloudd/KeyV/actions/runs/50728285311) đang chạy với SHA trước sửa.

Sửa hẹp: SVG có đúng một image raster nội bộ và title/desc thuần chữ được chuyển thành figure từ tài nguyên gốc; không đưa cây SVG vào DOM, không CSS/mã nội dung, không URL ngoài, fragment, path, ảnh nhiều lớp hay thuộc tính ngoài danh sách cho phép. Giữ nguồn SVG nguyên byte và cảnh báo khác biệt bố cục. Fixture bổ sung wrapper hợp lệ, SVG phức tạp và URL ngoài bị từ chối; test giữ nguyên kiểm tra toàn vẹn, không nới gate. Chờ CI xác minh mẫu Gutenberg và hồi quy mới, chưa chốt P5.2. Không merge/deploy.


## 21/12/2026 · P5.2: gate phông đạt, mở kiểm thử EPUB độc lập

[Quick CI 50725276071](https://github.com/gitvcloudd/KeyV/actions/runs/50725276071), SHA `3774e5d`: unit 81/81, build, launch, HTML 9/9, HTTP 9/9, PWA 2/2 đều đạt. Phông nhúng tải thật và fallback đạt hai transport; job chỉ đỏ ở bước upload artifact do quota, không có ảnh/trace mới. Không tuyên bố hết lỗi UI hoặc toàn bộ EPUB tương thích.

Thêm gate corpus riêng (commit chứa `[corpus]` hoặc manual Quick CI), không làm chậm Quick thông thường. Tải 2 EPUB công khai trực tiếp vào RUNNER_TEMP: [Project Gutenberg #46 (EPUB3)](https://www.gutenberg.org/ebooks/46), [IDPF Moby Dick release 20230704](https://github.com/IDPF/epub3-samples/releases/tag/20230704). Không ghi sách vào repo, không thay thế bằng fixture nếu download lỗi. Hai ca Chromium kiểm tra upload ngoại tuyến, title/author/chapter count, TOC/spine, SHA-256 tính lại từ Blob lưu, các đoạn mở/cuối, reload rồi mở chương đọc thật; không ghi progress trước khi đọc. PG là URL sống, fingerprint được in mỗi lần; IDPF pin release. Kiểm kê đúng 2 ca, chưa chạy browser ở local. Gate độc lập có thể phát hiện cấu trúc EPUB ngoài tập hỗ trợ, cần xem lỗi và phân loại trước khi chốt P5.2. Full CI chạy ở mốc này, nợ hồi quy cũ vẫn được theo dõi. Không merge/deploy; P5.3 chưa triển khai.



## 21/12/2026 · P5.2 chọn phông nhúng EPUB theo sách

[Quick CI 50723688169](https://github.com/gitvcloudd/KeyV/actions/runs/50723688169) của `a0596ba` kết thúc: unit 78/78, build, launch, PWA 2/2; HTTP 8/8, HTML 7/8. Cả ba ca Engine EPUB/ingest (bao gồm MD) đạt trên hai transport. Ca đỏ HTML vẫn là thiếu reader-turn-ink ở test lật desktop 4G.1; HTTP đạt. Artifact quota vẫn chặn ảnh/trace mới; log và summary còn. Không nhận lỗi cũ đã hết hoặc P5 đã nghiệm thu.

Thêm lựa chọn Phông nhúng trong sách trong Tùy chỉnh đọc, chỉ hiện với EPUB có tài nguyên phông manifest hỗ trợ. Mặc định dùng phông KeyV; người đọc chọn một tệp WOFF/WOFF2/TTF/OTF riêng từng sách, ghi preference theo bookId; lựa chọn phông KeyV bỏ override. Không dùng CSS @font-face nguồn, local() hoặc URL; xác nhận SHA nguồn, giới hạn EPUB 32 MiB, phông 2 MiB, WOFF/SFNT khai báo nở tối đa 8 MiB, tối đa 12 lựa chọn, CRC khi đọc ZIP, header phù hợp MIME/extension, FontFace binary để trình duyệt kiểm định. Không nạp trước khi chọn (trừ lựa chọn đã lưu); alias do KeyV tạo, dọn khi đổi/đóng sách; fallback phông thường nếu lỗi. Không hỗ trợ DRM/obfuscated/collection, không ánh xạ nhiều mặt kiểu chữ theo CSS, không bảo đảm độ phủ glyph; giữ source nguyên byte. Chọn phông là override của thân đọc, không phải tái tạo chế bản EPUB. Không đổi schema hoặc thay mặc định.

Unit 81/81, build cục bộ đạt (vẫn cảnh báo chunk JS >500 kB). Bổ sung ca font đọc thực Chromium, dùng Literata từ dependency có OFL kèm trong fixture, phông hỏng fallback, kiểm tra alias, preference, không request URL ngoài. Quick giữ 8 ca cũ và thêm ca thứ 9 trên cả HTML/HTTP, đã kiểm kê đúng 9/transport, không nới assertion/retry. Chromium local vẫn thiếu binary; chưa có kết quả ca mới hoặc ảnh kiểm chứng UI. Chưa merge/deploy.

P5.2 gần cuối phần triển khai: KVB/TXT/MD cơ bản, EPUB reflow, mục lục, hình raster, bảng, ruby, chú thích, CSS ngữ nghĩa, link và giờ phông riêng đã có. Không mở rộng sang tái tạo full CSS/Markdown/DRM/fixed-layout ở mốc này; các giới hạn cần giữ thông báo rõ. Còn xác minh ca phông mới hai transport và mẫu EPUB hợp pháp ngoài fixture tự tạo, điều tra lỗi dữ liệu nếu tái hiện. Sau khi gate Engine đạt có thể tiếp tục P5.3 theo lộ trình (MOBI/PRC/AZW3 không DRM, HTML/DOCX, nhập nhiều), giữ nợ hồi quy/UI để nghiệm thu tích hợp, không tự nhận toàn P5 hoặc merge/deploy.


## 21/12/2026 · P5.2 MD và an toàn khởi tạo kho

[Quick CI 50716902026](https://github.com/gitvcloudd/KeyV/actions/runs/50716902026) của `a3d8737` kết thúc: unit 74/74, build, launch, PWA 2/2; HTML 7/8, HTTP 6/8. Cả hai ca EPUB HTML đạt, gồm mở liên kết riêng ngoài TOC, mốc trước và quay lại, lật giấy desktop cũng đạt hai transport. Hai ca EPUB HTTP dừng ở user_prefs trước nhập, ca ingest HTML timeout đọc chapter sau reload. Chưa đủ bằng chứng xác định nguyên nhân. Upload artifact vẫn đỏ do quota.

Đã khắc phục rủi ro tách kết nối khi init đồng thời (StrictMode): cùng promise đang chạy, chỉ dùng RAM khi IndexedDB không có hoặc bị cấm rõ ràng; lỗi bất thường/quota/version/blocked không tự tạo tủ mới, import trước khi mở kho bị từ chối. Gắn trạng thái durable/RAM và reason vào shell, ghi tên lỗi init; thông báo nhập RAM rõ là tạm thời. Test EPUB/ingest xác minh storage durable trước thao tác và trước đọc lại sau reload, giữ tất cả assertion nguồn/mốc, không tăng timeout/retry. Chưa quy kết lỗi CI cũ đã được sửa, chờ chạy mới.

MD trước đây đi qua TXT, nay có adapter riêng: ATX heading, quote một dòng, code fence đóng đúng, bảo toàn whitespace trong code và source CRLF/UTF-8/UTF-16. Các cú pháp khác (inline/bảng/link/HTML/list, fence chưa đóng) giữ literal có cảnh báo, không thực thi HTML/tải URL. Chưa phải CommonMark đầy đủ, không đổi schema/migration. Ca ingest smoke thêm MD thật bên cạnh KVB và unsupported, kiểm tra chapter đã nhập và mở lại; unit thêm 4 ca (init đồng thời, lỗi DB không fallback giả, MD projection/source, fence chưa đóng). Tổng unit 78/78, build local thành công, kiểm kê 8 ca mỗi transport giữ nguyên. Chromium local thiếu executable; CI mới chưa xác nhận. Chưa merge/deploy/P5.2 nghiệm thu. Việc tiếp theo: kiểm tra CI mới và nhóm lỗi dữ liệu, nghiên cứu font nội bộ và mẫu EPUB có quyền sử dụng; tiếp tục phần không phụ thuộc.

## 21/12/2026 · P5.2 liên kết nội bộ EPUB (bản phát triển)
 
Đã chiếu liên kết chữ nội bộ vào đích `chapterIndex + blockId + offset` đã xác minh trong spine, kể cả fragment không nằm trong TOC (tối đa 4096 liên kết được xét, nguồn nguyên byte giữ nguyên). Các liên kết ngoài hoặc thiếu đích vẫn giữ nhãn, không mở URL; chú thích vẫn ưu tiên popup. Link nội bộ khi bấm vào dùng navigation hiện có, kiểm tra revision/catalog/chapter sống, xem tạm không ghi tiến độ đích, Về câu cũ hoặc Đọc từ đây. Không thay schema IndexedDB. Chưa hỗ trợ link ảnh/bảng, không áp dụng hồi tố cho EPUB đã nhập trước mốc này; link chia nhiều run có thể có nhiều điểm focus. Đã thêm test trường đích hợp lệ/hỏng, đổi đích cùng revision, fixture EPUB 2/3 có đích riêng ngoài TOC, link hỏng/ngoài và ca mở đích/giữ tiến độ/quay về. Unit cục bộ 74/74, build và kiểm kê 8 ca mỗi transport đạt; cần chạy Chromium theo SHA mới. Không nghiệm thu UI khi chưa thấy hành vi thực, chưa merge/deploy. 


Bản CSS `c95e7b3`: [Quick CI 50716438282](https://github.com/gitvcloudd/KeyV/actions/runs/50716438282) kết thúc, unit 73/73, build, launch và PWA 2/2 đạt. HTML 6/8, HTTP 7/8: cả hai ca EPUB HTML đạt, ca EPUB đọc và computed style HTTP đạt; ca EPUB nhập HTTP timeout ở user_prefs trước khi nhập. HTML lật giấy thiếu reader-turn-ink sau hướng/title (tái hiện quick cũ), ingest timeout click Nguồn & Tệp trước nhập. Chưa xác minh nguyên nhân, không nới test. GitHub từ chối upload artifact vì hết storage quota; log và Job Summary còn, screenshot/trace chưa upload được. Không xóa artifact cũ, đổi billing hay public hóa dữ liệu. Giảm tần suất full, tiếp tục phần độc lập và cần giải quyết quota trước nghiệm thu có ảnh.

## 21/12/2026 · P5.2 bảo toàn kiểu chữ EPUB an toàn

Đã thêm `epubStyles.ts`: đọc CSS UTF-8 nội bộ liên kết từ head/manifest và style inline, dùng CSSOM tách rời (không đưa stylesheet nguồn vào DOM). Chỉ chiếu font-weight/font-style, underline/line-through, super/sub/baseline vào trường kiểu chữ có giới hạn; selector đơn giản tag/class/id, cascade theo specificity, thứ tự và important; không tự đổi phông, màu, kích thước, bố cục UI. Chặn tài nguyên ngoài gói, không theo @import/@font-face, giới hạn 256 KiB/sheet, 1 MiB tổng, 512 rule/chapter, 1 triệu so khớp/chapter và giới hạn inline; cảnh báo phần chưa hỗ trợ, giữ nguyên EPUB gốc. Không nhận hỗ trợ toàn CSS/font nhúng. Reader hiển thị kiểu chữ có ngữ nghĩa, xác minh trường dữ liệu và so sánh nguồn cả kiểu chữ, không thêm ký tự vào mốc. EPUB đã nhập trước đó giữ projection cũ, chưa có migration tái nhập.

73/73 unit cục bộ, build thành công, fixture EPUB2/3 bổ sung CSS linked/style/inline, cascade, sup/sub, cô lập CSS giữa chapter, URL ngoài không được request và computed style khi mở offline; chưa có Chromium local, cần Quick CI theo SHA. Mốc full [50652503887](https://github.com/gitvcloudd/KeyV/actions/runs/50652503887) của 04b1364 đã kết thúc: mỗi transport 136/189 đạt, 53 lỗi; EPUB 2 ca đạt hai transport, chapterLinks4f đạt cả hai, gestureModes còn slide/flip và bounds đỏ, ingestP5 HTML timeout đọc lại chapter sau reload (quick 05fa79f ca này đạt cả hai); ghi là vấn đề chưa xác minh nguyên nhân, không hạ assertion hoặc nhận đã sửa. Quick tiếp theo không chờ full mới. P5.2 còn link nội bộ thường, phông nhúng, CSS bố cục phức tạp, mẫu EPUB thực có quyền dùng; chưa nghiệm thu P5.1/P5.2, chưa merge/deploy.

## 20/12/2026 · Quick CI đầu tiên đã chạy xong

Quick CI đầu tiên trên commit `05fa79f` [run 50653247728](https://github.com/gitvcloudd/KeyV/actions/runs/50653247728) đã hoàn tất khoảng 2 phút 14 giây từ đầu log đến cuối (chưa gồm hàng đợi). Unit 70/70, build, kiểm kê 8 ca/transport, Chromium launch và báo cáo đạt. HTML 7/8, HTTP 8/8, PWA 2/2. Job đỏ đúng vì `bookSequence4g.spec.cjs` ca stable hinge/reverse desktop trên HTML: sau xác nhận hướng và mặt title, `.reader-paper-turn .reader-turn-ink` không xuất hiện trong 6 giây. HTTP đạt, ca từng đạt cả hai trong run 50650824244; chưa kết luận nguyên nhân. Summary ghi `NEW OBSERVATION`, giữ trace và screenshot; không bỏ ca này hoặc tự nới timeout. Cần audit riêng vòng lật giấy, tiếp tục Engine/CSS/font/link không phụ thuộc trong lúc triage. Full 50652503887 vẫn chạy trên SHA 04b1364, không bị quick hủy. Mốc này chỉ thay CI/tài liệu, không thay mã sản phẩm. Không nghiệm thu UI/P5 và không merge/deploy.

## 20/12/2026 · Đổi cơ chế kiểm thử: quick mỗi mốc, full ở điểm tích hợp

Chủ dự án muốn giảm thời gian đứng chờ và gom kiểm chứng UI thay vì sửa/nghiệm thu từng phiên. Đã xây [quy trình kiểm thử theo tầng](../testing/KEYV_TEST_GATES.md): unit/build, 8 ca hợp đồng cốt lõi cố định trên mỗi HTML/HTTP + 2 ca PWA trong quick; full 4 shard chỉ chạy mốc `[full-ci]`, PR/main hoặc tay, không hủy full cũ vì quick mới. `ci-smoke` xác minh đúng danh tính và tất cả pass đúng một lần; `ci-report` tạo Job Summary so lỗi lịch sử 57 HTML/56 HTTP của 525505f, không allowlist hay chuyển lỗi thành đạt. Giữ nguyên các assertion và full suite. Các lỗi về mất dữ liệu, mốc, crash, nội dung, bảo mật hoặc phụ thuộc là blocker; phần không phụ thuộc được tiếp tục, ghi debt và đánh giá tích hợp với anh ở mốc đủ tính năng. Chưa merge/deploy.

Kiểm tra cục bộ: danh sách 8 ca mỗi transport và 70/70 unit (gồm harness/report) đạt; môi trường không có Chromium, cần xem quick run theo SHA. Run full 50652503887 của 04b1364 đang chạy độc lập; không coi kết quả cũ là kết quả quick mới. P5.2 còn CSS/font/link/mẫu hợp pháp; kế hoạch P5.3–P9 vẫn giữ, chưa nghiệm thu P5. Không chỉ chờ CI nếu có công việc độc lập.

## 20/12/2026 · P5.2 kiểm chứng EPUB thật và sửa bộ hồi quy

Mã `525505f` đã push đúng nhánh `codex/keyv-p5` sau xác nhận của chủ dự án. [Run 50650824244](https://github.com/gitvcloudd/KeyV/actions/runs/50650824244) hoàn tất bốn shard, mỗi transport 189 ca: HTML 132 đạt/57 lỗi, HTTP 133 đạt/56 lỗi; không có ca bỏ vì global timeout. Unit 66/66, build và PWA 2/2 đạt. Hai ca `epubP5` đạt trên cả HTML offline và HTTP: EPUB2/3 nhập thật, giữ SHA/byte nguồn và spine, nội dung, ảnh/bảng, chú thích, đích mục lục lồng và fragment giữa đoạn sau reload, mục không hợp lệ bị vô hiệu hóa, mở/đóng popup, chọn đúng đích. `ingestP5` KVB/TXT đạt cả hai transport. Đây là bằng chứng Chromium trên Linux, không phải nghiệm thu trực tiếp UI hoặc Android thật, chưa hoàn thành P5.1/P5.2.

So run 50627217531: 7 lỗi cũ không tái hiện và 7 tên lỗi mới (tổng hai transport vẫn 113 lỗi). Lỗi mới gồm HTML bookDefaults (frame flat/physical), lazibookHandoff (timeout), navigation4d 2.400 chương và navigator4g 1.000 dòng trên cả transport (timeout ở tìm kiếm/seed), HTTP pageFaces4e (seed timeout). Chưa quy kết nguyên nhân do CI hoặc bản sửa. Không nới timeout/assertion để làm xanh. Xem biên bản và bảng dưới để phân nhóm log và theo dõi mốc chữ.

Mốc tiếp theo đã sửa giới hạn 4096 mục TOC ngay từ lúc đọc nav/NCX, có fixture quá giới hạn và unit test biên; sửa oracle khôi phục mốc p32 kiểm tra Range grapheme thực trong viewport cả hai trục; cập nhật `gestureModes` phân biệt trang trắng, title, content và lật ngược theo trình tự 4H, giữ kiểm tra cử chỉ/công cụ. Unit cục bộ 67/67, build thành công, syntax/list 11 ca mục tiêu đạt kiểm kê. Chromium của mốc này cần kết quả CI mới theo SHA; chưa xác nhận các ca mới sửa đạt browser. Không merge/deploy, không chuyển P5.3/P6. Tiếp tục CSS/font/link an toàn cho EPUB, mẫu hợp pháp, mốc đọc và các hồi quy còn lại.

## 20/12/2026 · P5.2 tiếp quản, mục lục EPUB có đích chữ

Đầu nhánh trước sửa `5c9c2a9`, main `c2150484` (4H v8); tiếp tục trên codex/keyv-p5. Chromium cục bộ chỉ có wrapper, thiếu /opt/codex/browsers/chromium; dùng Actions, không merge/deploy. Run [50627217531](https://github.com/gitvcloudd/KeyV/actions/runs/50627217531) đã hoàn tất: 188 ca mỗi transport, HTML 132 đạt/56 lỗi, HTTP 131 đạt/57 lỗi, build/unit/PWA đạt. Ca EPUB2/3 đạt HTTP, HTML timeout khi click Nguồn & Tệp trước khi nhập. Run [50627246500](https://github.com/gitvcloudd/KeyV/actions/runs/50627246500) đối chiếu 4H chạy 60 ca mỗi transport, 53 lỗi/7 đạt; 53 tên ca lỗi trùng P5 trong mỗi transport (không chứng minh cùng nguyên nhân). HTML thêm EPUB, pagedTouchPolish và sequoiaV6 tìm kiếm. HTTP thêm sequoiaV6 tìm kiếm, hai ca bảng đọc sequoiaV3 và lật 1 trang. Có giả định cũ về số lượt qua trang trắng/giới thiệu; còn lỗi mốc chữ, viewport và điều hướng phải phân loại riêng, không hạ assertion.

Đã triển khai projection mục lục gốc EPUB2/3 vào Reader: ánh xạ fragment sang blockId và offset UTF-16 theo text đã chuẩn hóa; giữ cây nav/NCX, byte nguồn và thứ tự spine độc lập; đích chưa xác minh hiện không khả dụng, không tự chuyển về đầu chương. Danh sách các phần theo spine vẫn mở được; EPUB nhập ở mốc cũ chưa có projection giữ mục lục spine, chưa tự migration/re-import. Dùng revision nguồn và xác minh liveChapter/matchesLocation sẵn có, không đổi schema IndexedDB. Bổ sung fixture nested TOC, đích inline và đích thiếu, ca mở sách nhập thật và mở/đóng chú thích, điều hướng đúng vị trí sau reload. npm ci thành công, unit 66/66 và build TypeScript/Vite/HTML offline/PWA shell đạt (282 tài nguyên); cảnh báo chunk JS > 500 kB còn tồn tại. Chromium cục bộ chưa có binary. Chờ kết quả Actions theo SHA mã. P5.1/P5.2 chưa nghiệm thu, chưa P5.3/P6. Tiếp theo xác minh fixture, luồng UI và mốc đọc; bổ sung CSS/font/link an toàn và audit mẫu hợp pháp.

### Phân loại hồi quy trước mốc 525505f

Từ log 50627217531, theo dấu hiệu lỗi đầu tiên (không phải nguyên nhân đã xác nhận):

| Nhóm | HTML | HTTP |
|---|---:|---:|
| Expected content, received title | 14 | 14 |
| Mốc chữ, nội dung, lưu trữ | 8 | 8 |
| Trang chủ, tìm kiếm/điều hướng | 4 | 3 |
| EPUB mới (chưa tới nhập) | 1 | 0 |
| Lật trang, công cụ và lỗi khác | 29 | 32 |
| Tổng | 56 | 57 |

P5 giữ trình tự trang trắng/title/giới thiệu của 4H; test cũ phải đi qua từng trạng thái và vẫn xác nhận một thao tác chỉ lật một lá. Không chỉ tăng số lần lật tùy tiện. `chapterLinks4f` trước đây dùng oracle `visibleBlock` chỉ kiểm tra chiều dọc nên có thể chọn p0 nằm ngoài cột đang đọc. Thay riêng hai kiểm tra mốc p32 của liên kết bằng `sourceGlyphVisible`, lấy Range của grapheme đầu ở đúng block p32, bắt buộc glyph thực sự nằm trong viewport theo cả hai trục. Không đổi logic Reader hay yêu cầu khôi phục mốc; kết quả mới phải qua Chromium. `gestureModes` bổ sung kiểm tra riêng `data-blank` trước title cả tiến/lùi ở một cột, giữ kiểm tra folio, hủy cử chỉ và vùng công cụ. Không thay đổi giao diện 4H. Giới hạn 4096 mục TOC được áp dụng ngay trong đọc nav/NCX, trước phép chiếu (và vẫn giữ chặn trong projection); có fixture EPUB quá giới hạn và unit test biên 4096/4097. Build đạt, 67/67 unit cục bộ, các ca Chromium sửa chưa chạy trên SHA mới.


Ngày 19/12/2026, chủ dự án đã chấp nhận 4H Sequoia v8 để chuyển sang P5. Mục tiêu là ghép đủ tính năng trước khi đánh giá toàn cảnh UI. Không coi đây là duyệt phát hành sản phẩm.

## Nguồn chuẩn và trạng thái

| Phạm vi | Trạng thái |
| --- | --- |
| 4H | Kết thúc vòng nghiệm thu riêng; mã v8 ở 91e3372 và biên bản ở 0332212 |
| P5 | Đã nhập thật KVB/TXT và EPUB 2/3 bước đầu; P5.1/P5.2 còn gate browser; P5.3–P5.5 chưa thực hiện |
| Nhánh phát triển | codex/keyv-p5, kế thừa toàn bộ đầu nhánh 4H tại commit chốt |
| main | Đã hợp nhất 4H v8 theo lệnh của chủ dự án; đầu main `c2150484` (mã 4H v8) |
| P6–P9 | Chờ mốc phụ thuộc; P8A Editor trước P8B kho chung |

Kết quả v8 đã có: 54 kiểm thử đơn vị, 31 ca HTML, 15 ca HTTP, 2 ca PWA và kiểm tra trang chủ đạt trên Linux. Chưa có xác nhận toàn bộ kiểm thử trên Windows, macOS hoặc Galaxy A57 thật. Không suy ra đã hết lỗi UI. Xem [v8](KEYV_4H_SEQUOIA_V8.md) để tra bằng chứng, số đo và giới hạn.

## Mốc hiện hành

Xem ghi chú mới nhất ở đầu tệp; [kết quả P5.1 ban đầu](KEYV_P5_1_INGEST.md) chỉ là lịch sử. KVB/TXT đã qua các ca nhập thực trên HTML và HTTP của run 50627217531; còn gate hồi quy, EPUB P5.2 và nghiệm thu UI.

## Phạm vi P5 và nguyên tắc đã duyệt

Theo [lộ trình P5–P9 sửa ngày 20/12/2026](KEYV_ROADMAP_P5_PLUS.md), KVB là chuẩn tối ưu nội bộ, không phải định dạng bắt buộc người dùng chuyển đổi sang. Tách mô hình dữ liệu sách chung khỏi định dạng KVB v1 (.kvb.jsonl), giữ tương thích ngược. Editor Engine tự động bảo toàn trước rồi chuẩn hóa kỹ thuật an toàn, giữ file nguồn và tài nguyên, không sửa văn phong hoặc xóa mục lục nhúng. Không liên kết bắt buộc với Spedit.

P5.1 kiểm kê hiện trạng, regression KVB v1, IndexedDB và hợp đồng adapter; P5.2 Engine nhập thực EPUB/TXT/MD/KVB, giữ ngữ nghĩa và tài nguyên, mục lục đa cấp, chú thích có popup/đi và quay lại, liên kết, ảnh, thơ, bảng, CSS/font; P5.3 mở rộng ebook văn bản (MOBI, PRC ebook, AZW/AZW3 không DRM, HTML, DOCX) và pipeline nhập nhiều; P5.4 tủ cá nhân; P5.5 sao lưu/khôi phục và nghiệm thu. EPUB fixed-layout nhận diện từ P5, hoàn thiện kết xuất P7. P6 lo truyện tranh, P7 PDF và tương thích mở rộng, P8A KeyV Editor riêng để chế bản, P8B kho sách chung, P9 đồng bộ. Không giả vờ hỗ trợ tệp chưa qua mẫu thử.

Việc đầu tiên: đọc `src/types/keyv.ts`, `src/db/storageAdapter.ts`, `src/db/bookMutations.ts`, `src/store/fileIngestActions.ts`, `src/db/parseTextBlocks.ts` và test hiện có. KVB v1 là dữ liệu khối/chương, chưa đủ biểu đạt PDF/CBZ/EPUB phức tạp; đường nhập còn tạo hồ sơ và thông số giả. Khóa regression trên mẫu KVB hợp lệ, 0%, dấu trang, preview, mở lại offline, tệp có hồ sơ thiếu nội dung. Viết hợp đồng adapter và mô hình chung (metadata/nguồn/TOC/tài nguyên/mốc + payload reflow/fixed/image), chọn cách giữ nguyên và tham chiếu nguồn theo hash. Chỉ nâng schema sau khi thử di trú trên bản sao, không xóa dữ liệu thật. Trước khi viết từng adapter, lập kế hoạch kỹ thuật và ca kiểm thử cụ thể; dùng test fail rồi pass, chạy npm test, npm run build, hồi quy browser/HTTP/PWA khi phù hợp. Dùng mẫu có quyền sử dụng; không ghi nội dung riêng vào repo.

Điều kiện nghiệm thu: sách nhập thực đọc được, bảo toàn nội dung, cảnh báo rõ phần không hỗ trợ, mở lại offline; không có tiến độ/số chương giả. Chú thích không làm mất vị trí, mục lục nhúng không bị xóa. Kiểm tra độ mượt/độ phủ, bìa thật, Sequoia 4H, thiết bị desktop/mobile. Không thay số test cho nghiệm thu UI. Hỗ trợ từng định dạng cần có ma trận bằng chứng, chưa cam kết thời điểm phát hành.

## Điều giữ từ 4H

Giữ phong cách Sequoia 15, kệ B và ba khu vực Trang chủ, Kho sách, Nguồn & Tệp. Giữ trải nghiệm sách liên tục, mặc định phân trang/giả lập/lật giấy theo từng sách, công cụ nổi thống nhất, chuyển động popup và hỗ trợ giảm chuyển động. Giữ local-first, IndexedDB v2 và mốc chữ; chỉ nâng schema nếu có căn cứ và kiểm chứng di trú. Đọc thử không làm đổi tiến độ.

Đưa các vấn đề về độ mượt trên thiết bị thật, độ rõ header sáng/tối, cảm giác lật giấy, popup và tương tác cảm ứng vào hồi quy khi tích hợp chức năng mới. Chỉ sửa sớm nếu gây cản trở chức năng, mất dữ liệu hoặc lỗi rõ. Đánh giá thẩm mỹ toàn cảnh cùng chủ dự án trên bản tích hợp. Không làm lại giao diện từ đầu.

Sau mỗi phần cập nhật START_HERE.md và KEYV_PROJECT_MEMORY.md, ghi kết quả thực tế, môi trường và việc còn lại. Không tự merge main hay deploy.
