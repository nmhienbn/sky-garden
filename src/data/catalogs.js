// ===== CATALOGS =====
const POTS = {
  pot_clay: { id: "pot_clay", name: "Chậu Đất Nung", sprite: "pot_clay", goldBonus: 5, expBonus: 5, priceGold: 5000, priceXu: 2, desc: "Chậu cơ bản tăng +5% Vàng và EXP." },
  pot_porcelain: { id: "pot_porcelain", name: "Chậu Sứ Tiên", sprite: "pot_porcelain", goldBonus: 18, expBonus: 19, priceGold: 45000, priceXu: 12, desc: "Chậu sứ xanh-trắng cánh tiên, +18% Vàng và +19% EXP." },
  pot_gold: { id: "pot_gold", name: "Chậu Hoàng Kim", sprite: "pot_gold", goldBonus: 22, expBonus: 20, priceGold: 65000, priceXu: 16, desc: "Chậu vàng chạm nổi quý tộc, +22% Vàng và +20% EXP." },
  pot_frost: { id: "pot_frost", name: "Chậu Băng Tuyết", sprite: "pot_frost", goldBonus: 28, expBonus: 25, priceGold: 120000, priceXu: 25, desc: "Chậu băng Giáng Sinh lấp lánh, +28% Vàng và +25% EXP." },
  pot_pearl: { id: "pot_pearl", name: "Chậu Hồng Ngọc", sprite: "pot_pearl", goldBonus: 32, expBonus: 30, priceGold: 180000, priceXu: 32, desc: "Chậu ngọc trai hồng quý hiếm, +32% Vàng và +30% EXP." },
  pot_artemis: { id: "pot_artemis", name: "Chậu Artemis 4★", sprite: "pot_artemis", goldBonus: 45, expBonus: 45, priceGold: 350000, priceClover: 650, priceXu: 55, sale: true, desc: "Chậu Thần Thoại Artemis tăng +45% Vàng và EXP." },
  pot_poseidon: { id: "pot_poseidon", name: "Chậu Poseidon 5★", sprite: "pot_poseidon", goldBonus: 60, expBonus: 55, priceGold: 550000, priceClover: 950, priceXu: 80, sale: true, desc: "Chậu Thần Biển Poseidon cực phẩm, +60% Vàng và +55% EXP." },
  pot_elf_m: { id: "pot_elf_m", name: "Chậu Tiên Rừng Nam", sprite: "pot_elf_m", goldBonus: 38, expBonus: 38, priceGold: 220000, priceXu: 40, desc: "Tiểu thần rừng bảo hộ tầng mây." },
  pot_elf_f: { id: "pot_elf_f", name: "Chậu Tiên Rừng Nữ", sprite: "pot_elf_f", goldBonus: 40, expBonus: 42, priceGold: 250000, priceXu: 44, desc: "Nữ thần thiên nhiên tăng mạnh EXP thu hoạch." },
  pot_ruby_wing: { id: "pot_ruby_wing", name: "Chậu Hồng Ngọc Thiên Thần 5★", sprite: "pot_ruby_wing", goldBonus: 65, expBonus: 62, priceGold: 620000, priceXu: 90, sale: true, desc: "Chậu pha lê Hồng Ngọc cánh thiên thần cực hiếm, +65% Vàng & +62% EXP." },
  pot_crystal_swan: { id: "pot_crystal_swan", name: "Chậu Song Nga Pha Lê 5★", sprite: "pot_crystal_swan", goldBonus: 68, expBonus: 65, priceGold: 680000, priceXu: 95, sale: true, desc: "Chậu Pha Lê cầu vồng Song Nga lấp lánh, +68% Vàng & +65% EXP." },
  pot_jade_dragon: { id: "pot_jade_dragon", name: "Chậu Ngọc Long Vương 5★", sprite: "pot_jade_dragon", goldBonus: 72, expBonus: 68, priceGold: 750000, priceXu: 110, desc: "Chậu Bạch Ngọc chạm Rồng Vàng Hoàng Gia, +72% Vàng & +68% EXP." },
  pot_ocean_mermaid: { id: "pot_ocean_mermaid", name: "Chậu Mỹ Nhân Ngư Biển Xanh 5★", sprite: "pot_ocean_mermaid", goldBonus: 75, expBonus: 72, priceGold: 820000, priceXu: 120, sale: true, desc: "Chậu sóng biển Sapphire huyền thoại, +75% Vàng & +72% EXP." },
  pot_leo:           { id: "pot_leo",           name: "Chậu Sư Tử Hoàng Kim 5★",      sprite: "pot_leo",           goldBonus: 78, expBonus: 75, priceGold: 880000, priceXu: 125, sale: true, desc: "Chậu Sư Tử vàng rực cùng Tiên Rừng huyền thoại (+78% Vàng / +75% EXP)" },
  pot_libra:         { id: "pot_libra",         name: "Chậu Thiên Bình Pha Lê 5★",    sprite: "pot_libra",         goldBonus: 80, expBonus: 78, priceGold: 920000, priceXu: 132, sale: true, desc: "Chậu Thiên Bình pha lê xanh ngân hà lấp lánh (+80% Vàng / +78% EXP)" },
  pot_gemini:        { id: "pot_gemini",        name: "Chậu Song Tử Tím Mộng Mơ 5★",  sprite: "pot_gemini",        goldBonus: 82, expBonus: 80, priceGold: 960000, priceXu: 140, sale: true, desc: "Chậu Song Tử tím pha lê trên mây hồng (+82% Vàng / +80% EXP)" },
  pot_phoenix_flame: { id: "pot_phoenix_flame", name: "Chậu Phượng Hoàng Lửa 5★",     sprite: "pot_phoenix_flame", goldBonus: 85, expBonus: 82, priceGold: 1050000, priceXu: 155, sale: true, desc: "Chậu Phượng Hoàng lửa hoàng kim bất tử (+85% Vàng / +82% EXP)" },
  pot_fire_empress:  { id: "pot_fire_empress",  name: "Chậu Hỏa Thần Cánh Rực 5★",    sprite: "pot_fire_empress",  goldBonus: 88, expBonus: 86, priceGold: 1150000, priceXu: 168, sale: true, desc: "Chậu chiến thần cánh lửa hoàng kim rực cháy (+88% Vàng / +86% EXP)" },
  pot_forest_fairy:  { id: "pot_forest_fairy",  name: "Chậu Tiên Rừng Pha Lê Tím 5★", sprite: "pot_forest_fairy",  goldBonus: 86, expBonus: 84, priceGold: 1100000, priceXu: 160, sale: true, desc: "Chậu pha lê tím xoáy cùng tiên nữ cánh lục (+86% Vàng / +84% EXP)" },
  pot_ice_spirit:    { id: "pot_ice_spirit",    name: "Chậu Băng Tinh Cầu Lam 5★",    sprite: "pot_ice_spirit",    goldBonus: 84, expBonus: 84, priceGold: 1020000, priceXu: 150, sale: true, desc: "Chậu băng tinh ngọc lam đôi mắt hồng ngọc (+84% Vàng / +84% EXP)" },
  pot_lotus_gold:    { id: "pot_lotus_gold",    name: "Chậu Sen Ngọc Phượng Hoàng 5★",sprite: "pot_lotus_gold",    goldBonus: 90, expBonus: 88, priceGold: 1250000, priceXu: 180, sale: true, desc: "Chậu sen ngọc lục bảo chạm phượng vàng (+90% Vàng / +88% EXP)" },
  pot_taurus:        { id: "pot_taurus",        name: "Chậu Kim Ngưu Hoàng Kim 5★",   sprite: "pot_taurus",        goldBonus: 84, expBonus: 81, priceGold: 990000,  priceXu: 148, sale: true, desc: "Chậu Kim Ngưu chạm vàng ngọc đỏ uy nghiêm trên mây (+84% Vàng / +81% EXP)" },
  pot_sagittarius:   { id: "pot_sagittarius",   name: "Chậu Nhân Mã Xạ Thủ 5★",       sprite: "pot_sagittarius",   goldBonus: 88, expBonus: 85, priceGold: 1120000, priceXu: 165, sale: true, desc: "Chậu Nhân Mã áo choàng đỏ giương cung vàng huyền thoại (+88% Vàng / +85% EXP)" },
  pot_demeter:       { id: "pot_demeter",       name: "Chậu Demeter 5★",              sprite: "pot_demeter",       goldBonus: 89, expBonus: 86, priceGold: 1180000, priceXu: 170, sale: true, desc: "Nữ thần mùa màng Demeter (+89% Vàng / +86% EXP)" },
  pot_hera:          { id: "pot_hera",          name: "Chậu Hera 5★",                 sprite: "pot_hera",          goldBonus: 90, expBonus: 88, priceGold: 1220000, priceXu: 178, sale: true, desc: "Nữ hoàng Olympus Hera lông công hoàng gia (+90% Vàng / +88% EXP)" },
  pot_hestia:        { id: "pot_hestia",        name: "Chậu Hestia 5★",               sprite: "pot_hestia",        goldBonus: 92, expBonus: 90, priceGold: 1280000, priceXu: 185, sale: true, desc: "Nữ thần lửa thiêng Hestia rực sáng (+92% Vàng / +90% EXP)" },
  pot_hermes:        { id: "pot_hermes",        name: "Chậu Hermes 5★",               sprite: "pot_hermes",        goldBonus: 95, expBonus: 92, priceGold: 1350000, priceXu: 195, sale: true, desc: "Thần tốc độ Hermes đôi cánh thần thoại (+95% Vàng / +92% EXP)" },
  pot_square_gold: { id: "pot_square_gold", name: "Chậu Hoàng Kim Thạch 5★", sprite: "pot_square_gold", goldBonus: 96, expBonus: 94, priceGold: 1450000, priceXu: 205, sale: true, desc: "Chậu vàng ô vuông trên đế đá, +96% Vàng và +94% EXP." },
  pot_artemis_classic: { id: "pot_artemis_classic", name: "Chậu Artemis Cổ Điển 5★", sprite: "pot_artemis_classic", goldBonus: 98, expBonus: 96, priceGold: 1600000, priceXu: 225, sale: true, desc: "Biến thể trăng khuyết pha lê của Artemis, +98% Vàng và +96% EXP." },
  pot_kirin: { id: "pot_kirin", name: "Chậu Kì Lân", sprite: "pot_kirin", goldBonus: 100, expBonus: 98, priceGold: 1750000, priceXu: 245, requiredLevel: 145, sale: true, desc: "Chậu Kì Lân (ảnh AI), +100% Vàng và +98% EXP." },
  pot_diamond: { id: "pot_diamond", name: "Chậu Kim Cương", sprite: "pot_diamond", goldBonus: 102, expBonus: 100, priceGold: 1900000, priceXu: 265, requiredLevel: 150, sale: true, desc: "Chậu Kim Cương (ảnh AI), +102% Vàng và +100% EXP." },
  pot_cloud_sea: { id: "pot_cloud_sea", name: "Chậu Biển Mây", sprite: "pot_cloud_sea", goldBonus: 104, expBonus: 102, priceGold: 2050000, priceXu: 285, requiredLevel: 155, sale: true, desc: "Chậu Biển Mây (ảnh AI), +104% Vàng và +102% EXP." },
  pot_aries: { id: "pot_aries", name: "Chậu Bạch Dương", sprite: "pot_aries", goldBonus: 106, expBonus: 104, priceGold: 2200000, priceXu: 305, requiredLevel: 160, sale: true, desc: "Chậu Bạch Dương (ảnh AI), +106% Vàng và +104% EXP." }
};

