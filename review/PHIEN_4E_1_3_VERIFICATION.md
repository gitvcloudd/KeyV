# KeyV · Phiên 4E · Chuyển động bìa và lật giấy

13/12/2026. Tiếp tục từ `f7a7dba` của Phiên 4D trên nhánh `dot/keyv-phien-4b-20261213` theo [kế hoạch 1.3](PHIEN_4_DOT.md#4e--chuyển-động). Không thêm PWA/4F, không sửa tìm kiếm hoặc bộ nhập, không đưa tài sản LaziBook vào KeyV.

## Trải nghiệm

- Giữ **Cuộn dọc** làm mặc định. Khi vào **Phân trang**, **Aa → Trang → Hiệu ứng chuyển trang** có **Lật giấy**, **Trượt**, **Không chuyển động**. Lật giấy là lựa chọn ban đầu của chế độ phân trang. Chọn hiệu ứng được nhớ riêng, không đổi kiểu bìa, khung, cỡ chữ, chế độ hoặc mốc. Hệ thống giảm chuyển động được ưu tiên hơn lựa chọn hiệu ứng, không ghi đè sở thích.
- Bìa cứng xoay nguyên tấm, bìa mềm cong nhẹ; nhịp bìa vẫn 650 ms. Không thêm nút mở tức thì. Không chốt mở/gập sớm do sự kiện resize trùng lặp hoặc thay đổi riêng chiều cao từ thanh trình duyệt. Khi đổi thật vùng bố cục hoặc bật giảm chuyển động trong lúc đang xem, dọn chuyển tiếp có kiểm soát.
- Lật ruột có nhịp khoảng 410 ms từ thao tác rời, hoặc đi cùng tay khi kéo và kết nốt đoạn còn lại khi thả. Một hoặc hai mặt hiển thị **chữ thật**. Cặp 2–3 → 4–5 cho nhìn đúng mặt trước 3, mặt sau 4 và nền 5; lùi đảo đúng. Nền không trượt trong chế độ Lật giấy, bóng bám mép nếp, mặt sau chỉ mờ khi đang biến dạng. Cặp lẻ giữ đúng phần trống, biên chương chuẩn bị đúng chương liền kề, không ép mở sau trang thiếu. Trượt là lựa chọn riêng; Không chuyển động vẫn dùng đúng trình dàn trang và mốc.
- Chạm cạnh, phím và vuốt vẫn chỉ thực hiện một lượt. Lề trắng kéo được mà không chọn nhầm chữ; kéo chọn chữ, bảng, chú thích và cuộn dọc vẫn hoạt động đúng chức năng. Cuộn ngang trong bản sao của bảng không phát sinh hủy nhầm. Kéo dở/thả quay lại, đổi ý, hủy, đổi khổ/xoay, Back/Escape và thoát không để mặt giả trên màn hình. Mô phỏng viewport không thay cho đường chạy Android thật.
- Lớp chữ tạm tách khỏi vùng đọc trực tiếp, ẩn với trợ năng, không cho tương tác và không nhân ID. Lúc đổi chương, chỉ đo lân cận để lấy mặt cần; không dàn trước cả sách. Chỉ lưu mốc khi chuyển thật và đích qua kiểm tra; cập nhật nguồn/revision không rõ thì giữ mốc, hiển thị lỗi và bỏ mặt tạm. Xem kết quả tìm và đọc thử không có quyền tạo tiến độ mới khi chỉ diễn ra chuyển động.

## Nghiệm thu

Cài sạch bằng npm ci, build production và Chromium launch đạt trên Dot Cloud Linux, Node 24.24.0, Playwright 1.66.0, Chromium 151.0.7922.34. **167 ca đã xác minh trên đúng SHA**: 39 unit, 64 file ngoại tuyến, 64 localhost HTTP. Ở hai lượt đầy đủ ban đầu, mỗi lượt 63/64 đạt; cùng một phép thử kéo chậm đọc trạng thái 42% ngay sau khi CDP trả về. Trace và ảnh lỗi cho thấy nếp giấy đã đến đúng 70% 44,5 ms sau phép đọc trong lượt file, không có thao tác bổ sung, vẫn trang cũ trước khi thả; ảnh HTTP cũng cho thấy nếp đã đến đích đó. Chỉ đồng bộ fixture với sự kiện pointermove thật, rồi đọc DOM với nguyên điều kiện, dung sai, giới hạn chờ và không retry tự động. Ca đó chạy lại có chủ đích đạt 1/1 mỗi đường file và HTTP; app giữ nguyên SHA. Không coi đây là một lượt full đều xanh; không cộng các vòng nghiệm thu riêng vào 167.

Hai nghiệm thu độc lập trên đúng SHA: lane lá đã chạy qua 84 lượt CDP vuốt ở cả hai chiều (62 lật, 22 trượt, 16 qua biên chương), kiểm năm mốc 0/25/50/75/100%, đối chiếu chữ thật 252 khung giữa gồm 774 mặt. 72 đích có chữ ghi đúng một lần **sau** khi hiện đích; 8 đích chỉ ảnh và 4 lượt xem thử không ghi. So thêm 36 lượt Không chuyển động khớp 4D từng mốc và DOM. Kiểm HTTP hủy/gập/thoát/tìm/giảm chuyển động và ba kịch bản tab khác thay thân cùng revision. Đo với 320/390 dọc, 844 ngang, 1440 và 2560; không suy rộng thiết bị thật.

Lane chuyển động: Chromium CDP tại 390 × 704/844, đúng 12/12 chạm/vuốt hợp lệ hai hướng; chọn chữ, chú thích, kéo bảng và pinch 1,94× không gây lật nhầm. Đối chiếu 12 khung giữa: nền bên ngoài mép giấy ổn định RGB, bóng ở đúng nếp trong phép đo CSS, chỉ mặt sau mờ; 4 khung cuối trùng vùng giấy xuôi/ngược. Với đồng hồ thử, ruột còn lá tại 405 ms, sạch tại 430 ms. Cả ba lựa chọn lưu và hồi phục; thử giảm chuyển động từ đầu/đổi giữa chừng, mở Aa/mục lục, reload và font đến muộn. Dao động localStorage khi harness tự ghi trong init script mỗi navigation tái hiện với HTML trống và khóa ngẫu nhiên; sửa cách đặt dữ liệu thử, giữ kiểm tra reload sạch cả file và HTTP. Không gọi đó là lỗi mã KeyV hay tình trạng Android thật.

## Đối chiếu bìa và hiệu năng

**Bìa.** Chromium Linux 384 × 662, DPR 2, đối chiếu RGB có kiểm soát A/A, B/B và A trở lại đều 0 pixel sai. A/B không khác pixel nào ở 150 ms khi mở và 484/500/516 ms khi đóng, đối chứng mở hoàn toàn 12.790 pixel. Có một tấm ở bìa cứng; bìa mềm 32 dải có góc khác nhau giữa quá trình. Hai hướng còn chạy tại 640 ms, đã hoàn tất trong kiểm tra tại 688 ms; thời lượng nguồn 650 ms. Đây là Chromium trên máy Dot, không kết luận lỗi Edge Windows thật đã hết.

**100 lượt lật ruột.** Browser Cloud Chromium 151, HTML ngoại tuyến, 390 × 704 DPR1, WebGL tắt để đo phần đọc, 96 đoạn tổng hợp tạo 61 trang, làm nóng bốn lượt rồi tiến/lùi 50 cặp, chờ từng lần ghi. Đo khoảng requestAnimationFrame thật, không lấy số FPS ước đoán. 

| Phép đo | Lật giấy | Giảm chuyển động hệ thống |
|---|---:|---:|
| Lượt hoàn thành và commit | 100/100, đúng một lần sau dọn lớp tạm | 100/100, không tạo lớp tạm |
| Median / p95 từ bấm đến commit | 437,8 / 464,4 ms | 8,3 / 18,0 ms |
| Số khoảng khung; median / p95 | 2.315; 16,7 / 33,4 ms | 130; 16,7 / 16,8 ms |
| Khoảng ≥34 ms / ≥51 ms; lớn nhất | 63 / 14; 150 ms | 0 / 0; 33,4 ms |
| Heap JS sau GC trước → sau | 5,136 → 5,852 MiB | 5,110 → 5,737 MiB |

Cả hai về đúng p32:18 (trang 21) và giữ 2.575 nút DOM, 561 listener trong lượt đo, không pageerror; không suy luận từ một lần đo rằng ứng dụng không có leak. Mốc 4D chuyển trực tiếp cùng harness: 100/100, 143 khoảng, median/p95 16,7/16,8 ms, heap 5,069→5,682 MiB, không lấy tốc độ bước trực tiếp để chấm FPS của chuyển động 4E. Số trên không phải kết quả Samsung A57. Raw SHA-256: lật `42df6d235d453ee46f624272f01956ae82ee7839b5424ad47c8e0e45b0fd9d19`; giảm chuyển động `fbfc0f02df512e7aa9c7fe8bcb89a469f78bf0a8be05a2d5280a85caa205a51c`; số đo hình học giữa khung `0dacc3edffa0c00eb4d46d217d0188bf392cf1959342527996a18f36d0e7d59c`.

**Mở và dàn lại trên sách 2.400 chương.** So 4D → 4E trong cùng Chromium, 1440 × 900, dữ liệu tổng hợp, cỡ 19px, một lượt làm nóng và trung vị 5. Mở hồ sơ 210,1 → 136,3 ms, không đọc thân/không dựng chương, 12 hàng, 2.400 khóa và 2.400 metadata, JS heap 5,72 → 5,80 MiB. Đọc tiếp vào đúng chương 2.400 đọc một thân/dựng một chương ở cả hai, trung vị 50,5 → 72,4 ms, riêng bản đồ trang 1,3 → 1,0 ms, heap 5,79 → 5,84 MiB. Đây không phải thời gian chuyển động lật lá hay số RAM của máy. Không suy diễn cải thiện hoặc suy giảm tốc độ thiết bị từ một phép đối chiếu. Raw SHA-256 `7a6dadc6b0ec21a86bf8871f8057eaca3bf0ddcdd354a1a4ca02cf579ece5ba8` (`scripts/measure-layout4b.cjs`).

## Bàn giao và giới hạn

Hai agent thực thi, hai agent nghiệm thu đều nội bộ Dot, **GPT-6.3 Astra, mức Ultra**. Dùng máy Cloud Linux của Dot, ảnh từ Chromium ở dữ liệu tổng hợp và kiểm cục bộ, không dùng ảnh GitHub Actions. Chưa thử trực tiếp Galaxy A57, Edge Windows hay thiết bị khác. Đối chiếu hành vi theo tiêu chí đã ghi trong kế hoạch, không nhận đã xem lại video gốc. Không Work/Codex Cloud/máy Windows người dùng. Giữ `main` và ZIP 2.3.9, không merge/deploy, chưa làm 4F. Có thể quay lui về `f7a7dba`; không hạ/xóa IndexedDB và không giả định hai tệp HTML khác tên có cùng vùng lưu.

HTML ngoại tuyến: `KeyV_4E_Lat_Giay.html`, SHA-256 `031a989e97e608d890d6047d405362c218b47ee5b0963cd590f2a5b460cb1f76`.
