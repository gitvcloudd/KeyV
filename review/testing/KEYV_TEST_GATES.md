# KeyV · Cơ chế kiểm thử theo tầng (20/12/2026)

Mục tiêu: không bắt chủ dự án nghiệm thu lại từng chỉnh sửa nhỏ, không chờ chạy 378 lượt browser để bắt đầu bất kỳ việc độc lập nào. Nghiệm thu thẩm mỹ trên sản phẩm tích hợp; tự động kiểm tra dữ liệu và hành vi từ sớm. Không bỏ qua lỗi, không coi kết quả tự động là duyệt UI.

## Cập nhật ngày 22/12/2026

Quick dùng một worker cho các ca smoke trên từng transport. Danh sách chính xác trong `scripts/ci-smoke.cjs`. Có kiểm tra khôi phục sạch, xung đột mốc, sao lưu dấu trang, trở lại bìa sau tìm kiếm và giữ vị trí tủ ở 430 px. Khi có `[corpus]`, kiểm thêm ba EPUB, MOBI, AZW3 và DOCX. Kết quả tích hợp ở [bàn giao P5](../cloud/KEYV_P5_INTEGRATION.md).

Hai ca còn đỏ trên full 50906754407 (khổ giấy 390×670 và công cụ cảm ứng chuyển chế độ) được đưa thêm vào Quick, giữ nguyên 14 ca cũ. Sau phát hiện ebook dài thực tế, thêm ca 2471 mục spine có TOC, link xa, chú thích xa vào Quick (17 ca/transport).

## Ba tuyến kiểm chứng

| Tuyến | Khi nào | Nội dung | Quyết định |
|---|---|---|---|
| Cục bộ | Mỗi thay đổi mã | `npm test`, `npm run build`, ca browser liên quan nếu có executable | Không chờ cả suite khi sửa nhỏ; kiểm tra build và mốc dữ liệu trước khi push |
| Quick CI | Push lên `codex/keyv-pN`, PR vào main, hoặc chạy tay | Unit, build, 19 ca cốt lõi trên HTML + 19 trên HTTP, 2 ca PWA; kiểm tra selection và trạng thái thật | Mốc phát triển: nếu đỏ, phân loại và sửa blocker, tiếp tục việc độc lập không phụ thuộc lỗi; không gọi xanh nếu chưa xong |
| Full CI | Commit có `[full-ci]` trên nhánh phase, PR vào main, push main, hoặc chạy tay | Toàn bộ suite hiện có, 4 shard, HTML/HTTP và PWA, report và trace | Mốc tích hợp/hoàn tất phase, trước merge/phát hành; không bắt chờ kết quả để làm nghiên cứu/ca độc lập |

Hai workflow là `quick-ci.yml` và `playwright.yml`. Quick mới thay thế quick cũ cùng nhánh; full riêng theo SHA, không bị quick hoặc một SHA tiếp theo hủy. Push bình thường không chạy full. Khi muốn chạy full mà không cần merge, dùng nút Run workflow trên GitHub hoặc commit có `[full-ci]` vào nhánh phase với cập nhật mã/test/config hoặc `START_HERE.md` (chỉ tại mốc có ý nghĩa). Không thay billing hoặc tự deploy. Runner Ubuntu/Chromium, không tự đại diện cho macOS hay điện thoại thật.

## Quick hợp đồng kiểm thử

Danh sách chính xác tại `scripts/ci-smoke.cjs`. 8 ca ban đầu được chọn theo chức năng cốt lõi đã đạt trên cả hai transport của 525505f/run 50650824244: nhập KVB/TXT, EPUB2/3 và đọc offline/TOC/chú thích, lật qua lại desktop, cuộn qua front matter, điện thoại mở sách và đổi chế độ, lọc/tìm kho cá nhân, header/tìm nhanh. 21/12 thêm ca thứ 9 phông nhúng EPUB offline (nạp theo lựa chọn, fallback tệp hỏng) vì tính năng mới phải có gate; không bỏ ca cũ. Bổ sung ca format/tính năng cốt lõi theo từng phase, chỉ thay tên/ca khi có giải thích và kiểm tra không mất độ bao phủ. Không lấy các ca dễ nhất rồi bỏ ca khó; bộ đầy đủ luôn giữ nguyên.

Runner kiểm tra tập `file + title` chính xác trước chạy, cấm zero/missing/duplicate/expected failure hoặc skip. Sau chạy, xác minh mọi ca pass đúng một lần; không retry, không nới timeout. `npm run test:smoke -- --list` và `npm run test:smoke:http -- --list` kiểm kê không cần Chromium. Sau build, chạy `npm run test:smoke`, `npm run test:smoke:http`, `npm run test:pwa` nếu môi trường có browser. Ca theo chức năng có thể chạy bằng `npm run test:browser -- tests/browser/epubP5.spec.cjs` hoặc `npm run test:browser:http -- tests/browser/epubP5.spec.cjs` (thay tệp tương ứng); không bỏ smoke khi push. Không dựng lại dist trong khi suite đang chạy.

## Debt và nguyên tắc chuyển phiên