const SEEDS = {
  flw_purple: { id: "flw_purple", name: "Hoa Lan Tím", sprite: "flw_purple", growSec: 1800, gold: 550, exp: 38, priceGold: 250, priceXu: 1 },
  flw_pink: { id: "flw_pink", name: "Hoa Hồng Chùm", sprite: "flw_pink", growSec: 3600, gold: 1000, exp: 65, priceGold: 480, priceXu: 2 },
  flw_red: { id: "flw_red", name: "Hoa Đỏ Tầng 19", sprite: "flw_red", growSec: 10800, gold: 15000, exp: 480, priceGold: 5000, priceXu: 3 },
  flw_flame: { id: "flw_flame", name: "Hoa Lửa Thần", sprite: "flw_flame", growSec: 14400, gold: 23000, exp: 650, priceGold: 8000, priceXu: 4 },
  flw_snow: { id: "flw_snow", name: "Hoa Tuyết Trắng", sprite: "flw_snow", growSec: 5400, gold: 2600, exp: 150, priceGold: 1350, priceXu: 2 },
  flw_rose: { id: "flw_rose", name: "Hoa Hồng Nhung", sprite: "flw_rose", growSec: 7200, gold: 4000, exp: 230, priceGold: 2000, priceXu: 2 },
  flw_sunflower: { id: "flw_sunflower", name: "Hoa Hướng Dương", sprite: "flw_sunflower", growSec: 9000, gold: 6500, exp: 330, priceGold: 3100, priceXu: 2 },
  crop_onion: { id: "crop_onion", name: "Củ Hành Tây", sprite: "crop_onion", growSec: 7200, gold: 12000, exp: 380, priceGold: 4000, priceClover: 120, priceXu: 5, isVeg: true },
  crop_cucumber: { id: "crop_cucumber", name: "Dưa Leo Khổng Lồ", sprite: "crop_cucumber", growSec: 14400, gold: 24500, exp: 650, priceGold: 8500, priceClover: 180, priceXu: 7, isVeg: true },
  crop_tomato: { id: "crop_tomato", name: "Cà Chua Vương Quốc", sprite: "crop_tomato", growSec: 10800, gold: 18000, exp: 520, priceGold: 6000, priceXu: 5, isVeg: true },
  crop_monster: { id: "crop_monster", name: "Hoa Quái Vật", sprite: "crop_monster", growSec: 10800, gold: 17000, exp: 500, priceGold: 5500, priceClover: 150, priceXu: 6 },
  flw_jelly: { id: "flw_jelly", name: "Nấm Sứa Xanh", sprite: "flw_jelly", growSec: 5400, gold: 9500, exp: 300, priceGold: 3200, priceClover: 100, priceXu: 4 },
  flw_coral: { id: "flw_coral", name: "San Hô Đêm", sprite: "flw_coral", growSec: 14400, gold: 21000, exp: 620, priceGold: 7000, priceClover: 160, priceXu: 6 },
  flw_marigold: { id: "flw_marigold", name: "Cúc Vạn Thọ", sprite: "flw_marigold", growSec: 5400, gold: 2400, exp: 140, priceGold: 1200, priceXu: 2 },
  flw_radish: { id: "flw_radish", name: "Củ Cải Tinh Nghịch", sprite: "flw_radish", growSec: 7200, gold: 9000, exp: 320, priceGold: 3000, priceXu: 3, isVeg: true },
  crop_bean_red: { id: "crop_bean_red", name: "Đậu Đỏ", sprite: "crop_bean_red", growSec: 21600, gold: 36000, exp: 900, priceGold: 12000, priceClover: 220, priceXu: 8, isVeg: true }
};

