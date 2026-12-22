// ===== STATE =====
function stateGearItem(id, slot, stars) {
  const sprites = { helm: "gear_helm", armor: "gear_armor", weapon: "gear_weapon", gem1: "gear_gem", gem2: "gear_ring", gem3: "orb_red", gem4: "orb_blue" };
  return { id, slot, name: `Trang bị ${stars}★`, sprite: sprites[slot], stars };
}

const STATE = {
  map: "ground", floorBottom: 1, lastWheelAt: 0,
  level: 469, exp: 680, expNext: 1500,
  gold: 10088597, clover: 13637, xu: 70,
  arenaScore: 164, netEnergy: 104, twilightSec: 465,
  kingdomBoostActive: true, floor20Unlocked: false, cloudProgress: null,
  houseStyle: "koi_ship",
  bgTheme: "winter",
  floorBirds: {},
  houseTint: { roof: "#d63b2f", frame: "#f1c40f", wall: "#fff3b0" },
  activeTab: "seeds", selectedTool: null, potMenu: null, movingPot: null, movingDecor: null, movingMachine: null, mouse: { x: -999, y: -999 }, xmasGiftClaimed: false,
  inventory: {
    flw_purple: 15, flw_pink: 15, flw_red: 12, flw_flame: 8, flw_snow: 10, flw_rose: 10, flw_sunflower: 9,
    crop_onion: 15, crop_cucumber: 12, crop_tomato: 18, crop_monster: 15, flw_jelly: 10, flw_coral: 8, flw_marigold: 6, flw_radish: 6, crop_bean_red: 6,
    pot_clay: 4, pot_porcelain: 3, pot_gold: 3, pot_frost: 2, pot_pearl: 2, pot_artemis: 2, pot_poseidon: 2, pot_elf_m: 1, pot_elf_f: 1,
    pot_ruby_wing: 3, pot_crystal_swan: 2, pot_jade_dragon: 2, pot_ocean_mermaid: 2,
    pot_leo: 3, pot_libra: 3, pot_gemini: 3, pot_phoenix_flame: 3, pot_taurus: 3, pot_sagittarius: 3,
    pot_demeter: 3, pot_hera: 3, pot_hestia: 3, pot_hermes: 3,
    pot_fire_empress: 3, pot_forest_fairy: 3, pot_ice_spirit: 3, pot_lotus_gold: 3,
    pot_square_gold: 1, pot_artemis_classic: 1, pot_kirin: 1, pot_diamond: 1, pot_cloud_sea: 1, pot_aries: 1,
    fert_1: 12, fert_2: 9, fert_3: 15, fert_4: 8, fert_5: 10, fert_6: 8, fert_7: 6, fert_8: 5,
    dec_mask: 8, dec_lantern: 6, dec_bauble: 6, dec_clover: 8, dec_chime: 6, dec_fairy: 6, dec_fan: 6, dec_medal: 5, dec_swan: 5, dec_crescent: 5,
    mush_dec_fern: 16, mush_dec_cluster: 12, mush_dec_neon: 12, mush_dec_bush: 15, mush_dec_purple: 10, mush_dec_orange: 10, mush_dec_glowflower: 10,
    tool_watering_can: 99, bug_net: 104,
    item_banana: 25, item_lollipop: 20, bug_spray: 20, bug_caterpillar: 15, bug_beetle: 12,
    pet_monkey: 2, pet_squirrel: 2, pet_dolphin: 2,
    gift_lucky_box: 3,
    item_vial_pink: 0, item_vial_orange: 3, gem_rainbow: 0, gem_moonstone: 0
  },
  floors: {}, monkeys: {}, visitingFriend: null, friendGardens: {}, lastBugSpawnAt: 0, twilightSlots: [],
  kingdomStars: [
    { id: "aries",       name: "Chòm sao Bạch Dương", x: 282, y: 52, level: 18, bonusText: "+90% Vàng thu hoạch rau củ",       nextText: "+100% Vàng thu hoạch rau củ",       active: true,  kind: "gold",   val: 0.90 },
    { id: "scorpio",     name: "Chòm sao Thiên Yết",  x: 388, y: 52, level: 20, bonusText: "-25% Thời gian sinh trưởng rau củ", nextText: "-30% Thời gian sinh trưởng rau củ", active: true,  kind: "speed",  val: 0.25 },
    { id: "pisces",      name: "Chòm sao Song Ngư",   x: 494, y: 52, level: 24, bonusText: "+140% Kinh Nghiệm hoặc Vàng",       nextText: "+150% Kinh Nghiệm hoặc Vàng",       active: false, kind: "exp",    val: 1.40 },
    { id: "sagittarius", name: "Chòm sao Nhân Mã",    x: 600, y: 52, level: 15, bonusText: "+35% Tỷ lệ nhận Cỏ 4 Lá",           nextText: "+40% Tỷ lệ nhận Cỏ 4 Lá",           active: false, kind: "clover", val: 0.35 }
  ],
  hoverStarIdx: -1,
  kingdomFairy: { fedUntil: 0, x: 876, y: 294, targetX: 876, targetY: 294, lastAutoCatch: 0, eatAnim: 0 },
  mushroomFloor: 1, mushroomSlots: [], mushroomFloor2: [], mushroomDecors: { 1: [], 2: [] }, mushEditMode: false, mushPlaceDecor: null, mushEraseMode: false, mushDragItem: null, pearlClams: [],
  mushMachines: { 1: { level: 1, x: 205, y: 262, lastCollectAt: 0 }, 2: { level: 1, x: 205, y: 262, lastCollectAt: 0 } }, hoverMushMachine: false,
  roomFireflies: [], fireflyEggSec: 8, fireflyCount: 452,
  goatBlessed: false,
  onlineVisitor: { active: false, phase: "idle", x: 960, targetX: 615, timer: 4, name: FRIENDS[1].name, sprite: FRIENDS[1].sprite, greet: "Vườn nhà bạn đẹp quá!" },
  forestTrees: [
    { x: 255, y: 315, hp: 2, maxHp: 2, shake: 0, regrowAt: 0 },
    { x: 455, y: 325, hp: 2, maxHp: 2, shake: 0, regrowAt: 0 },
    { x: 655, y: 315, hp: 2, maxHp: 2, shake: 0, regrowAt: 0 }
  ],
  mineCart: { phase: "idle", tunnel: "gold", p: 0, mineProg: 0, quakeChecked: false },
  ores: { copper: 120, silver: 85, gold: 55 },
  screenShake: 0,
  forestBoss: { active: false, hp: 84572, maxHp: 84572, playerHp: 87004, playerMaxHp: 87004, timer: 0, turn: 0, hitShake: 0, projectiles: [] },
  toolMult: 1,
  flyingGifts: [
    { x: 270, y: 50, baseX: 270, phase: 0.0, sprite: "gift_wing", alive: true },
    { x: 395, y: 50, baseX: 395, phase: 1.4, sprite: "gift_wing", alive: true },
    { x: 520, y: 50, baseX: 520, phase: 2.8, sprite: "gift_wing", alive: true },
    { x: 645, y: 50, baseX: 645, phase: 4.2, sprite: "gift_plus", alive: true }
  ],
  battle: {
    active: false, timer: 0, turn: 0, gearSchema: 2, nextGearId: 100, result: null, rewardApplied: false,
    allies: [
      { id: "war_tomato",   name: "Cà Chua",   lvl: 2, hp: 672, maxHp: 672, atk: 185, rage: 5, orb: "orb_red",   x: 388, y: 392, lunge: 0, gear: { helm: stateGearItem("e1", "helm", 4), armor: stateGearItem("e2", "armor", 4), weapon: stateGearItem("e3", "weapon", 4), gem1: stateGearItem("e4", "gem1", 4), gem2: stateGearItem("e5", "gem2", 4), gem3: stateGearItem("e6", "gem3", 4), gem4: stateGearItem("e7", "gem4", 4) } },
      { id: "war_potato",   name: "Khoai Tây", lvl: 2, hp: 710, maxHp: 710, atk: 170, rage: 6, orb: "orb_blue",  x: 425, y: 332, lunge: 0, gear: { helm: stateGearItem("e8", "helm", 3), armor: stateGearItem("e9", "armor", 4), weapon: stateGearItem("e10", "weapon", 3), gem1: stateGearItem("e11", "gem1", 4), gem2: stateGearItem("e12", "gem2", 3), gem3: stateGearItem("e13", "gem3", 4), gem4: stateGearItem("e14", "gem4", 3) } },
      { id: "war_cucumber", name: "Dưa Leo",   lvl: 2, hp: 640, maxHp: 640, atk: 198, rage: 7, orb: "orb_green", x: 556, y: 332, lunge: 0, gear: { helm: stateGearItem("e15", "helm", 4), armor: stateGearItem("e16", "armor", 3), weapon: stateGearItem("e17", "weapon", 5), gem1: stateGearItem("e18", "gem1", 4), gem2: stateGearItem("e19", "gem2", 4), gem3: stateGearItem("e20", "gem3", 3), gem4: stateGearItem("e21", "gem4", 4) } },
      { id: "war_eggplant", name: "Cà Tím",    lvl: 2, hp: 690, maxHp: 690, atk: 180, rage: 5, orb: "orb_blue",  x: 492, y: 416, lunge: 0, gear: { helm: stateGearItem("e22", "helm", 3), armor: stateGearItem("e23", "armor", 3), weapon: stateGearItem("e24", "weapon", 4), gem1: stateGearItem("e25", "gem1", 3), gem2: stateGearItem("e26", "gem2", 4), gem3: stateGearItem("e27", "gem3", 4), gem4: stateGearItem("e28", "gem4", 3) } },
      { id: "war_onion",    name: "Hành Tây",  lvl: 2, hp: 660, maxHp: 660, atk: 190, rage: 6, orb: "orb_red",   x: 598, y: 390, lunge: 0, gear: { helm: stateGearItem("e29", "helm", 4), armor: stateGearItem("e30", "armor", 4), weapon: stateGearItem("e31", "weapon", 4), gem1: stateGearItem("e32", "gem1", 4), gem2: stateGearItem("e33", "gem2", 4), gem3: stateGearItem("e34", "gem3", 4), gem4: stateGearItem("e35", "gem4", 4) } }
    ],
    enemies: [
      { id: "war_carrot", name: "Cà Rốt Boss", hp: 1450, maxHp: 1450, atk: 145, orb: "orb_red",   x: 690, y: 248, lunge: 0 },
      { id: "war_pear",   name: "Lê Hoàng Kim", hp: 1380, maxHp: 1380, atk: 135, orb: "orb_green", x: 758, y: 342, lunge: 0 }
    ],
    bag: [
      { id: "b1", slot: "helm",   name: "Mũ Chiến Binh Vàng", sprite: "gear_helm",   stars: 5 },
      { id: "b2", slot: "armor",  name: "Giáp Tím Hoàng Gia", sprite: "gear_armor",  stars: 5 },
      { id: "b3", slot: "weapon", name: "Rìu Chiến Thép",     sprite: "gear_weapon", stars: 5 },
      { id: "b4", slot: "gem1",   name: "Ngọc Lục Bảo",       sprite: "gear_gem",    stars: 5 },
      { id: "b5", slot: "gem2",   name: "Vòng Sapphire",      sprite: "gear_ring",   stars: 4 },
      { id: "b6", slot: "gem3",   name: "Ngọc Lửa Phép",      sprite: "orb_red",     stars: 5 },
      { id: "b7", slot: "gem4",   name: "Ngọc Băng Thiên",    sprite: "orb_blue",    stars: 4 }
    ]
  },
  floatTexts: [], bursts: [], careAnims: [], droppedCoins: [],
  butterflies: Array.from({ length: 7 }, (_, i) => ({
    x: 190 + i * 82, y: 200 + (i % 3) * 85,
    baseX: 190 + i * 82, baseY: 200 + (i % 3) * 85,
    ph: i * 1.1, sprite: i % 2 === 0 ? "butterfly_blue" : "butterfly_gold", alive: true
  })),
  snowflakes: Array.from({ length: 32 }, () => ({
    x: Math.random() * VW, y: Math.random() * VH,
    r: 8 + Math.random() * 10, sp: 14 + Math.random() * 20, dr: (Math.random() - 0.5) * 14
  })),
  fireflies: Array.from({ length: 28 }, () => ({
    x: Math.random() * VW, y: Math.random() * VH,
    ph: Math.random() * Math.PI * 2, r: 2 + Math.random() * 3
  })),
  hoverTooltip: null,
  hoverSlot: null,
  hoverWarrior: null,
  isPointerDown: false,
  lastSweptKey: null,
  stats: { cropHarvested: 0, watered: 0, fertilized: 0, harvested: 0, planted: 0, bugsCaught: 0, monkeysFed: 0, potsUpgraded: 0, arenaWins: 0 },
  questsClaimed: {},
  friendActions: {},
  redeemedCodes: {},
  wheelFreeLeft: 1,
  wheelSpinning: false,
  questRound: 2,
  autoCtrl: {
    quality: "auto", sound: true, guide: true, pet: true,
    autoWater: false, autoFeed: false, autoCatchBug: false, autoHarvest: false,
    autoSeed: "", autoFert: "", butterflyHarvest: false, butterflyRelease: false
  }
};

