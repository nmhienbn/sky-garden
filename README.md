# KVTM R17b — Trang bị, chiến đấu & sprite mới

Chạy `RUN_GAME.bat` và mở http://127.0.0.1:8788/. `dist/KVTM.html` đã build lại với R17b Part A + Part B. Không đổi khóa lưu hay envelope v13.

- Trang bị nay là item `{id, slot, name, sprite, stars}` trên 7 ô: Nón, Áo, Vũ khí và 4 ô Trang Sức/Ngọc. Chỉ số HP/ATK suy ra từ ô và số sao; bỏ các số `hp/atk/rage` lưu rời. ID lấy từ `battle.nextGearId`, không dùng `Date.now()`.
- Save cũ không có `gearSchema` vẫn load và được migrate sang `battle.gearSchema=2`; ID mới không trùng, túi tối đa 16 món, dữ liệu hỏng/trùng bị từ chối. Bản lưu cũ được giữ qua `_backup` trước khi ghi dạng mới.
- Arena, expedition và boss rừng dùng chung `combatDamage`/`resolveBattle`/`warriorCombatStats`. Expedition giữ công thức HP boss và chỉnh hằng số tấn công để win rate 500 seed nằm trong 10 điểm phần trăm của code cũ.
- Arena resolve một lần ngay khi bắt đầu, lưu lượt đấu và phần thưởng cùng nhau, rồi phát lại các turn đã lưu ở nhịp 0.72 giây. Reload giữa animation không roll lại hay trả thưởng lần hai.
- Cửa sổ trang bị hiển thị tier Xanh/Bạc/Tím/Vàng, chỉ số thật, **Sức mạnh** chiến binh/đội, đổi đồ yếu hơn, gỡ đồ và ghép ngọc chéo ô. Công thức sức mạnh là suy luận/thiết kế remake, không phải công thức VNG được trích dẫn.
- Part B thêm 4 chậu cửa hàng **Kì Lân, Kim Cương, Biển Mây, Bạch Dương**, dùng đúng 4 sprite được supervising session duyệt. **Không có cây đậu trong phase này**: `crop_bean_red_13` bị loại vì đọc thành quả cherry; `pot_golden_snail`, `pot_aquatic`, `crop_bean_green` và `crop_bean_gold` cũng không có art được duyệt. Cả 5 mục thiếu được liệt kê trong `docs/R17B_VALIDATION.md`.
- Tên chậu là `verified-web` từ blog người chơi 2013; hình là `remake-design, AI-generated`, còn giá/chỉ số/cấp là thiết kế remake. Nguồn model, giấy phép, seed, hash và các lưu ý nhận diện hình nằm ở `docs/REFERENCE_PROVENANCE.md` §8.
- Kiểm tra ngày 2026-12-22: 10 suite Node PASS (**854 assertion**, gồm 440 R17b), `verify.py` PASS 442 tệp / 487 tham chiếu, 10 browser fixture PASS gồm gear UI, migration, combat, arena reload và render 4 sprite chậu mới. Chi tiết: `docs/R17B_VALIDATION.md`.

---

# KVTM R17a — Cây trồng & chậu mới

Chạy `RUN_GAME.bat` và mở http://127.0.0.1:8788/. Bản `dist/KVTM.html` đã được build lại với R17a. Không có khóa lưu hay phiên bản save mới.