const FERTILIZERS = {
  fert_1: { id: "fert_1", name: "Nước Thần Tím", sprite: "fert_1", boost: 0.4, priceGold: 6000, priceXu: 1, desc: "Cộng 40% tiến độ sinh trưởng và tưới nước cho cây." },
  fert_2: { id: "fert_2", name: "Phân Cam 2:00", sprite: "fert_2", boost: 0.55, priceGold: 9000, priceXu: 2, desc: "Cộng 55% tiến độ sinh trưởng." },
  fert_3: { id: "fert_3", name: "Nước Tinh Khiết", sprite: "fert_3", boost: 0.35, priceGold: 5000, priceXu: 1, desc: "Cộng 35% tiến độ sinh trưởng và tưới nước cho cây." },
  fert_4: { id: "fert_4", name: "Phân Tím 0:30", sprite: "fert_4", boost: 0.65, priceGold: 11000, priceXu: 2, desc: "Cộng 65% tiến độ sinh trưởng." },
  fert_5: { id: "fert_5", name: "Phân Lá Xanh 1:00", sprite: "fert_5", boost: 0.75, priceGold: 13000, priceXu: 3, desc: "Cộng 75% tiến độ sinh trưởng." },
  fert_6: { id: "fert_6", name: "Phân Bón Hoàng Kim", sprite: "fert_6", boost: 1.0, priceGold: 18000, priceClover: 90, priceXu: 4, sale: true, desc: "Làm cây nở hoa chín ngay lập tức!" },
  fert_7: { id: "fert_7", name: "Phân Sương Xanh", sprite: "fert_7", boost: 0.8, priceGold: 15000, priceXu: 3, desc: "Cộng 80% tiến độ sinh trưởng." },
  fert_8: { id: "fert_8", name: "Túi Phân Ngọc Lam", sprite: "fert_8", boost: 1.0, priceGold: 20000, priceClover: 110, priceXu: 5, desc: "Chín tức thì mọi loại hoa thần thoại!" }
};

