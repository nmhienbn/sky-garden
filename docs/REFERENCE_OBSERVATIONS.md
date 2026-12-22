# Observations from user-supplied screenshots (2026-12-22)

Eight files were supplied, six of them unique. They are study references only and must not ship. "Checked" means opened a second time by the reviewing agent; the other files were only described by `kvtm-visual-researcher`, whose layout descriptions are usable but whose small text and numbers are not. No values are recorded here for that reason.

| File (`uploads/<id>/image.png`) | SHA-256 | Status |
| --- | --- | --- |
| `7768807e…`, `3346ced5…` (identical) | `00b4f9a3976df9f4a25287317aad71c5b30336960353d3ecbd187e18ee47615d` | Checked |
| `952894ea…`, `5046d02c…` (identical) | `6e62df97b0a4b6b46e905aa8bc07e5e4f15089c76a1f5f8f6a672d8f749a682f` | Checked |
| `9607126e…` | `954f63b178eb959ea90f15a5361516b647614c303521d3968afd70bd277959ad` | Agent only |
| `b196bc7b…` | `702eaf02bf6b8eda67f87bd594bcbb614351bdc1ad3c9c1e26fa13e2f29352c6` | Agent only |
| `3e2221cb…` | `f8dbe68eba3439a2146dc686f077ac0dde39ccb08bce6e9e6de0b787786cd79d` | Agent only |
| `28f29ac3…` | `2785d3b8473cd5a513015ad3178c43821065e5d2b9186762a786879584923ccd` | Agent only |

## Checked: `00b4f9a3…` (garden with castle and mountain background)

- Top left: framed avatar with a star column on its left, the level under it, then three currency lines (gold, green, red).
- Beanstalk with birds on the left edge; one cloud floor holding 9 pots in a row; the floor bonus (percent, star, percent, coin) sits at the lower right of the floor.
- Right edge, top to bottom: photo/stamp icon, shovel, starburst "MỚI" badge, garden icon, up arrow, down arrow, house icon, further icons.
- Bottom: a row of tool icons above a brown **friend strip**. Each numbered slot has a square picture, a level number and a name. "Bảo vệ" is at the far left and "Mời bạn" at the far right, next to a small version number.

## Checked: `6e62df97…` (day garden, two cloud floors)

- Same avatar and currency block at top left, beanstalk on the left, 9 columns per floor, a row of hanging decorations above each plant row, and the floor bonus at the right of the floor.
- Bottom: stone-like category tabs above a blue **seed bar** showing item pictures with counts, inside a vine-shaped frame; shop button at the far left.
- A line along the bottom reads as a VNG copyright notice. That supports a VNG build, but the image alone does not settle which client or date.

## Agent only (layout, unconfirmed)

- `954f63b1…` and `702eaf02…`: night themes (dark sky; a full moon in the second) with several plant rows on cloud floors.
- `f8dbe68e…`: two cloud floors with letter-shaped decorations spelling words across the rows.
- `2785d3b8…`: day garden, two rows of pots with tall pink/red blossoms.

## Use in the remake

The bottom bar switches content by mode: a friend strip in one screenshot, a seed bar in the other. Slot count, order and behaviour beyond this are `unknown`. Any copy of this layout is `remake-design` informed by these screenshots.

## Downloaded references: pot/plant visual survey (2026-12-22)

These observations describe pixels only. They do not establish a per-file URL, client version, item name or gameplay rule. Counts below are approximate because several images are small/compressed. No small-text price, stat or bonus value is accepted as evidence.

| File | SHA-256 prefix | Inspected result |
| --- | --- | --- |
| `blog-decor.jpg` | `187a45bc…` | Two cloud terraces with repeated pink bouquet plants in red/pink square containers with blue/teal side ornament; additional hanging decorations. |
| `blog-garden.jpg` | `c0923670…` | Two cloud terraces, each with about nine pink-flowering plants in blue-green ornate basket-like pots. |
| `blog-items.jpg` | `05194dcb…` | Shop grid with 18 colourful plant sprites in several colour families; individual names and prices are not reliable at this resolution. |
| `blog-main.jpg` | `b617eb5f…` | Logo/title artwork only; no usable pot or plant reference. |
| `blog-quest.jpg` | `966cddca…` | Quest dialog with small decorative yellow/orange potted flowers around the edges; not a planting grid. Agent-only text reads include flower names, but these require a checked crop or primary source before use. |
| `blog-shop.jpg` | `cc5d2bef…` | Shop shelves containing several terracotta bowl pots and other decorative vessels; names and prices unreadable. |
| `gamek-battle.jpg` | `3402d680…` | Arena creatures resembling vegetables; not evidence for farm pots/plants. |
| `gamek-firefly.jpg` | `494f0d11…` | Dense cave garden with pale ornate pots holding pink flowers, green leafy plants in dark pots, violet bushes and other glowing plants. Exact grid and names unknown. |
| `gamek-garden.jpg` | `9f9ceffd…` | One cloud row of roughly 8–9 similar orange-red round pots with green growth and a yellow glowing band. |
| `yt-golden-castle-2012.jpg` | `a1527d57…` | Browser-embedded garden capture with orange round pots/sprouts, teal crystalline vessels and yellow star/lotus-like flowers. The visible Zing Me page does not by itself prove web-client rules. |
| `yt-zing-2014.jpg` | `7b7919eb…` | Two cloud shelves with rows of empty orange-brown terracotta pots; no planted crop visible. |
| `tienphong-2015.avif` | `0f1920c9…` | **NOT INSPECTED:** the visual agent could not decode AVIF. Do not describe its contents. |