- Thêm **Cúc Vạn Thọ** (mở cấp 6) và **Củ Cải Tinh Nghịch** (cấp 11): mua hạt, trồng, chăm sóc, thu hoạch, bộ sưu tập và vườn bạn bè đều dùng chung các đường gameplay hiện có.
- Thêm **Chậu Hoàng Kim Thạch 5★** (cấp 135) và **Chậu Artemis Cổ Điển 5★** (cấp 140) vào cuối chuỗi ép chậu, không đổi chỉ số các chậu cũ. Cả hai có shop, mốc nâng cấp, set bonus và hiệu ứng R5.
- Tên, giá, thời gian và chỉ số đều là **thiết kế remake**, không phải bảng dữ liệu VNG đã khôi phục. Bốn sprite đều là asset đã đăng ký từ trước; 438 tệp asset giữ nguyên byte, không thêm art AI hay ảnh cắt từ tư liệu nghiên cứu.
- Sửa thêm lỗi farm book: trang **Hoa** đủ 5 dòng nay hiển thị trọn phân trang và hai nút **Đúc chậu / Hồ sơ**, không bị đẩy xuống dưới vùng nhìn thấy.
- Tách toàn bộ **nhà kính / Hang Hoa Nguyên Liệu** sang nhánh `feature/hang-hoa-nguyen-lieu`. Trên `dev`, Rừng Nấm còn 4 khu và **Nhà Đom Đóm chuyển từ khu 5 sang khu 4**. Save cũ vẫn đọc được: bản có dữ liệu nhà kính được đưa vào `_backup` trước khi save mới bỏ các field này.
- Kiểm tra ngày 2026-12-22: 9 suite Node PASS (411 assertion), `verify.py` PASS 438 tệp / 483 tham chiếu, và 9 browser fixture PASS trên bản build mới, gồm shop/gameplay/farm book R17, kiểm tra tách nhà kính, native HTTP reload, phục hồi save hỏng và đóng/mở lại Chromium.
- Thử nghiệm `segmind/tiny-sd` trên CPU đã tạo một ảnh tạm nhưng bị loại sau khi xem: không phải hoa cúc, nền trắng không alpha và không đạt chất lượng sprite. Công cụ SVG procedural chỉ là phương án dự phòng, chưa có ảnh nào được đưa vào game.
- Tên phase: đây là **R17a**, lát cắt nội dung lấy từ lộ trình R18. Phần thiết bị/chiến đấu R17 cũ vẫn mở với tên **R17b**. Chi tiết: `docs/R17_VALIDATION.md`.

---

# KVTM R16a — Đăng nhập & mô phỏng xã hội

Chạy bản source bằng `RUN_GAME.bat` và mở http://127.0.0.1:8788/. `dist/KVTM.html` đã được build lại, gồm cả R16a. Không có khóa lưu mới.

- Chọn hồ sơ sau khi game đã bắt đầu bị từ chối: popup Google về muộn không đổi hồ sơ đang chơi, marker ghi nhớ hay `SAVE_KEY`.
- Bảng xếp hạng dùng cấp thật `lvl` trong `FRIENDS`, bỏ cột vàng bịa và ghi rõ **ngoại tuyến / hàng xóm mô phỏng**. Vườn bạn bè đổi theo `rank + ngày`, giữ dấu tưới/trộm/sâu khi lưu và quay lại trong cùng ngày; cả hai loại sâu đều xuất hiện. Khách thăm lấy tên/sprite từ `FRIENDS`, không tặng tài nguyên.
- Thắng viễn chinh không còn cộng `stats.arenaWins` hay tiến nhiệm vụ `q_arena`. Không nhận quà chụp ảnh khi đang thăm vườn bạn; nút tải PNG vẫn hoạt động và text đã sửa thành 1 lần/ngày.
- `validSave` từ chối dữ liệu bạn bè sai kiểu; dữ liệu v13 cũ chưa có `day` vẫn được nhận và tạo lại vườn khi vào. Xóa modal thăm bạn trùng không còn được gọi.
- Reviewer chạy ngày 2026-12-22: cả 8 suite Node PASS (cloud 73, offline 33, R11 27, R12 31, R13 31, R14 73, R15 72, R16 45), `verify.py` PASS 438 tệp / 483 tham chiếu, và cả tám browser fixture (gồm `tools/test-r16-browser.py`) exit 0 trên bản build R16a. Native HTTP reload và đóng/mở lại Chromium với profile đĩa đã pass; giới hạn `ERR_BLOCKED_BY_ADMINISTRATOR` cũ không còn áp dụng trên máy này.
- Chưa kiểm chứng: đăng nhập Google thật (cần Client ID và authorized origin), FPS trên PC yếu. Auditor không xác nhận lỗi R16a. Chi tiết và các lưu ý tương thích save cũ: `docs/R16_VALIDATION.md`.