const DECORS = {
  dec_mask:     { id: "dec_mask",     name: "Mặt Nạ Thổ Dân Ngà Trắng", sprite: "dec_mask",     w: 36, h: 64, bonus: 15, priceGold: 85000,  priceXu: 18, desc: "Treo dưới đáy mây tầng trên, tăng +15% Vàng và EXP." },
  dec_lantern:  { id: "dec_lantern",  name: "Đèn Lồng Trung Thu",       sprite: "dec_lantern",  w: 34, h: 74, bonus: 16, priceGold: 90000,  priceXu: 18, desc: "Đèn lồng cam tỏa sáng ấm áp, tăng +16% Vàng và EXP." },
  dec_bauble:   { id: "dec_bauble",   name: "Quả Châu Giáng Sinh Hồng", sprite: "dec_bauble",   w: 38, h: 72, bonus: 18, priceGold: 110000, priceXu: 22, desc: "Quả châu nơ đỏ lá thông Noel, tăng +18% Vàng và EXP." },
  dec_clover:   { id: "dec_clover",   name: "Cỏ 4 Lá Ngọc Bích",        sprite: "dec_clover",   w: 44, h: 72, bonus: 12, priceGold: 55000,  priceClover: 250, priceXu: 12, desc: "Treo dưới đáy mây tầng trên, tăng +12% EXP." },
  dec_chime:    { id: "dec_chime",    name: "Chuông Gió Mây",           sprite: "dec_chime",    w: 32, h: 74, bonus: 10, priceGold: 45000,  priceXu: 10, desc: "Treo dưới đáy mây tầng trên, tăng +10% Vàng và EXP." },
  dec_fairy:    { id: "dec_fairy",    name: "Tiên Nữ Xích Đu",          sprite: "dec_fairy",    w: 48, h: 76, bonus: 18, priceGold: 95000,  priceXu: 20, desc: "Treo dưới đáy mây tầng trên, tăng +18% EXP và Vàng." },
  dec_fan:      { id: "dec_fan",      name: "Quạt Giấy Xanh Ngọc",      sprite: "dec_fan",      w: 50, h: 58, bonus: 14, priceGold: 72000,  priceXu: 15, desc: "Quạt giấy xanh chỏm lông trắng cổ điển, tăng +14% EXP." },
  dec_medal:    { id: "dec_medal",    name: "Huy Chương Chiến Binh",    sprite: "dec_medal",    w: 38, h: 68, bonus: 20, priceGold: 130000, priceXu: 25, desc: "Huy chương vàng sao danh dự, tăng +20% Vàng và EXP." },
  dec_swan:     { id: "dec_swan",     name: "Thiên Nga Pha Lê Bạc",     sprite: "dec_swan",     w: 38, h: 74, bonus: 22, priceGold: 150000, priceXu: 28, desc: "Thiên nga pha lê đính ngọc hồng, tăng +22% Vàng và EXP." },
  dec_crescent: { id: "dec_crescent", name: "Trăng Khuyết Sao Băng",    sprite: "dec_crescent", w: 40, h: 74, bonus: 24, priceGold: 165000, priceXu: 30, desc: "Trăng vàng sao lấp lánh cực phẩm, tăng +24% Vàng và EXP." }
};