const POT_UPGRADE_CHAIN = [
  "pot_clay", "pot_porcelain", "pot_gold", "pot_frost", "pot_pearl",
  "pot_elf_m", "pot_elf_f", "pot_artemis", "pot_poseidon",
  "pot_ruby_wing", "pot_crystal_swan", "pot_jade_dragon", "pot_ocean_mermaid",
  "pot_leo", "pot_libra", "pot_gemini", "pot_phoenix_flame",
  "pot_ice_spirit", "pot_forest_fairy", "pot_fire_empress", "pot_lotus_gold", "pot_taurus", "pot_sagittarius",
  "pot_demeter", "pot_hera", "pot_hestia", "pot_hermes",
  "pot_square_gold", "pot_artemis_classic"
];

const DAILY_QUESTS = [
  { id: "q_harvest", title: "Thu hoạch 5 cây hoa bất kỳ", stat: "cropHarvested", target: 5, rewardGold: 2500, rewardExp: 100, rewardText: "+2.500 Vàng & +100 EXP" },
  { id: "q_plant",   title: "Gieo trồng 5 hạt giống mới", stat: "planted", target: 5, rewardGold: 1500, rewardItem: ["fert_1", 1], rewardText: "+1.500 Vàng & 1 Nước Thần Tím" },
  { id: "q_bugs",    title: "Bắt 3 con sâu bọ trên tầng mây", stat: "bugsCaught", target: 3, rewardGold: 1200, rewardItem: ["item_banana", 2], rewardText: "+1.200 Vàng & 2 Nải Chuối" },
  { id: "q_monkey",  title: "Cho Khỉ giữ tầng ăn chuối 2 lần", stat: "monkeysFed", target: 2, rewardGold: 2000, rewardClover: 5, rewardText: "+2.000 Vàng & +5 Cỏ 4 Lá" },
  { id: "q_upgrade", title: "Nâng cấp chậu thành công 1 lần", stat: "potsUpgraded", target: 1, rewardGold: 8000, rewardXu: 1, rewardText: "+8.000 Vàng & +1 Zing Xu" },
  { id: "q_arena",   title: "Chiến thắng 1 trận Đấu Trường", stat: "arenaWins", target: 1, rewardGold: 12000, rewardClover: 15, rewardText: "+12.000 Vàng & +15 Cỏ 4 Lá" }
];