Use these only as art-direction leads. A remake sprite inspired by a silhouette/colour family is `remake-design`, not recovered VNG art and not proof of a name, tier or statistic.

## Primary-page cross-checks (2026-12-22)

These pages were opened directly, rather than inferred from the LLM-assisted compilations:

- `http://we-are-one-game.blogspot.com/2014/02/cac-loai-chau-trong-khu-vuon-tren-may.html` — describes pots acquired from the shop, upgrades, events and quests; upgrade/store/move actions; upgrades changing appearance and improving yield; and arrangement/intercropping as a consideration. The article also links a downloadable client, so it does **not** establish that every statement is Zing Me Web. Treat version-specific mechanics as `unknown` until corroborated.
- `https://kvtm.fandom.com/vi/wiki/Ch%E1%BA%ADu_%C4%90%E1%BB%93ng` — its navigation lists mobile-reference plant/pot families and the page says Chậu Đồng upgrades from Chậu Đất. Per `docs/RULES_AND_ROADMAP.md` §1, this is `mobile-only`, not Web evidence.
- `https://khuvuontrenmay.wordpress.com/2014/09/18/sky-garden/` — describes buying pots and seeds, watering/fertilizing, harvesting, Zing Me account creation and up to nine pots per cloud floor. It supports the already-recorded general garden loop, not any new crop/pot name or balance value.

None of these pages supplies a verified name, price, grow time or upgrade statistic for `flw_marigold`, `flw_radish`, `pot_artemis_classic` or `pot_square_gold`. Their use in the remake remains `remake-design`.

## 2013 player blog: Lâu Đài Vàng combat, gear and pots (read in full 2026-12-22)

Source: `http://laudaivang.blogspot.com/2013/` (HTML SHA-256 `69b985adb74e820948e00667a2d5f30c6b1454e633bc0386755dbe254c6493b1`) and
`http://laudaivang.blogspot.com/2013/04/cach-kiem-iem-may-man.html` (`64be8088e1872c17789d24bdf592e72b852a11e6a7d9db48bb4059c3a1626ece`).
A player's posts about Sky Garden on Zing Me, some citing the official Zing blog. Label: `verified-web`
(community source, 2013). It shows the game at that time, not every version. The page HTML changes, so the hash
only identifies this download.

**Gear.** Slots: Nón, Áo, Vũ khí, Trang Sức, plus gems (`ép ngọc`). Tiers from low to high: Xanh, Bạc, Tím, Vàng.
Silver fusing needs a level 2 chest. Gear is bought with Điểm may mắn or Xu, or dropped by bosses.

**Evolution (`Tiến hóa`).** Maximum warrior level at the time: 100. At 100 the warrior shows 1 star and the button.
Choose one direction: Sinh lực, Tấn công or Cuồng nộ. Each attempt costs 5.000 Điểm may mắn and 500 Bươm Bướm, whether
it succeeds or fails. Success resets the warrior to level 1. The writer saw a displayed chance of 38%.
Warriors named: Cà Chua, Khoai Tây, Lê, Củ Hành, Cà Tím.

**Bosses of Vùng Đất Thép.**

| Boss | Sức mạnh | Sinh lực | Tấn công |
| --- | ---: | ---: | ---: |
| Quân Sư Khoai Mì | 10237 | 8000 | 350 |
| Nội Gián Hành Trần | 12600 | 10000 | 400 |
| Phó Tướng Khoai Môn | 17062 | 14000 | 450 |
| Đại Tướng Khoai Sọ | 21525 | 18000 | 500 |
| Hoa Thần Lửa | 24670 | 21000 | 500 |
| Hoa Độc | 33075 | 28000 | 700 |

Our inference, not stated by the source: `Sức mạnh = floor(1.05 × (Sinh lực + 5 × Tấn công))` gives five of the six
rows exactly and 24675 instead of 24670 for Hoa Thần Lửa.

**Thế Giới Người Khổng Lồ.** Opens with 100 mảnh bản đồ. Areas: Hoang Mạc, Khu Rừng Kỳ Bí, Hang Tử Thần, each with 22 star
points (18 fights each) and one boss: Xương Rồng Đỏ, Đại Thụ, Khổng Lồ Một Mắt. Khổng Lồ Hai Đầu is at star point 219 and
gives the thiên thạch that opens a sixth warrior slot. Drops: Trượng Trường Sinh (+500 sát thương, +3% cuồng nộ),
Ngọc Lửa (+410 sinh lực, +52 tấn công, +10% cuồng nộ), Vương Miện Phép (+1500 sinh lực, +15 tấn công).

**Pots named.** Upgraded: Phượng Hoàng, Kì Lân, Kim Cương, Hỏa Long, Ốc Vàng, Hồng Ngọc. Event: Biển Mây, Thủy Sinh.
Lâu Đài Vàng: Sư Tử, Kim Ngưu, Bạch Dương, Song Tử. **Plants named:** Cây San Hô (about 7 h), Đậu Xanh (6 h), Đậu Đỏ,
Đậu Vàng. Beans give a spin for luck points, pots, EXP or bugs. The source gives names only: no pictures of them were
inspected, and no pot statistics are given.