const MUSH_DECORS = {
  mush_dec_fern:       { id: "mush_dec_fern",       type: "mush_decor",    name: "Bụi Dương Xỉ Tím Phát Sáng", sprite: "mush_dec_fern",       bonusExp: 3, bonusGold: 2, priceGold: 25000, priceXu: 4, desc: "Bụi dương xỉ tím lấp lánh ánh sao đặt trang trí Rừng Nấm Đêm (+3% EXP / +2% Vàng)" },
  mush_dec_cluster:    { id: "mush_dec_cluster",    type: "mush_decor",    name: "Cụm Nấm Tím Huyền Ảo",      sprite: "mush_dec_cluster",    bonusExp: 3, bonusGold: 3, priceGold: 30000, priceXu: 5, desc: "Cụm nấm tím cam xanh phát sáng rực rỡ trong Rừng Nấm Đêm (+3% EXP / +3% Vàng)" },
  mush_dec_neon:       { id: "mush_dec_neon",       type: "mush_decor",    name: "Khóm Nấm Neon & Cỏ Sao",    sprite: "mush_dec_neon",       bonusExp: 2, bonusGold: 3, priceGold: 28000, priceXu: 5, desc: "Khóm nấm neon cùng cỏ sao xanh lam trang trí Rừng Nấm Đêm (+2% EXP / +3% Vàng)" },
  mush_dec_bush:       { id: "mush_dec_bush",       type: "mush_decor",    name: "Cỏ Rừng Phát Sáng",         sprite: "mush_dec_bush",       bonusExp: 2, bonusGold: 2, priceGold: 18000, priceXu: 3, desc: "Thảm cỏ xanh phát sáng lung linh đặt quanh bệ chậu Rừng Nấm Đêm (+2% EXP / +2% Vàng)" },
  mush_dec_purple:     { id: "mush_dec_purple",     type: "mush_decor",    name: "Nấm Tím Đèn Đêm",           sprite: "mush_dec_purple",     bonusExp: 2, bonusGold: 2, priceGold: 20000, priceXu: 3, desc: "Cây nấm tím phát sáng dịu nhẹ trong Rừng Nấm Đêm (+2% EXP / +2% Vàng)" },
  mush_dec_orange:     { id: "mush_dec_orange",     type: "mush_decor",    name: "Nấm Cam Đèn Lồng",          sprite: "mush_dec_orange",     bonusExp: 2, bonusGold: 2, priceGold: 20000, priceXu: 3, desc: "Cây nấm cam ánh vàng ấm áp trang trí Rừng Nấm Đêm (+2% EXP / +2% Vàng)" },
  mush_dec_glowflower: { id: "mush_dec_glowflower", type: "mush_decor",    name: "Hoa Cỏ Đêm Lung Linh",      sprite: "mush_dec_glowflower", bonusExp: 3, bonusGold: 2, priceGold: 24000, priceXu: 4, desc: "Khóm hoa cỏ đêm tỏa ánh sáng tím hồng trong Rừng Nấm Đêm (+3% EXP / +2% Vàng)" }
};