---

# KVTM R15 — Adaptive Rendering & Loading

Chạy `RUN_GAME.bat` và mở http://127.0.0.1:8788/ bằng cùng Chrome/profile để giữ bản lưu theo origin. Chọn **Offline**, **Demo** hoặc **Google** (nếu đã cấu hình Client ID) ở màn hình đầu.

- Chất lượng đồ họa mặc định là **Tự động** trong Điều khiển tự động; có thể chọn **Cao** hoặc **Thấp**. Canvas backing đổi theo DPR/stage và chất lượng, nhưng tọa độ logic 972×594, kích thước CSS và vị trí con trỏ không đổi.
- Auto giảm hệ số render khi các cửa sổ khung hình liên tiếp chậm và phục hồi có hysteresis; chỉ mật độ hạt trang trí bị giảm. Vòng lặp rAF dừng khi tab ẩn và tiếp tục sau khi đã mở khóa game.
- Ảnh registry tải theo URL duy nhất (413 khóa / 402 URL), ưu tiên bản đồ hiện tại; ảnh lỗi không còn bị tính là đã tải. Các đường vẽ trực tiếp kiểm tra ảnh đã decode.
- Kiểm tra: `node tools/test-r15.cjs`, `python -X utf8 tools/test-r15-browser.py`, `python -X utf8 tools/verify.py`. Build sau khi test xanh: `python -X utf8 tools/build.py`.
- Kết quả DPR 1/1.5/2, chất lượng, pointer, loader, rAF headless và giới hạn kiểm thử: `docs/R15_VALIDATION.md`.

---

# KVTM R14 — Hồ sơ, Demo và Đấu Trường

- **Offline** giữ `kvtm_save_v13` và chỉ hồ sơ này được nhập chuỗi lưu v12→v8. **Demo** dùng `kvtm_save_v13__demo`, có dữ liệu đầy đủ tính năng và chỉ đặt lại bằng nút trong Hồ sơ. **Google** chỉ đặt tên cho một namespace cục bộ `kvtm_save_v13__google_<id>`; không có xác minh máy chủ, cloud save hay đồng bộ thiết bị.
- Nút **Khiêu Chiến Ngay** trong Đấu Trường hoạt động, giới hạn 3 lượt/ngày, lưu lượt và kết quả; nhấp chiến binh mở đúng màn nâng cấp chiến binh. Đăng xuất không xóa bản lưu.
- Google cần OAuth Client ID và Authorized JavaScript origin do người dùng cấu hình; chưa kiểm thử đăng nhập Google thật. Không đặt Client Secret trong repo.
- Kiểm tra: `node tools/test-r14.cjs`, `python -X utf8 tools/test-r14-browser.py`, `python -X utf8 tools/test-offline-browser.py`. Native HTTP reload và đóng/mở lại Chromium với profile đĩa đã pass. Chi tiết: `docs/R14_VALIDATION.md`.

---

# KVTM R13 — Advanced Farming

Chạy `RUN_GAME.bat` và mở http://127.0.0.1:8788/ bằng cùng Chrome/profile như R12. Tự nhập bản lưu hợp lệ v12/v11/v10/v9/v8, giữ nguyên khóa cũ. Hãy xuất JSON từ Hồ sơ trước khi cập nhật. Không chạy đồng thời nhiều tab hoặc server cũ.

- Menu chậu/thú giữ tầng → Thông tin; Hồ sơ → Bộ sưu tập; Nâng cấp chậu → Đúc chậu.
- Gameplay trồng trọt và giao dịch chậu tập trung thêm ở `src/gameplay/farming.js`; lưu trong `kvtm_save_v13`.
- Build `py tools/build.py`. Kiểm tra `py tools/verify.py` và `node tools/test-r13.cjs`. Bản HTML độc lập ở `dist/KVTM.html`.
- Chi tiết thay đổi, thông số remake và giới hạn kiểm thử native reload: `docs/R13_VALIDATION.md`.

