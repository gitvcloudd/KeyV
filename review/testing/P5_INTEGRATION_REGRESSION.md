# KeyV P5 · Đối chiếu hồi quy 2b2a5aa

Xem [lần chạy tiếp theo trên mã sản phẩm 4eccbee](P5_REGRESSION_20261222.md). Kết quả bên dưới thuộc 2b2a5aa.

[GitHub Actions 50868241017](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017). Kết quả Chromium Linux, HTML độc lập và HTTP. Mỗi môi trường tính riêng.

Tổng số 384, đạt 275, lỗi 109, ngoài danh sách lịch sử 18. Lỗi ngoài danh sách chỉ là quan sát cần xác minh. Mốc so sánh giữ nguyên trong regression-baseline.json.

| Job | Chế độ | Tổng | Đạt | Lỗi | Không ổn định | Bỏ qua | Ngoài danh sách |
|---|---|---:|---:|---:|---:|---:|---:|
| [157007944685](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007944685) | file | 50 | 38 | 12 | 0 | 0 | 1 |
| [157007944685](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007944685) | http | 50 | 38 | 12 | 0 | 0 | 2 |
| [157007945070](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007945070) | file | 46 | 24 | 22 | 0 | 0 | 4 |
| [157007945070](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007945070) | http | 46 | 23 | 23 | 0 | 0 | 5 |
| [157007945148](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007945148) | file | 48 | 36 | 12 | 0 | 0 | 1 |
| [157007945148](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007945148) | http | 48 | 36 | 12 | 0 | 0 | 1 |
| [157007945278](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007945278) | file | 48 | 41 | 7 | 0 | 0 | 1 |
| [157007945278](https://github.com/gitvcloudd/KeyV/actions/runs/50868241017/job/157007945278) | http | 48 | 39 | 9 | 0 | 0 | 3 |

## Các ca cần xem theo nhật ký

- file · HISTORICAL · anchor4a.spec.cjs · 4A: changed revision cannot resume or replace old position without visible movement (unexpected)
- file · HISTORICAL · bookDefaults.spec.cjs · book preferences survive reload and do not leak to another title (unexpected)
- file · HISTORICAL · bookEntry4g.spec.cjs · 4G: touch, reverse, cancel and keyboard traverse both book leaves without writing the preview (unexpected)
- file · HISTORICAL · bookEntry4g.spec.cjs · 4G: one touchscreen tap turns only one leaf across the first-page boundary (unexpected)
- file · HISTORICAL · chapterSpreads4b.spec.cjs · 4B: odd spread and three chapters preserve every source interval on a full round trip (unexpected)
- file · HISTORICAL · content4c.spec.cjs · 4C: local note returns focus without a turn or write; title, subtitle, poem and source stay separate (unexpected)
- file · HISTORICAL · content4c.spec.cjs · 4C: a saved cell inside nested overflow remains visible after rotation and mode changes (unexpected)
- file · HISTORICAL · content4c.spec.cjs · 4C: compact scroll keeps both Vietnamese accent edges after one step (unexpected)
- file · NEW OBSERVATION · data4a.spec.cjs · 4A: rereading keeps completion until movement, remembers it once, and cannot finish a partial book (unexpected)
- file · HISTORICAL · gestureModes.spec.cjs · center touch policy slide (unexpected)
- file · HISTORICAL · gestureModes.spec.cjs · center touch policy flip (unexpected)
- file · HISTORICAL · gestureModes.spec.cjs · same controls and physical bounds across scroll and page modes (unexpected)
- http · HISTORICAL · anchor4a.spec.cjs · 4A: changed revision cannot resume or replace old position without visible movement (unexpected)
- http · NEW OBSERVATION · bookDefaults.spec.cjs · book preferences survive reload and do not leak to another title (unexpected)
- http · HISTORICAL · bookEntry4g.spec.cjs · 4G: touch, reverse, cancel and keyboard traverse both book leaves without writing the preview (unexpected)
- http · HISTORICAL · bookEntry4g.spec.cjs · 4G: one touchscreen tap turns only one leaf across the first-page boundary (unexpected)
- http · HISTORICAL · chapterSpreads4b.spec.cjs · 4B: odd spread and three chapters preserve every source interval on a full round trip (unexpected)
- http · HISTORICAL · content4c.spec.cjs · 4C: local note returns focus without a turn or write; title, subtitle, poem and source stay separate (unexpected)
- http · HISTORICAL · content4c.spec.cjs · 4C: a saved cell inside nested overflow remains visible after rotation and mode changes (unexpected)
- http · HISTORICAL · content4c.spec.cjs · 4C: compact scroll keeps both Vietnamese accent edges after one step (unexpected)
- http · NEW OBSERVATION · data4a.spec.cjs · 4A: rereading keeps completion until movement, remembers it once, and cannot finish a partial book (unexpected)
- http · HISTORICAL · gestureModes.spec.cjs · center touch policy slide (unexpected)
- http · HISTORICAL · gestureModes.spec.cjs · center touch policy flip (unexpected)
- http · HISTORICAL · gestureModes.spec.cjs · same controls and physical bounds across scroll and page modes (unexpected)
- file · NEW OBSERVATION · paperStability4b.spec.cjs · 4B: single, double and auto keep distinct measures through reflow, reload and reset (unexpected)
- file · HISTORICAL · paperStability4b.spec.cjs · 4B: legacy width stays with its previous mode after switching and reloading (unexpected)
- file · NEW OBSERVATION · personalP5.spec.cjs · P5 personal shelf: detach, reconnect by hash and restore on clean device (unexpected)
- file · NEW OBSERVATION · reader-controls.spec.cjs · 4B controls: symmetric paper, hysteresis, reset, keyboard and cancellation (unexpected)
- file · HISTORICAL · reader-controls.spec.cjs · 4B controls: an exact chapter crossing does not silently hop over a removed neighbor (unexpected)
- file · HISTORICAL · reader-portrait-margin.spec.cjs · 4B portrait paper leaves symmetric space and keeps settled text and controls (unexpected)
- file · HISTORICAL · reader-viewport.spec.cjs · portrait: give the chapter room without hiding the notice or shrinking touch targets (unexpected)
- file · HISTORICAL · reader239.spec.cjs · dossier: chapter entry returns to the same dossier and focused chapter (unexpected)
- file · NEW OBSERVATION · reader239.spec.cjs · first-open: stop at cover and wait for the reader to open it (unexpected)
- file · HISTORICAL · readerFocus4d.spec.cjs · 4D: center, F2, keyboard, sheets, simulated visual keyboard and Back leave the same glyph and no writes (unexpected)
- file · HISTORICAL · readerPocket.spec.cjs · phone tools keep paper and marker, expose search directly and return focus to Aa (unexpected)
- file · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 390x670 auto (unexpected)
- file · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 390x844 scroll (unexpected)
- file · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 900x1440 auto (unexpected)
- file · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 980x1680 auto (unexpected)
- file · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 1200x1920 auto (unexpected)
- file · HISTORICAL · readerR4.spec.cjs · R4 original HTML font list and paper-tinted glass (unexpected)
- file · HISTORICAL · readerR4.spec.cjs · R4 usable print area and capacity 1707x944 (unexpected)
- file · HISTORICAL · readerR4.spec.cjs · R4 usable print area and capacity 390x670 (unexpected)
- file · HISTORICAL · readingStyle4c.spec.cjs · 4C: switch colour, spacing, weight, running text and folio without changing the reading mark (unexpected)
- file · HISTORICAL · readingStyle4c.spec.cjs · 4C: user-selected fonts only, missing font fallback, delayed selection cannot win (unexpected)
- file · HISTORICAL · readingStyle4g.spec.cjs · 4G.1: Aa shows full named samples, preserves both tones and stays operable on short screens (unexpected)
- http · NEW OBSERVATION · paperStability4b.spec.cjs · 4B: single, double and auto keep distinct measures through reflow, reload and reset (unexpected)
- http · HISTORICAL · paperStability4b.spec.cjs · 4B: legacy width stays with its previous mode after switching and reloading (unexpected)
- http · NEW OBSERVATION · paperStability4b.spec.cjs · 4B: resizing the desktop window also retains hysteresis without overwriting the saved measure (unexpected)
- http · NEW OBSERVATION · personalP5.spec.cjs · P5 personal shelf: detach, reconnect by hash and restore on clean device (unexpected)
- http · HISTORICAL · reader-controls.spec.cjs · 4B controls: an exact chapter crossing does not silently hop over a removed neighbor (unexpected)
- http · HISTORICAL · reader-portrait-margin.spec.cjs · 4B portrait paper leaves symmetric space and keeps settled text and controls (unexpected)
- http · HISTORICAL · reader-viewport.spec.cjs · portrait: give the chapter room without hiding the notice or shrinking touch targets (unexpected)
- http · HISTORICAL · reader239.spec.cjs · dossier: chapter entry returns to the same dossier and focused chapter (unexpected)
- http · NEW OBSERVATION · reader239.spec.cjs · first-open: stop at cover and wait for the reader to open it (unexpected)
- http · NEW OBSERVATION · readerBalance4g.spec.cjs · 4G: desk tools stay off the paper and phone overlays preserve the page and saved location (unexpected)
- http · HISTORICAL · readerFocus4d.spec.cjs · 4D: center, F2, keyboard, sheets, simulated visual keyboard and Back leave the same glyph and no writes (unexpected)
- http · HISTORICAL · readerPocket.spec.cjs · phone tools keep paper and marker, expose search directly and return focus to Aa (unexpected)
- http · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 390x670 auto (unexpected)
- http · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 390x844 scroll (unexpected)
- http · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 900x1440 auto (unexpected)
- http · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 980x1680 auto (unexpected)
- http · HISTORICAL · readerProportionsR3.spec.cjs · R3 stable book 1200x1920 auto (unexpected)
- http · HISTORICAL · readerR4.spec.cjs · R4 original HTML font list and paper-tinted glass (unexpected)
- http · HISTORICAL · readerR4.spec.cjs · R4 usable print area and capacity 1707x944 (unexpected)
- http · HISTORICAL · readerR4.spec.cjs · R4 usable print area and capacity 390x670 (unexpected)
- http · HISTORICAL · readingStyle4c.spec.cjs · 4C: switch colour, spacing, weight, running text and folio without changing the reading mark (unexpected)
- http · HISTORICAL · readingStyle4c.spec.cjs · 4C: user-selected fonts only, missing font fallback, delayed selection cannot win (unexpected)
- http · HISTORICAL · readingStyle4g.spec.cjs · 4G.1: Aa shows full named samples, preserves both tones and stays operable on short screens (unexpected)
- file · HISTORICAL · indexFigures4g.spec.cjs · 4G.0: opening from the shelf does not skip the 4F uncaptioned first plate for the next text (unexpected)
- file · HISTORICAL · mobile-home.spec.cjs · mobile home: the selected cover stays proportional across browser-height changes (unexpected)
- file · HISTORICAL · mobile-home.spec.cjs · mobile home: dynamic bottom safe area moves only the dock, not the book, shelf or canvas (unexpected)
- file · HISTORICAL · navigator4g.spec.cjs · 4G.6: keep a highlighted phrase and jump to its exact bookmark after font reflow, cancel then confirm delete (unexpected)
- file · HISTORICAL · pageControls4e.spec.cjs · 4E: one slow corner drag, reversal, cancellation, pinch and back during a drag (unexpected)
- file · HISTORICAL · pageControls4e.spec.cjs · 4E: keyboard, Back, settings, fold and quick exit cancel only the unfinished leaf (unexpected)
- file · NEW OBSERVATION · pagedFrontTools.spec.cjs · paged cover search can preview a result and return to the cover without saving (unexpected)
- file · HISTORICAL · pagedMaterial.spec.cjs · edge is wider and upper and lower pulls lift differently (unexpected)
- file · HISTORICAL · pagedTouchPolish.spec.cjs · the expand button keeps a readable fill and Aa tabs hold their frame (unexpected)
- file · HISTORICAL · pagedTouchPolish.spec.cjs · short center movements stay on the sheet and the first folio lands at the live position (unexpected)
- file · HISTORICAL · pageFaces4e.spec.cjs · 4E: single folds the actual grapheme slices forwards/back; cancel keeps the same point (unexpected)
- file · HISTORICAL · pageFaces4e.spec.cjs · 4E: double folds the actual grapheme slices forwards/back; cancel keeps the same point (unexpected)
- http · HISTORICAL · indexFigures4g.spec.cjs · 4G.0: opening from the shelf does not skip the 4F uncaptioned first plate for the next text (unexpected)
- http · HISTORICAL · mobile-home.spec.cjs · mobile home: the selected cover stays proportional across browser-height changes (unexpected)
- http · HISTORICAL · mobile-home.spec.cjs · mobile home: dynamic bottom safe area moves only the dock, not the book, shelf or canvas (unexpected)
- http · HISTORICAL · navigator4g.spec.cjs · 4G.6: keep a highlighted phrase and jump to its exact bookmark after font reflow, cancel then confirm delete (unexpected)
- http · HISTORICAL · pageControls4e.spec.cjs · 4E: one slow corner drag, reversal, cancellation, pinch and back during a drag (unexpected)
- http · HISTORICAL · pageControls4e.spec.cjs · 4E: keyboard, Back, settings, fold and quick exit cancel only the unfinished leaf (unexpected)
- http · NEW OBSERVATION · pagedFrontTools.spec.cjs · paged cover search can preview a result and return to the cover without saving (unexpected)
- http · HISTORICAL · pagedMaterial.spec.cjs · edge is wider and upper and lower pulls lift differently (unexpected)
- http · HISTORICAL · pagedTouchPolish.spec.cjs · the expand button keeps a readable fill and Aa tabs hold their frame (unexpected)
- http · HISTORICAL · pagedTouchPolish.spec.cjs · short center movements stay on the sheet and the first folio lands at the live position (unexpected)
- http · HISTORICAL · pageFaces4e.spec.cjs · 4E: single folds the actual grapheme slices forwards/back; cancel keeps the same point (unexpected)
- http · HISTORICAL · pageFaces4e.spec.cjs · 4E: double folds the actual grapheme slices forwards/back; cancel keeps the same point (unexpected)
- file · NEW OBSERVATION · sequoiaV6.spec.cjs · Điều hướng và tìm kiếm (unexpected)
- file · HISTORICAL · slideGlass.spec.cjs · slide reveals the actual first page under a held pull at 360 (unexpected)
- file · HISTORICAL · slideGlass.spec.cjs · slide reveals the actual first page under a held pull at 980 (unexpected)
- file · HISTORICAL · stale-chapter4a.spec.cjs · 4A: stale same-key source reopens from dossier, repairs only its row and crosses to the exact neighbor (unexpected)
- file · HISTORICAL · stale-chapter4a.spec.cjs · 4A: live body replacement with an unchanged sidecar preserves the old marker and requires reopening (unexpected)
- file · HISTORICAL · titlePull.spec.cjs · physical title follows mouse before release, cancel and repeat (unexpected)
- file · HISTORICAL · titlePull.spec.cjs · physical title follows finger before release, cancel and repeat (unexpected)
- http · NEW OBSERVATION · sequoiaV3.spec.cjs · Bảng đọc neo dưới, giữ khổ giấy 2560 (unexpected)
- http · NEW OBSERVATION · sequoiaV6.spec.cjs · Điều hướng và tìm kiếm (unexpected)
- http · NEW OBSERVATION · sequoiaV8.spec.cjs · Cancel a lifted corner without committing another spread (unexpected)
- http · HISTORICAL · slideGlass.spec.cjs · slide reveals the actual first page under a held pull at 360 (unexpected)
- http · HISTORICAL · slideGlass.spec.cjs · slide reveals the actual first page under a held pull at 980 (unexpected)
- http · HISTORICAL · stale-chapter4a.spec.cjs · 4A: stale same-key source reopens from dossier, repairs only its row and crosses to the exact neighbor (unexpected)
- http · HISTORICAL · stale-chapter4a.spec.cjs · 4A: aborted neighbor repair rolls back, manual retry succeeds, removal never skips a gap (unexpected)
- http · HISTORICAL · titlePull.spec.cjs · physical title follows mouse before release, cancel and repeat (unexpected)
- http · HISTORICAL · titlePull.spec.cjs · physical title follows finger before release, cancel and repeat (unexpected)

## Đối chiếu sau khi sửa

- personalP5 chạy quá thời gian ở bản cũ. Bản mới cô lập chuyển động cho cả hai hồ sơ sạch, giữ kiểm tra IndexedDB sau reload và xung đột tiến độ. [Quick 50870578926](https://github.com/gitvcloudd/KeyV/actions/runs/50870578926) đạt 21,8 giây HTML và 20,1 giây HTTP.
- pagedFrontTools, bookDefaults, data4a có log bấm sách ghim ở slot 5 nằm ngoài màn hình. Đã sửa thứ tự ghim và chạy lại pagedFrontTools trên hai môi trường. Cần xác minh riêng toàn bộ hành trình bookDefaults và data4a sau thao tác bấm.
- Kiểm tra lại ưu tiên cao các ca stale-chapter4a với hai tab và ghi mốc, sau đó paperStability4b, reader-controls, reader239, readerBalance4g và sequoia. Không kết luận mất dữ liệu chỉ dựa vào timeout. Không ghi đè kết quả Full bằng kết quả Quick.
- Các ca đổi tab trên 360, 390 và 430 px, kiểm tra dấu trang khôi phục từ bản sao, EPUB, KVB và định dạng hỗn hợp đã qua cả hai môi trường trong lần Full này. Lần Full trước ở 75296d1 đạt 257/384, còn 127 lượt lỗi. Số chênh lệch không chứng minh từng lỗi đã được sửa.