const CARE_ITEMS = {
  tool_watering_can: { id: "tool_watering_can", type: "water",     name: "Bình Tưới Nước",   sprite: "tool_watering_can", priceGold: 0,     priceXu: 0, desc: "Tưới nước giúp cây hết khát, đạt 100% tốc độ lớn, không cộng tiến độ tức thì!" },
  bug_net:           { id: "bug_net",           type: "bug_net",   name: "Vợt Bắt Bọ",       sprite: "hud_net",           priceGold: 0,     priceXu: 0, desc: "Cầm Vợt lướt hoặc nhấp để tự tay bắt Bướm & Sâu bọ lấy Cỏ 4 Lá + Vàng!" },
  item_banana:       { id: "item_banana",       type: "banana",    name: "Nải Chuối Vàng",   sprite: "item_banana",       priceGold: 350, priceXu: 2, desc: "Cho Khỉ giữ tầng ăn để tăng +10% EXP và tự động bắt sâu trong 30 phút." },
  item_lollipop:     { id: "item_lollipop",     type: "lollipop",  name: "Kẹo Mút Tiên Nữ",  sprite: "item_lollipop",     priceGold: 600, priceXu: 2, desc: "Cho Nàng Tiên Vương Quốc Trên Mây ăn kẹo để hết đói, tăng +20% EXP & tự động bắt bướm!" },
  bug_spray:         { id: "bug_spray",         type: "bug_spray", name: "Thuốc Xịt Sâu",    sprite: "fert_3",            priceGold: 8000,  priceXu: 1, desc: "Xịt hoặc lướt qua các chậu hoa để diệt sâu bọ, nhận thưởng Vàng & EXP." },
  bug_caterpillar:   { id: "bug_caterpillar",   type: "bug",       name: "Sâu Xanh",         sprite: "bug_caterpillar",   priceGold: 3000,  priceXu: 1, desc: "Thả sâu lên cây hoa đang trồng (bắt lại để kiếm thêm EXP & Vàng)." },
  bug_beetle:        { id: "bug_beetle",        type: "bug",       name: "Bọ Cánh Cứng",     sprite: "bug_beetle",        priceGold: 3500,  priceXu: 1, desc: "Thả bọ lên cây hoa đang trồng (bắt lại để kiếm thêm EXP & Vàng)." }
};

