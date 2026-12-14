# KeyV R4 · Thực thi sau đối chiếu LaziBook

15/12/2026 · Nguồn đầu vào `main` tại `fce5d88` · Nhánh `codex/keyv-r4-lazibook-followup` · [PR #4](https://github.com/gitvcloudd/KeyV/pull/4)

## Tái hiện trước khi sửa

- Tam Thể, 1363 × 936. Mở bìa, qua trang tên, tiến một lượt sang trải trang 3–4, đóng các lớp rồi nhấn Esc. Chromium trả về kệ và phần tử phòng đọc biến mất.
- Kiếm Lai, 390 × 760. Trong bản đọc thử, mặt giấy ghi **Chương 223**, thanh dưới ghi **Chương 1**. “Ngõ Nê Bình Mùa Xuân” là trường title. “Chương 223 · Vấn Kiếm Ngàn Dặm” là một khối subhead riêng của dữ liệu mẫu. [Ảnh trước, sau và mục lục](images/lazibook-followup-chapter.jpg).

## Xử lý theo thứ tự bàn giao

1. Esc xử lý hộp thoại, hủy thao tác giấy, thoát toàn màn hình hoặc quay khỏi xem trước kết quả tìm kiếm trước khi đổi trạng thái công cụ. Ở trạng thái đọc thông thường, nhấn Esc hai lần giữ nguyên trải trang. Nút Thoát phòng đọc xử lý việc về kệ hoặc về hồ sơ. F2 vẫn đổi trạng thái công cụ. Browser Back tiếp tục đóng từng lớp.
2. Nhãn giấy, thanh trang và mục lục dùng số chương in khi tiêu đề đã khai báo số đó. Chỉ số thứ tự vẫn dành cho tra cứu, chuyển chương và tính tiến độ. Chỉ chỉnh khối tiêu đề dư của mẫu Kiếm Lai nguyên trạng. Kho cũ được cập nhật một lần trong giao dịch với chỉ mục, không tăng schema. Chương sửa riêng hoặc có revision vẫn giữ nguyên. Ca dữ liệu độc lập dùng Quyển IV, Chương 203 và nguyên văn tiêu đề ở mục lục.
3. Space và Shift+Space chuyển trang khi vùng nội dung phân trang có tiêu điểm. Ô lọc, nút, bảng, đoạn đang chọn và ngữ cảnh hộp thoại giữ hành vi bàn phím tương ứng. Cuộn dọc nhận Space gốc của trình duyệt.
4. Mở trực tiếp Kiếm Lai trên LaziBook ở 1363 × 936, thấy trang tên, Giới thiệu rồi Quyển 1. Phiên bản LaziBook đang thử có hành vi cuộn tiếp chương và ấn bản khác. KeyV giữ lựa chọn khung theo sách và thao tác chuyển chương có chủ đích. Đã thử thứ tự tiến/lùi, kéo giữ, thả, hủy và khung bàn giao giữa trang tên và chương trên KeyV. Ấn bản tổng hợp gồm trang tên/giới thiệu của KeyV và bản ghi mở quyển, chương có phân cấp. Đã nạp EPUB tự tạo có spine gồm bìa, trang tên, giới thiệu, mở quyển và chương. IndexedDB nhận ấn bản EPUB và tạo 0 bản ghi chương. Kiểm thử nội dung có cấu trúc dùng lớp KVB, vì bản hiện tại mới lưu metadata của EPUB thô.
5. Dùng các màn hình 390 × 760, 1363 × 936 và màn ngang thấp để đối chiếu nút, mục lục, tiêu điểm và vùng lọc. Đã thử mục lục nhiều cấp và 1.000 mục, đổi chế độ đọc và theo dõi mốc chữ. Ở 1363 × 936, khung KeyV khoảng 1227 × 777 px khi phân trang và 792 × 880 px khi cuộn. Giữ mặc định và vị trí công cụ hiện hành. Tại 320 × 568, thông báo từ chối toàn màn hình đã được đặt ngoài luồng bố cục của cụm nút. Đo lại và xác nhận nút Trang sau giữ nguyên vị trí. Chưa có phép đo LaziBook ở 980 × 1668 với cấu hình khớp từng thông số hoặc nghiệm thu trên Android thật.

## Hồi quy

Cloud Linux dùng Node 24, Playwright 1.66 và Chromium 158 qua `KEYV_BROWSER_EXECUTABLE` do CDN Chromium 160 không tải được trong Cloud này. Đã cài sạch và build. Bản `d3478ccc9ebb94ce25b801b0` tại `26a91ec` đạt 50/50 unit test, 2/2 PWA, 18/18 HTML và 15/15 HTTP chọn lọc. Cả hai lượt browser không có retry, skip hoặc ca lỗi. Các ca gồm phần sửa mới, khối chữ giữ vị trí khi xoay, cả hai nhánh toàn màn hình, lớp cuộn/mục lục và giữ/hủy kéo. HTML SHA-256 `2b64d19e96d139e1de11b90890073d3b496ccdcb76f02a1375f3ca2716c61867`.

Các lệnh chọn lọc đã chạy từ gốc kho sau build.

```sh
npm test
npm run test:pwa
npm run test:browser -- lazibookHandoff reader239 readerFocus4d pageControls4e titlePull turnContinuity4g -g 'lazibookHandoff|reader239|fullscreen|cancel only|physical title|last folding' --workers=2 --timeout=60000
npm run test:browser:http -- lazibookHandoff reader239 readerFocus4d navigator4g slideGlass -g 'lazibookHandoff|reader239|fullscreen|short keyboard|980' --workers=2 --timeout=60000
```

Ca bố cục trang tên qua mở bìa và lật ngược đạt thêm 1/1 HTML và 1/1 HTTP sau khi đồng hồ giả lập chờ đủ thời gian lật 620 ms và khung hình cuối. Kiểm tra vị trí chữ trước, giữa và sau vẫn giữ nguyên. Lượt HTTP trước chỉnh cảnh báo fullscreen đạt 21/21, gồm `gestureModes`, `bookSequence4g`, `navigator4g` và năm ca bàn giao. [Lượt CI toàn bộ của mã 26a91ec](https://github.com/gitvcloudd/KeyV/actions/runs/49400104055).

Ca xoay và thoát nhanh cần kiểm chương, revision, ID khối và offset từ khoảng nguồn HTML đang trình bày. Bản main gốc trên cùng Chromium đã tái hiện p34 thay cho giả định p35, và pha closing thay cho giả định cover ở ca thoát nhanh. Tách ca lưu sau khi chuyển trang đã hoàn tất khỏi ca hủy lật giấy đang chạy. Kiểm tra flush trước 220 ms vẫn giữ nguyên. HTML đo 155,0 ms và HTTP đo 57,2 ms. Cả hai ca xoay lưu và tải lại đúng `kiem-lai:1 / r / p34 / offset 62`.

Bộ đầy đủ trên [CI của main trước vòng sửa](https://github.com/gitvcloudd/KeyV/actions/runs/49391382051) đã có ca đỏ ở HTML và HTTP. Không suy ra trạng thái xanh toàn bộ từ các ca chọn lọc. Vòng này chưa nghiệm thu thị giác, Android thật, trackpad/phím ảo vật lý hoặc content://.

Mã sản phẩm đã kiểm chứng tại `26a91ec`. Commit tiếp theo trên PR thêm biên bản, ảnh và cập nhật đồng hồ của ca trang tên. Mốc quay lui `fce5d88`. Nhánh bàn giao dành cho rà soát và kiểm thử.

## Phản hồi trên Android

Đầu trang một trang căn phải cụm tên chương và số trang. Cụm này giữ nguyên vị trí khi bật công cụ. Nút mục lục có thể che số trang trong lúc hiện. Trong Cuộn dọc, nút quyển sách dưới nút thoát dẫn từ nội dung về giới thiệu, về bìa rồi mở lại giới thiệu. Trở lại thân sách giữ đúng mốc chữ. Cuộn vẫn nằm trong chương. Kiểm tra trên Chromium Linux bằng `tests/browser/scrollFrontMatter.spec.cjs`. Số trang ở đầu tờ đơn giữ đúng lề phải khi ẩn hoặc hiện công cụ. Ca chuyển bìa xác nhận cùng offset sau khi quay lại. Kiểm nghiệm trên Android tiếp tục với HTML mới.