const MUSH_MACHINES_F1 = [
  null,
  { level: 1, sprite: "mush_machine_1", name: "Lò Luyện Nấm Sơ Cấp",       w: 142, h: 142, bonusExp: 15,  bonusGold: 15,  upgradeGold: 300000,  upgradeClover: 400,  collectGold: 3150,  collectFert: 1, desc: "Lò rèn cơ khí đốt lửa tầng 1, tăng +15% Vàng & EXP thu hoạch Rừng Nấm." },
  { level: 2, sprite: "mush_machine_2", name: "Xưởng Giả Kim Rừng Nấm",    w: 150, h: 156, bonusExp: 30,  bonusGold: 30,  upgradeGold: 650000,  upgradeClover: 900,  collectGold: 6650,  collectFert: 1, desc: "Xưởng giả kim kết hợp lõi pha lê lam, tăng +30% Vàng & EXP Rừng Nấm." },
  { level: 3, sprite: "mush_machine_3", name: "Nhà Kính Pha Lê Hoàng Kim", w: 158, h: 162, bonusExp: 48,  bonusGold: 48,  upgradeGold: 1200000, upgradeClover: 1600, collectGold: 11550, collectFert: 1, desc: "Nhà kính pha lê mái sen vàng lấp lánh, tăng +48% Vàng & EXP Rừng Nấm." },
  { level: 4, sprite: "mush_machine_4", name: "Tháp Luyện Đan Lục Bảo",    w: 152, h: 176, bonusExp: 70,  bonusGold: 70,  upgradeGold: 2200000, upgradeClover: 2600, collectGold: 18200, collectFert: 2, desc: "Tháp luyện đan ngọc lục bảo với vòng thiên văn vàng, tăng +70% Vàng & EXP." },
  { level: 5, sprite: "mush_machine_5", name: "Thánh Điện Sen Hoàng Kim",  w: 166, h: 178, bonusExp: 100, bonusGold: 100, upgradeGold: 0,       upgradeClover: 0,    collectGold: 29400, collectFert: 3, desc: "Cấp tối thượng Tầng 1! Thánh điện pha lê đài sen vàng nhân đôi (+100%) Vàng & EXP." }
];

