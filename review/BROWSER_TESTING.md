> Quy trình hiện hành ở [kiểm thử theo tầng](testing/KEYV_TEST_GATES.md). Xem [bàn giao kỹ thuật](../CLOUD_HANDOFF.md) cho mốc F2. Những kết quả dưới đây gắn với phiên ghi trong từng mục.

## 20/12/2026 · P5.1 hồi quy Chromium thật; P5.2 nền ZIP EPUB

> **Cập nhật 20/12/2026:** Quy trình CI hiện hành dùng [ba tuyến kiểm thử](testing/KEYV_TEST_GATES.md). Push phase chạy Quick CI, full ở mốc `[full-ci]`, PR/main hoặc chạy tay. Các ghi chú workflow cũ bên dưới là lịch sử khi còn full mỗi push; không dùng để ngăn tiến độ phần độc lập.

Run [50576759744](https://github.com/gitvcloudd/KeyV/actions/runs/50576759744) đã hoàn tất: Chromium install/launch, unit 60/60, build và PWA đạt. HTML 52 đạt, 24 lỗi, 111 chưa chạy; HTTP 57 đạt, 26 lỗi, 104 chưa chạy (mỗi bộ 187 ca, hết 600s). Không coi lỗi tất cả là do môi trường: có nhóm chuyển bìa/title vào content, mốc chữ, WebGL, mobile-home, backup/bookmark; cần đối chiếu 4H v8 cùng điều kiện trước khi phân loại lỗi cũ/mới. Ca P5 riêng dừng trước nhập do tên truy cập nút Nguồn & Tệp. Sửa aria-label ổn định, tách tên tệp khỏi message trong kết quả nhập, test dùng tên rõ và kiểm tra đã đến trang. Không đổi UX phòng đọc hoặc nới assertion. Chưa xác nhận sửa đã đạt browser.

CI chia 4 shard không fail-fast, mỗi shard chạy file/HTTP, PWA chỉ shard 1, artifact riêng, không retry, vẫn giới hạn 600s từng shard. Dùng runner Ubuntu hiện có (tiêu thụ hạn mức Actions kho riêng tư), không đổi billing, không merge/deploy. Mã commit `65751b9`, run mới [50607592418](https://github.com/gitvcloudd/KeyV/actions/runs/50607592418) cần đọc kết quả đủ bốn job trước khi kết luận.

Đã bắt đầu P5.2 độc lập: `src/engine/epubArchive.ts` đọc ZIP store/deflate-raw trong bộ nhớ, giới hạn 4096 entry, 32 MiB/entry, 128 MiB tổng, kiểm tra central/local header, CRC32, kích thước, path traversal, trùng/overlap, mã hóa và ZIP64 không hỗ trợ. Không giải nén đĩa hoặc tải tài nguyên mạng. Ba unit test tự tạo ZIP, CRC lỗi, kích thước khai báo sai, tên và tệp hỏng; tổng local 63/63 và build thành công trên snapshot đã đối chiếu các tệp sửa. Chưa đăng ký EPUB adapter; importer vẫn báo chưa hỗ trợ. Tiếp theo: container.xml, OPF/spine/nav/NCX, XHTML ngữ nghĩa, tài nguyên/chú thích, giới hạn an toàn XML và fixture browser; tiếp tục xử lý gate P5.1 song song. Chưa nghiệm thu P5.1/P5.2 hoặc Android thật, chưa chuyển P6. Cloud Browser cần đường truy cập bản dựng riêng tư hợp lệ, không public deploy chỉ để test.

## 20/12/2026 · Giải pháp kiểm thử browser khi Cloud thiếu Chromium

Đã điều tra lại: `/usr/bin/chromium` chỉ còn wrapper; `/usr/lib/chromium` trỏ tới `/opt/codex/browsers/chromium` nhưng binary không tồn tại. Tải Playwright Chromium từ CDN trước đó trả 403. Chrome của giao diện thao tác trình duyệt là môi trường khác, không chứng minh Chromium CLI sẵn sàng. Không tắt TLS/proxy, không thử lách giới hạn mạng, không tải binary không rõ nguồn.

Đã sửa [workflow](../.github/workflows/playwright.yml) trên nhánh P5 tại commit `73ebc6d`: push thay đổi mã/test/config lên main hoặc nhánh chuẩn `codex/keyv-p5`, `codex/keyv-p6` ... `codex/keyv-p99` tự kích hoạt GitHub-hosted Ubuntu 24.04, Node 24 và Chromium đúng phiên bản khóa trong repo; nhánh staging có hậu tố không kích hoạt theo push filter. PR vào main và chạy tay vẫn giữ. Không thêm runner trả phí, không đổi billing, không merge/deploy. Lưu ý kho private tiêu thụ hạn mức Actions sẵn có; chủ kho quản lý stop-usage budget nếu muốn giới hạn cứng. Run đầu tiên [50576759744](https://github.com/gitvcloudd/KeyV/actions/runs/50576759744) đã được GitHub nhận và đang chạy khi ghi kế hoạch; chỉ báo đạt sau khi xem kết quả tương ứng.

Quy trình bắt buộc cho mỗi mốc:

1. Chạy `npm run test:browser:check` trong checkout thật sau `npm ci`; nếu có binary hệ thống được cấp đúng thì dùng `KEYV_BROWSER_EXECUTABLE` và kiểm tra launch. Không lấy lệnh which làm bằng chứng.
2. Nếu không launch được và mạng không cho cài, chuyển ngay sang CI đã có, không mất nhiều vòng cài lại. Chạy unit/build local; push mã đã review lên nhánh phase cuối (tích hợp staging bằng fast-forward khi cần). CI chạy npm ci, cài Chromium + deps, smoke launch, unit/build, file, HTTP và PWA. Chờ job theo đúng SHA và đọc kết quả, artifact trace/ảnh riêng tư; không coi trạng thái queued/in_progress là đạt và không retry để che lỗi.
3. Cloud có thể kiểm thử cục bộ nếu môi trường Codex được chủ quản cấu hình/publish bằng setup script đã có. Không phụ thuộc cấu hình đó để nghiệm thu vì môi trường ChatGPT hiện tại không cấp quyền tạo/publish environment. CI là tuyến dự phòng độc lập; review UI và kiểm tra Windows/A57 thật vẫn cần riêng.

# R4 · kiểm thử hiện hành

R4 có 50 đơn vị, 113 ca Playwright cho mỗi transport và 2 PWA. Mặc định Cloud dùng Chromium chốt trong lockfile, 2 workers trong CI, global timeout 10 phút mỗi transport; job Actions tối đa 25 phút. Không retry. Đọc CLOUD_HANDOFF.md ở gốc trước phần lịch sử bên dưới. Số 6 ca/điểm bắt đầu 2.3.9 trong tài liệu cũ không còn là trạng thái dự án.

# Kiểm thử trình duyệt KeyV 2.3.9

Cơ chế dùng chung cho Cloud Linux, GitHub Actions Ubuntu và Windows. Chỉ thay hạ tầng kiểm thử; chưa triển khai 4A. Nguồn sản phẩm đối chiếu: commit 6fec9d8350e5fbe937d3c8b940081be4ef9aae9a.

## Cài và chạy

Node 24 LTS, npm, Ubuntu 24.04 hoặc Windows có Chrome/Edge. Phiên bản @playwright/test được chốt chính xác trong package.json và lockfile. Không dùng Playwright toàn cục hay KEYV_PLAYWRIGHT từ phiên trước.

```sh
npm ci
npm run test:browser:install
npm run test:browser:check
npm test
npm run build
npm run test:browser
npm run test:browser:http
```

Lệnh install tải Chromium đi kèm đúng phiên bản Playwright và cài thư viện hệ thống Linux. Cần quyền cài gói hệ điều hành ở giai đoạn thiết lập. Không cần Chrome/Edge hoặc máy Windows cho luồng mặc định. check phải mở được một trang thử, không chỉ kiểm tra sự tồn tại của launcher.

Mặc định test:browser chỉ chọn project chromium, mở dist/KeyV-preview.html. Sau nạp fixture, ngắt mạng trình duyệt; các lần tải lại tiếp theo phải hoạt động ngoại tuyến. test:browser:http dùng dist/index.html qua Vite preview trên 127.0.0.1:4173; runner tự khởi động và dừng server, không dùng server cũ. Chạy build trước cả hai lệnh. Đây chưa phải kiểm thử PWA.

Chọn trình duyệt đã cài trên Windows:

```sh
npx playwright test --project=chrome
npx playwright test --project=msedge
node tests/readerRotation.browser.cjs msedge --reopen
node tests/readerRotation.browser.cjs chrome --reduce
```

Hai lệnh cuối tương thích tài liệu 2.3.9, nay gọi Playwright Test cục bộ. Có thể thêm --headed hoặc --list. Để dùng HTTP với Chrome/Edge, đặt KEYV_TEST_TRANSPORT=http trong môi trường rồi chạy npx playwright test --project=chrome hoặc msedge. PowerShell dùng $env:KEYV_TEST_TRANSPORT='http', Bash dùng export KEYV_TEST_TRANSPORT=http. Xoá biến khi trở về file.

KEYV_BROWSER_EXECUTABLE là đường dẫn tuỳ chọn cho binary Chromium đã cài, chỉ áp dụng project chromium. Phải chạy test:browser:check sau khi đặt; không trỏ tới launcher thiếu binary. Ưu tiên browser do bản Playwright đã chốt tải về.

## Phạm vi và bằng chứng

Mỗi ca dùng browser context mới, IndexedDB riêng trong hồ sơ thử tạm và dữ liệu 70 đoạn tự tạo. Không nối vào hồ sơ Windows hay dữ liệu người đọc. Không sửa dữ liệu sản phẩm để làm test qua.

Sáu ca gồm gập/xoay/mở lại tại p34; giảm chuyển động rồi gập/xoay/thoát/tải lại; lưu khi thoát nhanh trước debounce; vào chương và quay lại đúng hồ sơ/tiêu điểm; lần đầu dừng ở bìa; bản đọc thử giữ nguyên tiến độ thật. Hai ca xoay kiểm tra đọc tiếp p32 tại 0% trước khi di chuyển đến p34. pageerror làm ca thất bại. Ca quick-exit đính kèm exit-timing. Từ phím ArrowRight, lần phát keyv:flush-reader đầu phải xảy ra trước 220 ms và data-phase tại sự kiện Escape phải là closing. Đọc thêm escapeMs để phân biệt thời điểm thoát với lúc yêu cầu lưu. Sau khi tải lại phải thấy p34.

Ảnh PNG được lưu cả khi thành công tại các bước chính và khi thất bại. Chỉ giữ trace nếu thất bại, không quay video. Báo cáo HTML ở playwright-report/file hoặc http; JSON và ảnh ở test-results/file hoặc http. Đọc kết quả và trace để phân biệt lỗi sản phẩm, giả định test và thiếu browser. Các thư mục sinh ra được gitignore.

```sh
npx playwright show-report playwright-report/file
npx playwright show-trace path/to/trace.zip
```

Ảnh ở đây là bằng chứng thao tác, chưa là bộ so ảnh pixel hoặc nghiệm thu thị giác. Chrome/Edge Windows được hỗ trợ nhưng chỉ tính đạt khi đã thực chạy. Chromium với viewport điện thoại chưa thay Android thật.

## Codex Cloud Environment có thể tái sử dụng

Theo hướng dẫn OpenAI, môi trường Cloud có thể cài Playwright, browser binaries và thư viện hệ điều hành ở bước thiết lập, rồi publish để phiên sau dùng lại filesystem đã chuẩn bị. Đây là cấu hình đề xuất đã đưa vào kho, không phải thông báo rằng môi trường đang dùng đã được publish.

Trong Settings > Codex Cloud > Environments, tạo hoặc sửa môi trường cho gitvcloudd/KeyV, dùng Ubuntu 24.04 và Node 24. Install script chạy từ thư mục dự án:

```sh
bash scripts/setup-codex-cloud.sh
```

Script fail ngay nếu thiếu quyền, mạng hoặc browser không khởi động. Ở cơ chế Cloud cũ, dùng script này làm setup/maintenance script khi cần cập nhật lockfile/browser. Không tắt lỗi để coi cache thiếu Chromium là sẵn sàng. Sau thay đổi phiên bản Playwright, cài lại browser phù hợp rồi kiểm tra launch, save và republish môi trường. Không cần secrets hoặc máy Windows.

Quyền mạng và cài gói do môi trường/workspace quản lý. Cần registry.npmjs.org, CDN Playwright và các đích chuyển hướng thực tế được phép, cùng kho gói Ubuntu cho --with-deps. Các đích cần xem xét gồm cdn.playwright.dev, playwright.download.prss.microsoft.com và storage.googleapis.com; xác minh từ log tải của phiên bản đã chốt. Chỉ thêm phạm vi cần thiết theo quản trị môi trường, không vượt chính sách hiện có.

Phiên Cloud hiện tại cài npm được nhưng không có Chromium. --with-deps dừng ở bước chuyển root; tải browser riêng bị CDN trả 403. Không có công cụ thay đổi/publish cấu hình môi trường trong phiên này. Do vậy CI Ubuntu là tuyến kiểm chứng độc lập; Cloud tiếp theo có thể đọc hướng dẫn này để thiết lập môi trường được cấp quyền đúng.

## GitHub Actions

.github/workflows/playwright.yml dùng một job ubuntu-24.04 và Node 24. Chạy npm ci, cài Chromium kèm dependencies, check launch, 12 unit tests, build, rồi cả hai transport. Một worker, không retry tự động, mỗi bộ có global timeout 3 phút; cả job tối đa 12 phút. HTTP vẫn chạy nếu bộ file thất bại, nhưng không chạy nếu build/install chưa tới bước file.

Workflow chạy khi PR vào main hoặc push main có thay đổi liên quan mã/test/config. PR chỉ chứa tài liệu không chạy; với PR hỗn hợp, GitHub xét toàn bộ diff của PR nên push chỉ sửa tài liệu vẫn có thể chạy lại. Commit chốt biên bản sau lượt CI đạt dùng [skip ci] để tránh chạy lặp chỉ vì ghi kết quả; không dùng cho thay đổi mã/test/config. Cách này có thể để check của head ở Pending nếu kho bật required checks; khi đó bỏ skip và chạy lại theo quy tắc kho. Có workflow_dispatch để chạy tay sau khi workflow hiện diện trên nhánh mặc định. Khi kiểm tra PR, mở tab Actions/checks của PR. Concurrency huỷ lần cũ cùng nhánh/PR; không chạy lịch định kỳ hoặc matrix Windows.

Artifact keyv-browser-RUN_ID-ATTEMPT gồm ảnh, JSON, HTML và trace thất bại, giữ 3 ngày, nén mức 9; tải trong trang workflow run sau khi đăng nhập kho riêng. Không upload dist, node_modules hoặc EPUB. Nội dung trace có thể bao gồm dữ liệu ứng dụng, nên giữ artifact trong kho riêng, không phát hành report công khai.

Chỉ dùng runner Linux tiêu chuẩn và quyền contents:read, không deploy, không bật dịch vụ trả phí. Kho riêng sử dụng hạn mức compute/storage đi kèm tài khoản; không thể bảo đảm chi phí 0 khi chưa biết hạn mức còn lại và ngân sách tài khoản. Để cứng giới hạn 0 đồng, chủ tài khoản đặt ngân sách Actions với Stop usage when budget limit is reached; phiên này không đổi billing hoặc tăng ngân sách. Không công khai kho để lấy miễn phí.

## Tài liệu chính thức đã đối chiếu

- https://playwright.dev/docs/ci
- https://playwright.dev/docs/browsers
- https://learn.chatgpt.com/docs/environments/cloud-environments
- https://learn.chatgpt.com/docs/environments/cloud-environment
- https://docs.github.com/en/actions/concepts/billing-and-usage

Mốc hiện hành trên `main` sau PR #1 và #2 là [CI Ubuntu 90336e7](https://github.com/gitvcloudd/KeyV/actions/runs/49025628604), đạt 24/24 lượt với kiểm tra thời gian thoát nhanh ở cả hai chế độ. Xem [biên bản](BROWSER_239_VERIFICATION.md).

Mốc trước khi hợp nhất thuộc PR #1. Workflow 49024149977 đạt 12 unit tests và 6 ca browser cho mỗi transport, không retry; artifact ảnh/báo cáo đã được xác nhận. KEYV_PROJECT_MEMORY.md ghi mốc tương ứng. Chưa bắt đầu Phiên 4A.


## Bổ sung ở Phiên 4G

Sau build, chạy `npm run test:pwa` riêng với Chromium. Hai ca dùng loopback trên cổng tạm và hồ sơ thử riêng: cập nhật lỗi/cập nhật hợp lệ/khởi động lạnh, và mở chương OLED ngoại tuyến khi hệ điều hành đang sáng. Chạy rồi báo riêng HTML trực tiếp, HTTP và PWA. Nếu nhóm dài hết giới hạn chung khi Cloud chịu tải, chia nhóm và kiểm kê từng ca còn thiếu; để nguyên điều kiện của từng ca. Không diễn giải một lần hết giờ chung thành lỗi sản phẩm hay thay phép đo bìa bằng ngưỡng mềm hơn.

Workflow hiện chạy PWA nếu build thành công và kích hoạt cả khi đổi tệp trong `public/`. Quyền vẫn là `contents: read`; không deploy từ workflow. Thời lượng GitHub Actions của 4G chưa được kiểm bởi Dot. Biên bản PHIEN_4G_VERIFICATION.md không có trong cây hiện tại.