const GUARDIAN_PETS = {
  pet_monkey:   { id: "pet_monkey",   type: "pet", name: "Khỉ Giữ Tầng",     sprite: "pet_monkey_happy", hungrySprite: "pet_monkey_hungry", expBonus: 10, priceGold: 120000, priceXu: 15, desc: "Thú giữ tầng: đặt lên tầng mây, cho ăn chuối tăng +10% EXP & tự bắt sâu!" },
  pet_squirrel: { id: "pet_squirrel", type: "pet", name: "Sóc Lửa Giữ Tầng", sprite: "pet_squirrel",     hungrySprite: "pet_squirrel",      expBonus: 12, priceGold: 180000, priceXu: 22, desc: "Thú giữ tầng: đặt lên tầng mây, cho ăn chuối tăng +12% EXP & tự bắt sâu!" },
  pet_dolphin:  { id: "pet_dolphin",  type: "pet", name: "Cá Heo Bay",       sprite: "pet_dolphin",      hungrySprite: "pet_dolphin",       expBonus: 15, priceGold: 260000, priceXu: 32, desc: "Thú giữ tầng: đặt lên tầng mây, cho ăn chuối tăng +15% EXP & tự bắt sâu!" },
};

const SPECIAL_ITEMS = {
  item_banana: CARE_ITEMS.item_banana,
  item_lollipop: CARE_ITEMS.item_lollipop,
  bug_spray: CARE_ITEMS.bug_spray,
  gem_rainbow: { id: "gem_rainbow", name: "Ngọc Ngũ Sắc", sprite: "gem_rainbow", desc: "Mở và nâng cấp Tầng Mây Ngũ Sắc đến cấp 5. Nhận qua nhiệm vụ Ngũ Sắc.", rewardOnly: true },
  gem_moonstone: { id: "gem_moonstone", name: "Đá Mặt Trăng", sprite: "gem_moonstone", desc: "Thu hoạch tại Tầng Mây Ngũ Sắc để có cơ hội nhận; dùng tại Giếng Thần.", rewardOnly: true },
  item_vial_pink: { id: "item_vial_pink", name: "Viên Ngọc Thần", sprite: "gem_divine", priceGold: 270000, priceXu: 20, singlePurchase: true, desc: "Mỗi lần chỉ mua 1 viên. Dùng mở tầng mây khi đủ cấp: cấp 3 mở tầng 2, cấp 15 mở tầng 3, cấp 30 mở tầng 4." },
  item_vial_orange: { id: "item_vial_orange", name: "Viên Ngọc Cam", sprite: "gem_orange", priceGold: 15000000, priceXu: 200, desc: "Tầng 10 cần 5 Ngọc Cam và 1 Ngọc Thần; tầng 20 cần 120 Ngọc Cam và 1 Ngọc Thần. Có thể nhận từ nhiệm vụ mở tầng." }
};

const WAREHOUSE_ITEMS = [
  { id: "wh_log", name: "Khúc Gỗ Cổ Thụ", sprite: "wh_log", count: 26 },
  { id: "wh_vortex", name: "Xoáy Ma Thuật Tím", sprite: "wh_vortex", count: 49 },
  { id: "wh_rings", name: "Nhẫn Vàng Hoàng Gia", sprite: "wh_rings", count: 1 },
  { id: "wh_stamp_sun", name: "Tem Hoa Hướng Dương", sprite: "wh_stamp_sun", count: 5 },
  { id: "wh_gem_fire", name: "Ngọc Lửa Phép", sprite: "wh_gem_fire", count: 50 },
  { id: "wh_stamp_dand", name: "Tem Bồ Công Anh", sprite: "wh_stamp_dand", count: 3 },
  { id: "wh_claypot", name: "Chậu Cổ Điển", sprite: "wh_claypot", count: 55 },
  { id: "wh_plate", name: "Mảnh Gốm Sứ Xanh", sprite: "wh_plate", count: 4065 }
];

const FRIENDS = [
  { rank: 1, name: "Vua cutegavip1101", lvl: 1604, sprite: "char_cowboy" },
  { rank: 2, name: "Nguyễn Hoàng Quốc", lvl: 707, sprite: "char_girl" },
  { rank: 3, name: "Tiên Mây Trắng", lvl: 692, sprite: "char_fairy" },
  { rank: 4, name: "Chiến Binh Cà Chua", lvl: 682, sprite: "war_tomato" },
  { rank: 5, name: "Dưa Leo Vương", lvl: 614, sprite: "war_cucumber" },
  { rank: 6, name: "Ông Già Noel", lvl: 557, sprite: "npc_santa" },
  { rank: 7, name: "Hành Tây Hiệp Sĩ", lvl: 500, sprite: "war_onion" },
  { rank: 8, name: "Cà Tím Phù Thủy", lvl: 497, sprite: "war_eggplant" }
];