---

# KVTM R12 — Core Gameplay & Save Integrity

Chạy `RUN_GAME.bat`, mở http://127.0.0.1:8788/ bằng cùng Chrome/profile như R11. R12 tự nhập bản lưu hợp lệ v11/v10/v9/v8 cùng origin, không ghi đè các khóa cũ. Hồ sơ → Lưu ngay / Xuất bản lưu / Nhập bản lưu / Sổ khu vườn. Không mở nhiều tab cùng lúc. Kiểm thử native localhost bị chặn ở môi trường phát triển; cần xác nhận trên máy người dùng. Xem docs/R12_VALIDATION.md.

Build `py tools/build.py`; kiểm tra `py tools/verify.py` và `node tools/test-r12.cjs`. Bản độc lập: dist/KVTM.html.

---

# KVTM R11 — Natural Progression

Chạy `RUN_GAME.bat` rồi vào http://127.0.0.1:8788/ (cùng Chrome/profile và URL như R10). R11 dùng `kvtm_save_v11`, tự nhập v10/v9/v8 nếu có cùng origin; giữ bản lưu cũ. Hồ sơ → Lưu ngay / Xuất bản lưu / Nhập bản lưu. Không mở nhiều tab. Đọc `docs/R11_VALIDATION.md` để biết các thay đổi và giới hạn kiểm thử.

Nhiệm vụ hằng ngày → Chính tuyến. Kiểm tra: `node tools/test-cloud.cjs`, `node tools/test-offline.cjs`, `node tools/test-career-r11.cjs`, `py tools/verify.py`. Build: `py tools/build.py`. Bản HTML độc lập: `dist/KVTM.html`.

---

Lịch sử phiên bản:

# KVTM R10 — Offline Career & Save Reliability

Chạy `RUN_GAME.bat` rồi mở **http://127.0.0.1:8788/** bằng cùng Chrome/profile đã chơi R9.1. Nếu vẫn còn server cũ, đóng server cũ trước. Không đổi cổng hoặc hostname. R10 tự đọc bản lưu hợp lệ R9/R8 cùng origin; giữ nguyên khóa cũ. Hồ sơ → Lưu ngay / Xuất bản lưu / Nhập bản lưu. Xuất JSON định kỳ để tránh mất khi xóa dữ liệu trình duyệt. Không chơi đồng thời nhiều tab. Có bản HTML tự chứa trong dist/KVTM.html, nhưng nên chạy bằng địa chỉ cố định để đảm bảo origin nhất quán.

Xem `docs/R10_VALIDATION.md` về các thay đổi, kiểm thử và giới hạn. Kiểm thử native localhost bị chặn trong môi trường phát triển; test mô phỏng và Chromium inline đã pass. Thông số cân bằng R10 là đề xuất remake.

Kiểm tra: `node tools/test-offline.cjs`, `node tools/test-cloud.cjs`, `py tools/verify.py`. Build: `py tools/build.py`. Không cần npm/database để chơi.

---
## Lịch sử phiên bản (tham khảo)
# KVTM R9.1 — Gem Asset Integration

3 PNG ngọc mới, giữ bản ảnh gốc trong release/R9_1_asset_originals. Giữ khóa lưu kvtm_save_v9 và các quy tắc R9. Xem docs/R9_1_VALIDATION.md.

## Lịch sử R9
# KVTM R9 — Cloud Progression

Tiếp tục R8; chạy RUN_GAME.bat và mở http://127.0.0.1:8788/ hoặc dist/KVTM.html. R9 sử dụng khóa lưu riêng kvtm_save_v9; nhập bản lưu R8 hợp lệ cùng origin nếu chưa có R9, không ghi đè R8. Các tầng đã mở trước đó được giữ lại. Hồ sơ mới bắt đầu tầng 1.