`regression-baseline.json` đóng băng 57 lỗi HTML và 56 lỗi HTTP đã quan sát tại run 50650824244, không phải allowlist. `ci-report.cjs` tạo GitHub Job Summary theo từng transport/shard, phân biệt tên lỗi đã từng thấy và tên mới; so tên không chứng minh cùng nguyên nhân. Job vẫn đỏ khi có lỗi, skipped/chưa chạy không tính là pass. Không xóa baseline để làm giảm số lỗi, không tự chấp nhận lỗi vì có trong baseline. Báo số ca, SHA, chứng cứ và giới hạn, xử lý từng nguyên nhân. Nếu cần đổi baseline sau khi có mốc được nghiệm thu, giữ lịch sử và lý do.

- Blocker phải xử lý trước khi sử dụng tính năng phụ thuộc: mất file/dữ liệu/mốc, nhập giả thành công, sai định dạng/nội dung, lỗi mở/đọc, crash, bảo mật; không có kết quả smoke là chưa xác minh, không phải pass.
- Lỗi mới cần triage ngay; phân biệt lỗi test, lỗi thực, chậm môi trường và chưa đủ bằng chứng. Không tự kết luận timeout là lỗi máy. Không hạ assertion để lấy kết quả xanh.
- Lỗi ngữ nghĩa hoặc visual không chặn phần phát triển độc lập có thể để backlog, ghi tái hiện, mức độ, phạm vi ảnh hưởng và điều kiện kiểm lại. Không cần người dùng thử HTML từng bước; gom lại một bản tích hợp có chứng cứ để anh thử khi đủ luồng. Chỉ hỏi quyết định ảnh hưởng định hướng/phạm vi hoặc blocker không thể giải quyết bằng chứng hiện có.
- Trước chuyển phase, ghi các gate đã chạy/chưa chạy, lỗi còn lại và phần phụ thuộc được phép triển khai độc lập. Không nhận hoàn thành toàn bộ phase nếu thiếu chức năng mục tiêu hoặc chưa qua gate bắt buộc. Mọi merge/deploy vẫn cần ủy quyền riêng; không đánh đồng quick pass với nghiệm thu phát hành.

## Thực thi đầu tiên

Trên snapshot 04b1364: chọn đúng 8 ca mỗi transport (`--list`), 70/70 unit (gồm 3 ca mới cho harness và báo cáo), chưa launch Chromium cục bộ vì executable vẫn thiếu. Chạy quick workflow theo SHA sau khi push. Run full 50652503887 của 04b1364 vẫn độc lập; không hủy để ưu tiên quick. Tốc độ tuyến quick chỉ là mục tiêu, sẽ đo bằng run thật; không cam kết phút trước khi có số liệu.

### Kết quả Quick đầu tiên

Quick CI đầu tiên trên commit `05fa79f` [run 50653247728](https://github.com/gitvcloudd/KeyV/actions/runs/50653247728) đã hoàn tất khoảng 2 phút 14 giây từ đầu log đến cuối (chưa gồm hàng đợi). Unit 70/70, build, kiểm kê 8 ca/transport, Chromium launch và báo cáo đạt. HTML 7/8, HTTP 8/8, PWA 2/2. Job đỏ đúng vì `bookSequence4g.spec.cjs` ca stable hinge/reverse desktop trên HTML: sau xác nhận hướng và mặt title, `.reader-paper-turn .reader-turn-ink` không xuất hiện trong 6 giây. HTTP đạt, ca từng đạt cả hai trong run 50650824244; chưa kết luận nguyên nhân. Summary ghi `NEW OBSERVATION`, giữ trace và screenshot; không bỏ ca này hoặc tự nới timeout. Cần audit riêng vòng lật giấy, tiếp tục Engine/CSS/font/link không phụ thuộc trong lúc triage. Full 50652503887 vẫn chạy trên SHA 04b1364, không bị quick hủy. Mốc này chỉ thay CI/tài liệu, không thay mã sản phẩm. Không nghiệm thu UI/P5 và không merge/deploy.

### Quick ngày 22/12, trước mở rộng truyện dài

Commit 47df50b, [run 51090478871](https://github.com/gitvcloudd/KeyV/actions/runs/51090478871): unit 99/99, build, HTML 15/16, HTTP 16/16, PWA 2/2, corpus công khai 6/6. Ca đo vật lý R4 390x670 đạt cả hai transport khi bỏ che khuất từ công cụ và lấy mẫu trong canvas. Ca touch lịch sử còn đỏ ở HTML, `gestureModes.spec.cjs` dòng 109: pointerdown, touchstart, pointerup, touchend đều đúng nút Tùy chỉnh đọc, nhưng không có click/mutation/dialog; HTTP đạt. Không xác nhận được vì sao Chromium không phát click; không nới timeout, không retry, không chuyển tap thành click giả, không đổi logic input khi chưa có bằng chứng. Ca tiếp tục bắt buộc trong smoke. Full run 51090479083 trên 47df50b độc lập, chưa chốt. Full và Quick trên SHA có sửa engine truyện dài vẫn cần chạy; không gọi P5 hoàn tất hoặc merge.

### Bổ sung kiểm tra ngày 23/12

Quick giữ 17 ca và thêm hai ca trên mỗi transport. Kiểm tra Aa bằng chuỗi chạm thật có hủy, kéo lệch, mở bảng, trả tiêu điểm và bàn phím. Kiểm tra KVB, Markdown và TXT UTF-16LE có BOM từ thao tác nhập đến văn bản hiện trong vùng nhìn sau tải lại. Bộ private corpus có thêm mốc văn bản từng phần, yêu cầu tạo lại oracle. Không đưa tệp sách thật hoặc văn bản cá nhân vào CI.
