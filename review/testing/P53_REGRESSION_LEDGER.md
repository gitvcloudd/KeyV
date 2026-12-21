# P5.3 · sổ hồi quy từ P5.2

Run [50728285311](https://github.com/gitvcloudd/KeyV/actions/runs/50728285311), SHA e165820, baseline 525505f / run 50650824244. Kết thúc: 190 ca/transport. HTML 131/190, HTTP 124/190. 59 + 66 = 125 fail, 255/380 pass; 100 historical (51 HTML,49 HTTP), 25 new observation (8 HTML,17 HTTP). Artifact quota failed all four jobs. New observation không tự chứng minh regression do P5.2/P5.3; phải tái hiện. Historical không đồng nghĩa được chấp nhận.

## Thứ tự ưu tiên

1. Sai nguồn, mất tiến độ, nhảy chương, không mở lại: data4a, ingestP5, navigation4d, pagination4b, reader239, lazibookHandoff; so log từng ca với chính sách trang trắng/title đã chốt, kiểm tra tiến độ ghi thật. Ingest P5 đã pass Quick của SHA sau (61deef2).
2. Turn driver / phase / gesture: bookSequence4g, paperStability4b, reader-controls, sequoia*, readerPrintRevision. Diagnostic bổ sung ở P5.3 A cho 4G.1, chưa có căn cứ kết luận nguyên nhân. Không nới assertion hoặc đổi số bước nếu không có oracle phase mới.
3. Motion/WebGL, bố cục, điều hướng và font: desktopMotion, sequoia*, kiểm chứng trực quan ở tích hợp.

## 25 quan sát mới theo log

- file · NEW OBSERVATION · sequoiaV6.spec.cjs · Điều hướng và tìm kiếm (unexpected)
- http · NEW OBSERVATION · sequoia.spec.cjs · Cỡ chữ trên trang đọc 1440 (unexpected)
- http · NEW OBSERVATION · sequoia.spec.cjs · Lật giấy › Hai chiều trên 2 trang (unexpected)
- http · NEW OBSERVATION · sequoiaV3.spec.cjs · Bảng đọc neo dưới, giữ khổ giấy 1440 (unexpected)
- http · NEW OBSERVATION · sequoiaV6.spec.cjs · Điều hướng và tìm kiếm (unexpected)
- http · NEW OBSERVATION · sequoiaV7.spec.cjs · Giữ mốc trang thật tới khi lật xong hai chiều 1440 (unexpected)
- http · NEW OBSERVATION · sequoiaV8.spec.cjs · Cancel a lifted corner without committing another spread (unexpected)
- file · NEW OBSERVATION · bookSequence4g.spec.cjs · 4G.1: stable hinge and real paper in both directions on first desktop open (unexpected)
- file · NEW OBSERVATION · data4a.spec.cjs · 4A: rereading keeps completion until movement, remembers it once, and cannot finish a partial book (unexpected)
- file · NEW OBSERVATION · desktopMotion.spec.cjs · desktop: stopping the background halts real WebGL draws, including after reload (unexpected)
- http · NEW OBSERVATION · desktopMotion.spec.cjs · desktop: stopping the background halts real WebGL draws, including after reload (unexpected)
- file · NEW OBSERVATION · ingestP5.spec.cjs · P5: real import persists source, chapter and reports unsupported input (unexpected)
- file · NEW OBSERVATION · navigation4d.spec.cjs · 4D: inspect an NFD match across runs, reflow, restore results and sentence without writing (unexpected)
- http · NEW OBSERVATION · lazibookHandoff.spec.cjs · only the untouched legacy Kiếm Lai sample loses its alternate heading (unexpected)
- http · NEW OBSERVATION · lazibookHandoff.spec.cjs · local structured edition keeps heading text, order and reading position (unexpected)
- http · NEW OBSERVATION · navigation4d.spec.cjs · 4D: inspect an NFD match across runs, reflow, restore results and sentence without writing (unexpected)
- http · NEW OBSERVATION · pagination4b.spec.cjs · 4B: mixed runs, verse, long table and code conserve all source spans (unexpected)
- file · NEW OBSERVATION · reader-controls.spec.cjs · 4B controls: symmetric paper, hysteresis, reset, keyboard and cancellation (unexpected)
- file · NEW OBSERVATION · reader239.spec.cjs · rotation-reopen: fold, rotate, reopen and reload at saved block (unexpected)
- http · NEW OBSERVATION · paperStability4b.spec.cjs · 4B: thresholds follow each live drag, not only the width before pointerdown (unexpected)
- http · NEW OBSERVATION · reader-controls.spec.cjs · 4B controls: symmetric paper, hysteresis, reset, keyboard and cancellation (unexpected)
- http · NEW OBSERVATION · reader239.spec.cjs · rotation-reduced: fold, rotate, exit and reload at saved block (unexpected)
- http · NEW OBSERVATION · reader239.spec.cjs · quick-exit: flush a committed movement before debounce and exit from static cover (unexpected)
- http · NEW OBSERVATION · reader239.spec.cjs · preview: reading synthetic sample preserves existing progress (unexpected)
- http · NEW OBSERVATION · readerPrintRevision.spec.cjs · paperback cover carries only the left printed leaf and removes every copy on both passes (unexpected)

## Trạng thái

Không đánh dấu toàn bộ P5.3/P5 là xong. Giữ kiểm thử tự động, không bắt người dùng nghiệm thu từng test. Không bỏ ca cũ khỏi full, không làm sạch dữ liệu thật, không xóa artifact cũ để vượt quota.