- Quy tắc mở tầng, nhiệm vụ mở tầng, Ngũ Sắc, Đá Mặt Trăng và Giếng Thần: src/core/cloud-progression.js.
- 4 SVG riêng trong assets/items/cloud, không thay đổi bất kỳ byte nào của 434 asset cũ.
- Chạy `node tools/test-cloud.cjs`, `py tools/verify.py`, `py tools/build.py`.
- Xem docs/R9_CLOUD_RULES.md và docs/R9_VALIDATION.md. Các thông số chưa xác minh là thiết kế remake, không phải bảng VNG chính thức.

---
## Lịch sử R8 (tham khảo, quy tắc mở tầng và khóa lưu đã được R9 thay thế)

# Khu Vườn Trên Mây — R8 Offline Progression

Bản R8 tiếp tục source R7.6. Chạy bằng `RUN_GAME.bat`, mở `http://127.0.0.1:8788/` bằng Chrome. Cần Python 3; không cần npm hay database. Có thể mở `dist/KVTM.html` độc lập, nhưng nên dùng một URL cố định để giữ bản lưu.

## Lưu tiến trình
- R7.6 chỉ lưu một phần thông tin trong `kvtm_save_v3`, khởi tạo lại vườn và kho mỗi lần nạp.
- R8 sử dụng `kvtm_save_v8` cùng bản sao trước đó `kvtm_save_v8_backup` trong localStorage. Lưu khi cập nhật HUD, định kỳ 5 giây và khi rời trang/ẩn tab. Khi khởi động lại, khôi phục cây, chậu, kho, trang bị, nhiệm vụ, các lò, tài nguyên và các cấu hình trong danh sách SAVE_FIELDS.
- R8 bắt đầu hồ sơ mới cấp 1. Không nhập bản lưu demo v3 vì chỉ có một số trường và không có dữ liệu vườn/kho. Không xóa hoặc sửa khóa lưu cũ. Mỗi origin/trình duyệt/profile có dữ liệu riêng. Xóa dữ liệu trang web sẽ mất bản lưu; không có cloud sync. Không mở nhiều tab chơi cùng một hồ sơ.
- Cây sử dụng mốc thời gian thực nên có thể tiếp tục trưởng thành khi đóng game. Không chạy tự động thu hoạch hoặc tạo vàng trong lúc offline; không mô phỏng toàn bộ thế giới lúc đóng.
- Lượt chiến đấu đang chạy, animation, giao diện tạm thời không được tiếp tục; lượt đã dùng được ghi nhận. Save hỏng thử phục hồi bản sao; nếu cả hai hỏng, không tự ghi đè.

## Cân bằng mới (giá trị thiết kế remake, không phải bảng VNG xác minh)
- Cấp 1, 25.000 Vàng, 20 Cỏ 4 Lá, 5 Xu; 3 chậu đất đang trồng, 3 chậu dự trữ, hạt giống và dụng cụ cơ bản. Không tặng sẵn 19 tầng chậu VIP.
- Hai tầng đầu mở sẵn. Mỗi 3 cấp mở một tầng tiếp theo; tầng 19 ở cấp 52, tầng 20 vẫn cần ngọc và điều kiện cấp. Các bản đồ mở từ cấp 5–15. Hạt giống cao cấp có điều kiện cấp.
- 13 cây chính: 15 phút đến 4 giờ (thời gian cơ bản, thay đổi theo chăm sóc). Điều chỉnh giá hạt, sản lượng, EXP. EXP lên cấp theo công thức tăng dần, bỏ thưởng 500.000 Vàng + Artemis mỗi cấp. Năng lực có tác dụng đến thu hoạch.
- Thu năng lượng lò nấm mỗi 30 phút, sò mỗi giờ, gỗ hồi 10 phút, mỏ hồi 10 phút sau thu. Sửa lỗi clover/clovers. Thêm giới hạn phần thưởng ngày, giảm thưởng demo, bỏ nạp Xu giả miễn phí, giảm thưởng sâu/bướm, chăm sóc bạn bè và một số sự kiện.
- Tự động bón phân được thực thi, tự động thu hoạch dùng chung đường tính thưởng với thao tác tay. Nhiệm vụ theo ngày, thống kê tổng không bị xóa.
- Chiến binh: chỉ số dựa cấp và sao, không cộng dồn vì mở UI, tiêu hao vật phẩm khi trang bị, giới hạn lượt đấu. Khiêu chiến nhanh dùng mô phỏng sát thương thay cho xác suất thắng dựng sẵn. Chưa phải tái tạo đầy đủ hệ chiến đấu gốc.