const MUSH_MACHINES_F2 = [
  null,
  { level: 1, sprite: "mush2_machine_1", name: "Lò Bào Tử Nấm Đêm",        w: 146, h: 148, bonusExp: 18,  bonusGold: 18,  upgradeGold: 350000,  upgradeClover: 450,  collectGold: 3850,  collectFert: 1, desc: "Lò bào tử mái nấm tím phát quang tầng 2, tăng +18% Vàng & EXP Rừng Nấm." },
  { level: 2, sprite: "mush2_machine_2", name: "Xưởng Tinh Chất Nấm Sứa",  w: 154, h: 156, bonusExp: 35,  bonusGold: 35,  upgradeGold: 750000,  upgradeClover: 1000, collectGold: 8050, collectFert: 1, desc: "Xưởng chưng cất tinh chất nấm sứa xanh-hồng, tăng +35% Vàng & EXP." },
  { level: 3, sprite: "mush2_machine_3", name: "Đài Thiên Văn Bào Tử Tím", w: 152, h: 174, bonusExp: 55,  bonusGold: 55,  upgradeGold: 1400000, upgradeClover: 1800, collectGold: 13650, collectFert: 1, desc: "Tháp thạch anh tím kết nối kính thiên văn bào tử, tăng +55% Vàng & EXP." },
  { level: 4, sprite: "mush2_machine_4", name: "Đình Suối Nguồn Nấm Sứa",  w: 154, h: 178, bonusExp: 78,  bonusGold: 78,  upgradeGold: 2500000, upgradeClover: 3000, collectGold: 21700, collectFert: 2, desc: "Đình đá mặt trăng ôm trọn suối nguồn phát sáng, tăng +78% Vàng & EXP." },
  { level: 5, sprite: "mush2_machine_5", name: "Cung Điện Nấm Sứa Hoàng Gia", w: 164, h: 182, bonusExp: 110, bonusGold: 110, upgradeGold: 0,    upgradeClover: 0,    collectGold: 33600, collectFert: 3, desc: "Cấp tối thượng Tầng 2! Cung điện nấm sứa pha lê hoàng gia tăng +110% Vàng & EXP." }
];