## Thay đổi kỹ thuật
`src/core/progression.js` và `src/core/persistence.js` chứa policy tiến trình và lưu. Cân bằng cây nằm ở `src/data/catalogs.js`. Các module cũ giữ cấu trúc. `tools/build.py` dựng HTML, `tools/verify.py` kiểm tra tài nguyên. `release/KVTM_R7_6_Original.html` là baseline không sửa. Xem `docs/R8_VALIDATION.md` để biết giới hạn kiểm thử.

## Assets
Giữ nguyên toàn bộ 434 file độc lập và 479 khai báo từ R7.6, xác minh SHA-256. ZIP_STORED, không resize/re-encode. Google Fonts vẫn là URL ngoài với fallback.

## Giới hạn
Đây là đợt triển khai nền tảng tiến trình, không phải hoàn tất mọi tính năng nguyên bản. Chưa có bảng dữ liệu gốc VNG được xác minh; cần cân bằng dài hạn, hoàn thiện hệ kinh tế cuối game, nhiệm vụ nhiều vòng, chiến binh/trang bị theo item thực, bạn bè online, sự kiện, toàn bộ hoạt động và kiểm thử hồi quy. Dữ liệu offline không chống được chỉnh localStorage/đồng hồ hệ thống. Không có backend hoặc tài khoản Online.

## Tài liệu kiến trúc R7.6 gốc
## Phát triển
- `index.html`: cấu trúc HTML và thứ tự nạp các stylesheet/script.
- `src/assets/registry.js`: tên tài nguyên runtime -> đường dẫn ảnh/âm thanh.
- `src/core/`: viewport, trạng thái, khởi tạo.
- `src/data/`: catalogue chậu, hạt giống, phân bón, vật phẩm, bạn bè.
- `src/gameplay/`: khởi tạo vườn, tương tác, chiến đấu, lò luyện nấm.
- `src/ui/`: HUD/kho, shop, popup, nâng cấp, các hoạt động, renderer UI R7.
- `src/render/`: Canvas, sprite, anchor, animation chậu/cây, game loop.
- `src/input/`: chuột, kéo thả, bàn phím, điều khiển.
- `src/platform/`: nhạc nền và âm thanh tổng hợp bằng WebAudio.
- `src/styles/`: CSS nền, theme R7 và các điều chỉnh đã tích hợp.
- `assets/`: ảnh/nhạc được trích xuất nguyên byte, phân loại theo nhóm.
- `docs/asset-manifest.json`: tất cả tên khai báo, đường dẫn, MIME, kích thước ảnh, byte, SHA-256.
- `docs/asset-sha256.txt`: checksum từng file asset duy nhất.
- `tools/verify.py`: kiểm tra checksum, danh mục và đường dẫn baseline.
- `tools/build.py`: dựng HTML tự chứa từ source hiện tại; không cần thư viện ngoài.

Sau khi sửa source, chạy:
```powershell
py tools/verify.py
py tools/build.py
```
Build xuất ra `dist/KVTM.html`. Nếu chủ động sửa hoặc thêm asset, cập nhật manifest (tên, MIME, byte, SHA-256) tương ứng. Không sửa trực tiếp bản `release/` dùng làm baseline.

