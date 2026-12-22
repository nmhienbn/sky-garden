# KVTM Rules, Evidence and Roadmap

This document separates **what the remake implements** from **what is actually documented about the original Zing Me web game**, lists the rules currently encoded in `src/**`, explains Google OAuth/static-hosting constraints, and summarises the R14–R20 roadmap. It is a reference for agents and maintainers; the runtime code and `docs/R*_VALIDATION.md` remain the source of truth for current behaviour.

Companion documents:

- `AGENTS.md` — operating constraints, load order, commands.
- `docs/IMPLEMENTATION_PLAN.md` — verified gaps and detailed phased work items.
- `docs/REFERENCE_PROVENANCE.md` — the supplied references, downloaded files, URLs and asset/derivative policy.
- `docs/R17_VALIDATION.md`, `docs/R16_VALIDATION.md`, `docs/R15_VALIDATION.md`, `docs/R14_VALIDATION.md`, `docs/R13_VALIDATION.md`, `docs/R9_CLOUD_RULES.md` and earlier `docs/R*_VALIDATION.md` — what was actually verified per phase.

## 1. Evidence labels

Every rule or claim in this repository should be classifiable as one of:

| Label | Meaning | How to treat it |
| --- | --- | --- |
| **verified-web** | Stated by a cited public source about the Zing Me Web version (old blog/report/video) or shown in the user-supplied Zing Me screenshots (R9). | Safe to cite as historical evidence **with its source**. Public Web data is fragmentary; see §2. |
| **remake-design** | A number or mechanic chosen for this remake (balance, thresholds, ids, rewards). | Document where it is defined. Never present it as recovered VNG data. |
| **mobile-only** | Feature/name documented for KVTM Mobile / ZingPlay (e.g. `kvtm.fandom.com/vi`, mobile videos) but not established for Zing Me Web. | Reference/inspiration only unless explicitly re-designed and labelled. |
| **unknown** | Not recoverable from available sources. | Do not invent. Record the gap and, if needed, a clearly marked remake placeholder. |

The research compilations in `docs/REFERENCE_PROVENANCE.md` (`kvtm-wiki.md`, `kvtm-research-1.md`, `kvtm-research.md`) are **secondary LLM-assisted compilations** of public snippets. Their citation lists point to the underlying sources, but individual inline citation numbers/claims are not guaranteed to match one-to-one; verify against the primary URL before upgrading a claim to verified-web. The only direct primary artifacts in hand are the four supplied reference documents and the 12 downloaded files (contents visually unverified — see provenance doc).

## 2. Original Zing Me Web game — what is actually known

### 2.1 verified-web fragments

Sources: `kvtm-wiki.md` (citations to `khuvuontrenmay.wordpress.com`, `vietnamnet.vn/...i346005.html`, `laudaivang.blogspot.com`, `gamek.vn`, `download.vn`), `kvtm-research-1.md` and `kvtm-research.md` (YouTube/blog/video titles). All are secondary public sources; original VNG design tables were not supplied.

- **Garden basics**: up to **9 pots per cloud floor**; starting pot is **Chậu Đất**; pots are upgraded ("ép chậu") using **insects/bugs caught with birds plus gold**; pot stats revolve around grow-time reduction, EXP bonus, gold bonus, and (on Golden Castle) luck. No complete per-pot percentage table survives.
- **Pets and helpers**: birds catch bugs; pets help collect coins/plant; real-time growth was described as continuing over time even when the machine is off, with harvest needed when ripe.
- **Opening cloud floors**: VietNamNet (2011) describes accumulating gold to obtain a **viên ngọc thần**; a later `download.vn` guide mentions *lọ mây / bình nước thánh* plus gold. The exact late-era formula is not fully documented.
- **Xứ Sở Đom Đóm** (announced June 2013; sources conflict on precise date/version): unlocked around **level 105** via the firefly icon under the house / dwarf quest line; **20 underground floors**; a separate blog mentions **88 quests**; firefly house eggs hatch in **8 hours**; the Mystical Plant floor has **12 pots** and plants grow automatically (including strange plants) when lit; each firefly lights **1 plant**; includes a **gem mine** and **Lucky House with 3 doors**.
- **Lâu Đài Vàng** (Golden Castle, 2013–2014): separate farming/combat layer. Uses **specialized pots/seeds**; seeds are bought with **luck points**, and harvesting returns luck points depending on the pot's stat; **Lọ nước thần (divine water vial) could not be used** on Golden Castle pots (per `laudaivang.blogspot.com`); quality pots placed on Golden Castle can occasionally drop **1–5 xu** and luck points.
- **Fruit warriors**: named **Chiến sĩ Lê (Pear)**, **Anh hùng Khoai tây (Potato)**, **Binh lính Cà chua (Tomato)**; tomato is noted as costing **14 luck points** at one level; reaching **level 100** gives **1 star** and unlocks evolution; evolving with luck points costs **5,000 luck points on success or failure**. Exact HP/ATK/DEF/skill tables by level are lost.
- **Lâu Đài Vàng boss maps**: Kingdom of Root Vegetables (opening map), Steel Land, Giant World (requires **100 map pieces**), Ice Peak (high difficulty). Map pieces can come from bosses/shop/friend gifts/alt accounts (level 105 note).
- **Timeline/shutdown conflict**: `kvtm-wiki.md` states Zing Me KVTM stopped in **January 2020** (citing a Fandom logos page); a YouTube farewell video title cited in `kvtm-research.md` mentions the shutdown date **9/9/2016**. Both claims exist in the research; the exact shutdown history is unresolved. Do not assert one date as fact without a primary source.
- **Not KVTM data**: `Đậu Nhỏ Nổi Giận` / `Merge Plants - Hoa Quả Nổi Giận` and "Vương Quốc Người Cá" Super Mario Odyssey videos are unrelated third-party content. `github.com/RainbowBunny/Sky-Garden` is an incomplete C++ fan remake, not an original data source.

### 2.2 known unknowns for Web

- Full seed/crop list by level, grow times, prices, gold/EXP yields of the original Web version.
- Full pot list with percentage stats and exact upgrade success rates/costs.
- Warrior HP/ATK/DEF tables per level, full boss tables, drop rates.
- The main quest chain (including VNG main quests 148–150 mentioned in the R9 screenshot tooltip), original EXP curve to level 500+, original event schedules.
- Exact shutdown date and final client data.

The remake's 15 crops, 29-pot chain, 20 cloud floors, 10 expedition stages, 8 story chapters, quests and reward numbers are therefore **remake-design** unless a specific entry is marked verified-web. The R17a additions (two crops and two appended pots) reuse existing art and are documented separately from the unknown original catalogue.

### 2.3 mobile-only reference material (not Web evidence)

From `kvtm-research-1.md` and `kvtm-research.md` (kvtm.fandom.com/vi, ZingPlay/download.vn, YouTube channels such as Dũng Nôbita):

- 10-tier pots: Đất, Đồng, Bạc, Vàng, Pha Lê, Thạch Anh, Mã Não, Hoa Cương, Kim Cương, Lục Bảo; plus Chậu Thủy Tinh, Chậu Hoàng Đạo, Chậu Noel, Chậu Đoàn Tàu (Hoàng Đạo + Bụi Mây, 50% success, level 31, no base pot loss on failure), Frozen/Moana/Mickey collections; YouTube pot sets Thần Thú (Hoàng Nghê, Huyền Vũ), Tiểu Tiên, Hoàng Đạo 1/2, Tiên Cá 1/2, Bộ Sao (85–95%), Thần Thoại.
- Plants: Hoa Hồng, Tuyết, Dưa Hấu, Xoài, Trà, Dứa, Hoa Lài, Cúc, Sen, Hướng Dương; 8 machines; 6 insects; finished goods; transport (Tutu, VuVu, Dũng Sĩ, Én Xanh, Vẹt Cầu Vồng); decorations.
- Features/events: Rừng Ong Huyền Bí, Câu Cá, Bé Mây Vui Vẻ, Khinh Khí Cầu, Nông hội, Heo đất, Đèn thần, Rương Vàng/Kim Cương, events Hoa Hướng Dương/Leo Cây/Chăm Cây/Mảnh Ghép/Bắn Bọ/Tình Yêu/Halloween, cloud/house/ground recolouring.

These may inspire future remake phases only when explicitly re-designed, labelled remake-design, and not claimed as recovered Web systems. Current remake uses some similar Vietnamese names (e.g. Hoa Hướng Dương, Chậu Hồng Ngọc) as remake content, not as proof of Web stats.

## 3. Current remake rules (encoded in `src/**`)

Unless marked verified-web, all numbers below are **remake-design** balance values. Constants are the authority; if this table drifts, update it or record the drift.

### 3.1 Profiles and boot (R14)

- **Historical R13 baseline (`1a24325`)**: one origin save `kvtm_save_v13`, `initCareer()` on `window.onload`, and no login screen. `STATE` literals in `src/core/state.js` (e.g. level 469, large balances) are legacy demo leftovers overwritten at boot.
- **Current R14 behaviour (validated in the working tree, not a committed baseline)**: profile gate (`#auth-screen`, `src/styles/auth.css`, `src/core/auth.js`, `src/core/auth-config.js`, `src/core/demo.js`) with three providers — **Offline** (`local`, level-1 career, historical key `kvtm_save_v13`), **Demo** (`demo`, isolated fixture `kvtm_save_v13__demo`, no legacy migration, reset only by its explicit profile action), **Google** (`google`, browser-decoded ID-token claims label a local namespace `kvtm_save_v13__google_<sanitized-sub>`; no server verification or cloud sync). Active-profile marker is `kvtm_active_profile_v1`; `rememberProfile:false` discards/ignores it. `initAuth()` selects/restores the profile, calls `setSaveProfile()`, then `bootGame()`; test-only `window.__KVTM_TEST_PROFILE__` bypasses the gate for deterministic browser tests. Script order has `auth-config.js` first and `auth.js`, `demo.js` before `bootstrap.js` (26 scripts / 4 stylesheets). **R16a late-login guard:** once `AUTH.started` is true, `chooseProfile()` returns `false` before changing the profile, remembered marker or save key, so a late Google popup cannot rebind an already-running Offline/Demo game.
- **Demo profile** is a deterministic test fixture layered on `initCareer()`/`repairCareer()`: level 500, 999,999,999 gold, 999,999 clover, 9,999 Xu, max stock, floor 20/Rainbow 5, expedition cleared, populated floors. It is not a recovered economy or a real account, and must never affect normal career saves.
- **Normal career start (`initCareer()`, used by Offline and a fresh Google-labelled local profile)**: level 1, EXP 0, gold 6,000, clover 0, Xu 0, arena score 0, net energy 30, daily round 1, expedition `freeLeft: 3`, `tickets: 0`; inventory `pot_clay:3, flw_purple:8, flw_pink:4, fert_1:1, tool_watering_can:1, bug_net:1, item_banana:1, pet_monkey:1`; floor 1 slots 1–3 planted with `flw_purple` in `pot_clay`; floors/maps/gear/stars reset. Old v3 demo store is deliberately not migrated. Google does not silently inherit Offline.

### 3.2 Levels, maps and clouds

- **EXP to next level**: `expRequired(level) = round(1500 + 450 * max(1, level) + 18 * max(1, level)^1.65)`.
- **Map level gates** (`MAP_LEVELS`): mushroom 5, forest 8, mine 12, twilight 15, arena 8, expedition 12. Cloud floors use `CLOUD_RULES`.
- **Mushroom floors** (`MUSH_FLOOR_LEVELS` index 1–5): levels 5, 10, 20, 30, 40.
- **Cloud floors 2–20** (`CLOUD_RULES`): minimum level `3, 15, 30, 45, 60, 75, 90, 105, 120, 140, 160, 180, 205, 230, 260, 300, 350, 400, 450`; each unlock costs **1 Viên Ngọc Thần (`item_vial_pink`)**; orange gem (`item_vial_orange`) costs for floors 10–20 are `5, 10, 15, 20, 30, 40, 50, 60, 80, 100, 120`.
  - **verified-web (R9 screenshots)**: floor 2 requires level 3, floor 3 level 15, floor 4 level 30; divine gem 270,000 gold or 20 Xu (Xu price shown on sale); orange gem 15,000,000 gold or 200 Xu; floor 10 = 5 orange + 1 divine; floor 20 = 120 orange + 1 divine (no minimum level inferable from that screenshot). Floor 5–20 thresholds, orange costs other than 10/20, and floor-quest numbers are **remake-design** (see `docs/R9_CLOUD_RULES.md`).
- **Gem purchases** (`cloudGemQuote`): `item_vial_pink` is single-purchase (`singlePurchase: true`, max 1 per purchase), `item_vial_orange` max 99 per purchase; only Gold or Xu; blocked while visiting a friend. Prices in `SPECIAL_ITEMS`.
- **Floor unlocking**: only the next floor (`maxCloudFloor() + 1`), not while visiting a friend, requires level and gem inventory; consumes gems on unlock.
- **Floor quests** (`cloudQuest`): one per floor, target harvests `10` for floor 2, `20 + (floor - 3) * 10` for floors 3–9, `60 + (floor - 10) * 20` for floors 10–20; one claim per floor; reward is the gem type required by that floor (divine for 2–9, orange for 10–20). **remake-design**; the original VNG main quest 148–150 source is not reconstructed.
- **Rainbow / Ngũ Sắc** (`RAINBOW_RULES`): requires floor 20 reached, level 500, not visiting a friend; levels 1–5 cost `1, 2, 3, 4, 5` `gem_rainbow`; harvest quest targets `100 * n` per level; each level gives `+15%` gold/EXP on floor 1 cloud harvests; `10%` chance per harvest to drop `gem_moonstone`; Giếng Thần wish exchanges **5 moonstones → 3 `fert_6`** (Phân Bón Hoàng Kim); preserves the existing Giếng teleport function. Verified-web: conversion of floor 1 at floor 20 + level 500, up to level 5, increased gold/EXP and random moonstone, wish exchange at Giếng Thần; exact +15%/level, 10%, costs and quest targets are remake-design.

### 3.3 Story and daily quests

- **STORY** has 8 sequential chapters (`progression.js`), with level gates 1,1,1,3,5,8,15,30; goals: water 3 → harvest 6 → plant 12 → reach floor 2 → harvest 30 → 1 pot upgrade → reach floor 3 → reach floor 4. Rewards: gold 150/300/350/500/800/1200/2000/3500 plus items (`flw_purple`×3, `flw_purple`×3, `fert_1`, `pot_clay`, `flw_snow`×3, `fert_2`, `pot_clay`, `fert_3`×2). Claiming increments chapter and resets stat baseline. All remake-design.
- **DAILY_QUESTS** base list (`state.js`): `q_harvest` (harvest 5 crops → 2,500 gold + 100 EXP), `q_plant` (plant 5 → 1,500 gold + 1 `fert_1`), `q_bugs` (catch 3 bugs on cloud map → 1,200 gold + 2 `item_banana`), `q_monkey` (feed guardian 2 → 2,000 gold + 5 clover), `q_upgrade` (successful pot upgrade 1 → 8,000 gold + 1 Xu; only level ≥ 8), `q_arena` (win 1 arena battle → 12,000 gold + 15 clover; only level ≥ 8). **R16a:** only real arena victories increment `stats.arenaWins`; expedition wins no longer advance this stat or `q_arena`.
- **3 daily rounds** (`dailyRoundQuests`): round 1 = harvest/plant/bugs; round 2 = harvest/plant/monkey; round 3 = harvest/plant/(arena if level ≥ 8 else bugs). Round 2/3 target +2 for harvest/plant; rewards scaled to 30% gold and 50% EXP (plus quest item/clover fields as defined). Completing all quests of a round advances to the next round and resets baselines. Completing a round grants **+1 expedition ticket** when level ≥ 12. `claimFriendAction()` allows up to **10 friend-care claims/day**; friend visits do not allow daily payment/round claims.

### 3.4 Crops, care and fertilizers

15 crops (`SEED_LEVELS`, `SEEDS`, `FARM_CARE`). `growSec` is base grow time, `gold`/`exp` base harvest reward, `price` is gold seed price (plus clover where listed), and care `[dry, pest]` are the speed multipliers when dry or infested. The last two rows are **R17a remake-design** additions; all rows are remake balance unless explicitly marked otherwise.

| Crop id | Vietnamese name | Unlock level | Grow (s) | Harvest gold | Harvest EXP | Seed price (gold [+ clover]) | Dry / pest multiplier |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `flw_purple` | Hoa Lan Tím | 1 | 1800 | 550 | 38 | 250 | 0.75 / 0.80 |
| `flw_pink` | Hoa Hồng Chùm | 1 | 3600 | 1000 | 65 | 480 | 0.70 / 0.82 |
| `flw_snow` | Hoa Tuyết Trắng | 5 | 5400 | 2600 | 150 | 1350 | 0.85 / 0.90 |
| `flw_marigold` (R17a) | Cúc Vạn Thọ | 6 | 5400 | 2400 | 140 | 1200 | 0.72 / 0.84 |
| `flw_rose` | Hoa Hồng Nhung | 8 | 7200 | 4000 | 230 | 2000 | 0.65 / 0.75 |
| `flw_sunflower` | Hoa Hướng Dương | 12 | 9000 | 6500 | 330 | 3100 | 0.68 / 0.82 |
| `flw_radish` (R17a) | Củ Cải Tinh Nghịch | 11 | 7200 | 9000 | 320 | 3000 | 0.66 / 0.80 |
| `flw_red` | Hoa Đỏ Tầng 19 | 19 | 10800 | 15000 | 480 | 5000 | 0.72 / 0.75 |
| `flw_flame` | Hoa Lửa Thần | 24 | 14400 | 23000 | 650 | 8000 | 0.85 / 0.88 |
| `crop_onion` | Củ Hành Tây | 15 | 7200 | 12000 | 380 | 4000 + 120 | 0.70 / 0.85 |
| `crop_tomato` | Cà Chua Vương Quốc | 18 | 10800 | 18000 | 520 | 6000 | 0.60 / 0.72 |
| `crop_cucumber` | Dưa Leo Khổng Lồ | 22 | 14400 | 24500 | 650 | 8500 + 180 | 0.60 / 0.76 |
| `crop_monster` | Hoa Quái Vật | 8 | 10800 | 17000 | 500 | 5500 + 150 | 0.80 / 0.92 |
| `flw_jelly` | Nấm Sứa Xanh | 10 | 5400 | 9500 | 300 | 3200 + 100 | 0.62 / 0.90 |
| `flw_coral` | San Hô Đêm | 14 | 14400 | 21000 | 620 | 7000 + 160 | 0.72 / 0.88 |

- **Growth**: real elapsed time × speed modifiers (dry/pest, pot/skill/kingdom bonuses); accumulated progress is preserved across watering/fertilizing/speed changes. Watering once per crop; pests can appear and be caught; harvesting reward math is in `collectCrop`/harvest path, with pot gold/EXP bonus, decorations/skills/kingdom stars and set bonus applied as documented in R12/R13 validation.
- **Fertilizers** (`FERTILIZERS`): single-use instant growth increments or water: `fert_1` +40% & waters, `fert_2` +55%, `fert_3` +35% & waters, `fert_4` +65%, `fert_5` +75%, `fert_6` +100% (instant ripe; also wish reward), `fert_7` +80%, `fert_8` +100%. One fertilizer per crop (`slot.fertilized`); cannot fertilize ripe crop.
- **Crop info/collection** (R13): crop info modal can directly credit harvest when ripe using the normal automatic-harvest reward path; collection book tracks harvest counts from R13 onward and pot counts (inventory + placed), no automatic collection reward. Existing saves lack earlier per-species counts.

### 3.5 Pots, upgrade, forge, set bonus, guardian

- **Pot chain** (`POT_UPGRADE_CHAIN`, 29 pots): `pot_clay` → `pot_porcelain` → `pot_gold` → `pot_frost` → `pot_pearl` → `pot_elf_m` → `pot_elf_f` → `pot_artemis` → `pot_poseidon` → `pot_ruby_wing` → `pot_crystal_swan` → `pot_jade_dragon` → `pot_ocean_mermaid` → `pot_leo` → `pot_libra` → `pot_gemini` → `pot_phoenix_flame` → `pot_ice_spirit` → `pot_forest_fairy` → `pot_fire_empress` → `pot_lotus_gold` → `pot_taurus` → `pot_sagittarius` → `pot_demeter` → `pot_hera` → `pot_hestia` → `pot_hermes` → `pot_square_gold` (R17a) → `pot_artemis_classic` (R17a). Bonuses/price in `src/data/catalogs.js` `POTS` (e.g. clay +5% gold/+5% EXP, price 5,000; porcelain +18%/+19%; gold +22%/+20%; frost +28%/+25%; pearl +32%/+30%; endgame chain up to Artemis Classic +98%/+96%). Names/stats are remake-design, partly echoing names mentioned in public sources. Appending the R17a pots preserves every earlier index.
- **Pot unlock level** (`potRequired`): index 0 → 1; indices 1–4 → `1,5,10,15,20`; indices ≥5 → `25 + (i - 5) * 5` (so porcelain 5, gold 10, frost 15, pearl 20, elf_m 25, … hermes 130, square gold 135, Artemis Classic 140).
- **Upgrade** (`potUpgradeQuote`, `tryUpgradePot`): target must be an owned plot slot (not friend visit), have a pot, no crop in it, next pot exists, player level ≥ required level, enough gold (`round(nextPriceGold * 0.45)`), and — only when the optional clover boost is selected — enough clover (`120 + i * 80` where `i` is current chain index; e.g. clay→porcelain 120). Base rate `clamp(90 - i*6, 45, 100)` + `min(20, rateLv*2)` personal luck + optional `+20` clover bonus, capped at 100%. Roll once; gold (and clover if used) is always spent on a valid roll, **failure keeps the original pot**; success replaces pot and increments `stats.potsUpgraded`; every attempt increments `career.farming.upgradeAttempts`.
- **Forge recipes** (`POT_RECIPES`, deterministic): `pot_porcelain` at level 12 — 32,000 gold + 4 wood (`wh_log`) + 4 copper ore; `pot_gold` at level 15 — 48,000 gold + 6 wood + 4 gold ore; `pot_frost` at level 18 — 90,000 gold + 8 wood + 8 silver ore. Consumes resources, places exactly one pot into inventory (`inventory[id] += 1`), records `forged` count. (Confirmed in `farming.js`; verify exact numbers against code if changed.)
- **Set bonus** (`potSetBonus`): pots whose required level ≥ 35 (`potRequired(slot.pot) >= 35`), 3 matching pots of the same pot id placed in the same growing area give **+5 percentage points** gold and EXP on those pots only; no early-game bonus.
- **Guardian** (`guardianStatus`, `feedGuardian`, `guardianCareTick`): per cloud floor pet stored in `STATE.monkeys[floor]`; feeding consumes 1 banana (`item_banana`) for **30 minutes** (`fedUntil = now + 1800000`), rejects refeeding while active; while active and player is on the cloud map (`STATE.map === 'clouds'`) and not visiting a friend, ticks about every 2.6 s (`lastAutoCatch`), auto-catching a bug on an infested crop on an unlocked cloud floor (including off-camera floors); no offline catching while tab closed. Manual catch also respects guardian/domain paths; feeding increments `monkeysFed`.

### 3.6 Arena (Đấu Trường)

- Entry (`startArenaBattle`, R14): must be on `STATE.map === "arena"`, level ≥ 8 (`canEnterMap`), no active arena battle, no active forest boss, not visiting a friend. **3 attempts/day** tracked in `STATE.daily.arenaAttempts` via `syncDaily()`; at 3 shows "Đã hết 3 lượt đấu hôm nay." and returns false. Invalid/wrong-map starts do not consume an attempt.
- Battle: resets ally HP from `warriorCombatStats(w)`, enemies to max HP; `updateBattle(dt)` runs from the game loop; every 0.72 s one side attacks a random living target; ally damage uses computed ATK (plus random 0–11), enemy damage `enemy.atk - 6 + random 0–11`, minimum 10; victory when all enemies are at 0, defeat when all allies are at 0.
- **Rewards (remake-design)**: victory grants **+12 arena score, +6,000 gold, +10 clover, +1 `item_vial_orange`, +650 EXP**, increments `stats.arenaWins`; defeat gives nothing. Win progress can complete `q_arena`. No per-enemy reward tables.
- **R14 repair (validated)**: `index.html` contains `#btn-start-battle` and `#lbl-arena-attempts`; `controls.js` binds the click; `arena.js` is null-safe and requires map `arena`; `hud-dock.js` renders attempts plus disabled/title reasons; `updateBattle()` writes the result at battle end. The arena warrior click now opens `openWarriorUpgradeModal(wi)`. At committed R13 (`1a24325`) the DOM button was absent so arena battle was unreachable; R14 browser smoke confirmed entry, click-to-fight, reward and persisted attempt.

### 3.7 Expedition

- 10 stages `EXPEDITION_STAGES` ids 301–310 (`src/ui/upgrade-and-activities.js`), each 5 matches; unlock: first stage always; later stage unlocked if its `cleared[id] > 0` or previous stage `cleared[prev] >= 5`. Requires level ≥ 12, not visiting a friend, valid `match` in `1..min(5, cleared[id]+1)`.
- Entry consumes 1 of 3 free daily attempts (`expedition.freeLeft`, reset by `syncDaily`) else 1 ticket; none → returns `null`. Completing a daily quest round at level ≥ 12 grants +1 ticket.
- Resolution (`resolveExpedition(st, match, rng)`): uses team sums only — `atk = Σ warriorCombatStats.atk`, `maxHp = Σ hp`; boss HP `round(st.hp * 0.85 + match * 0.12)`; up to 400 alternating turns; ally damage `round(atk * (0.85 + rng()*0.30))`; boss damage `round((st.hp * 0.025 + match * 80) * variance)`; minimum 1; win when boss HP is 0. No targeting, roles, skills, per-ally HP pool or gear identity in the resolver.
- Rewards (remake-design): first win on a match (`won && match > cleared[id]`) gives 100% of stage gold/EXP + 150 clover; repeat win gives 15% gold/EXP floor + 15 clover; loss gives nothing; win updates `cleared[id]` and **writes progress before the UI animation** (reload cannot discard a saved result). **R16a removed the old `stats.arenaWins` increment**, so expedition wins no longer advance `q_arena`. `STATE.career.lastExpedition` stores the compact result without `turns`.
- Stage HP/gold/EXP/boss names are remake-design. `kvtm-wiki.md` only confirms Golden Castle had boss regions (Kingdom of Root Vegetables, Steel Land, Giant World requiring 100 map pieces, Ice Peak) and fruit warriors; no numeric tables were recovered.

### 3.8 Friends, leaderboard, visitor (offline simulation)

- `FRIENDS` (`catalogs.js`) is 8 static entries with `rank`, `name`, `lvl`, `sprite` (levels 1604, 707, 692, 682, 614, 557, 500, 497). No real accounts/friend API exist. All social behaviour below is **remake-design** offline simulation.
- **Friend gardens (R16a, pools extended in R17a)**: `enterFriendGarden(fr)` stores a local `dayKey()` string on `STATE.friendGardens[rank]`. A missing entry or old/missing day regenerates a synthetic 2-floor × 9-slot garden from a local PRNG seeded by `rank + "|" + day`; the same friend/day is stable. Existing slot fields, catalog IDs and `floors`/`monkeys` shape are retained, and both `bug_caterpillar` and `bug_beetle` are reachable. R17a adds `flw_marigold`/`flw_radish` and `pot_square_gold`/`pot_artemis_classic` to the synthetic pools; this is not evidence that the original neighbours owned them. Same-day water/steal/bug marks survive leaving, save/restore and revisit; a new day replaces the garden. An older v13 entry without `day` remains valid and regenerates on entry. Visiting still disallows own-garden claims/daily quest completion and allows the implemented friend actions (catching bugs, watering, stealing flowers, releasing bugs); `claimFriendAction` caps at 10 claims/day. These are not real neighbours' gardens.
- **Leaderboard (R16a)**: `openLeaderboardModal()` reads `FRIENDS.lvl`, includes the player, sorts level descending then static friend `rank`, and shows no friend-gold column. It is labelled in Vietnamese as an offline board of simulated neighbours. The R13 `f.level`/`f.gold` fallback bug and invented gold are removed; the dead duplicate `openFriendVisitModal()` is deleted.
- **Online visitor (R16a)**: `STATE.onlineVisitor` is drawn in `game-loop.js`; its name/sprite pair comes from `FRIENDS` rather than hardcoded copies. It remains a cosmetic NPC walking in/out on the existing timer/random selection, not persisted and not live presence. Clicking only shows a greeting and grants no currency, EXP or item. Do not describe it as multiplayer.

### 3.9 Equipment, combat stats and other systems

- Warrior base stats (`WARRIOR_BASE` in `progression.js`): `war_tomato` [HP 672, ATK 185], `war_potato` [710, 170], `war_cucumber` [640, 198], `war_eggplant` [690, 180], `war_onion` [660, 190]. `warriorCombatStats` scales HP `+10%` per level above 1 and ATK by level/gear stars (see function for exact formula).
- **R17b gear items**: seven slot keys hold `{id,slot,name,sprite,stars}` or `null`; `gearStats(slot,stars)` derives 145 HP/star for helm/armor/every gem, 55 ATK/star for weapon and 26 ATK/star for gem1/gem3. Stored `hp`/`atk`/`rage` are ignored. `battle.nextGearId` supplies unique IDs. `battle.gearSchema=2` migrates inside envelope v13; old schema-less saves still load, corrupt/duplicate schema-2 gear is rejected. Enhance (`enhanceCost(stars)=12000*(stars+1)^2`), fuse (60,000 gold, gems cross-fuse) and lucky exchange (50,000 gold) operate on bag items. Tier names Xanh/Bạc/Tím/Vàng are `verified-web`; the 1–2/3/4/5 mapping and all stat values are `remake-design`.
- **R17b shared combat**: `combatDamage(atk,rng)=max(1,round(atk*(0.9+0.2*clamp(rng))))`; pure `resolveBattle({allies,enemies,rng,maxRounds:60})` runs living allies then living enemies and returns turns with attacker/target/damage/HP left. `simulateExpeditionBattle()` keeps the old boss HP formula and uses boss attack `0.0225*stage.hp+80*match`; arena resolves once, saves attempt+reward together and plays saved turns at 0.72 s. Forest boss stays real-time but uses the same stats/damage. All resolver/tuning choices are `remake-design`. `Sức mạnh=floor(1.05*(HP+5*ATK))` is an inferred formula from the 2013 blog, not a quoted VNG formula.
- Other R8–R12 systems (forest boss, mushroom machines floors 1–2, pearl clams, twilight butterflies/net energy, kingdom stars, codes, wheel, personal skills, gear bag) are documented in `docs/R8_VALIDATION.md`–`docs/R12_VALIDATION.md`; their code remains authoritative. **Greenhouse extraction:** the legacy greenhouse/Hang Hoa Nguyên Liệu system is not present on `dev`; it is preserved on `feature/hang-hoa-nguyen-lieu`. No inspected research establishes it as an original-web feature. Mushroom navigation now has four zones, with the firefly house at zone 4 (level 40) instead of zone 5. Old saves remain readable and are backed up before the greenhouse fields are omitted.
- **No offline world simulation**: closing the tab only lets timestamp-based crop/cooldown timers advance; no automatic harvest, machine collection, guardian catching, expedition or income while closed. (`kvtm-wiki.md` says the original Web game described real-time growth even with machine off; remake intentionally does not simulate active collection/income while closed.)

### 3.10 Persistence and saves

- **Envelope and validation**: primary/backup keys are profile-dependent in R14 (below); payload remains `{version: 13, savedAt, payload: {state, warehouse}}`; `SAVE_FIELDS` is the state allowlist and `validSave()` accepts versions 8–13 with structural checks. Older keys are never intentionally overwritten.
- **R14 key scheme**: `BASE_SAVE_KEY='kvtm_save_v13'`; Offline uses `kvtm_save_v13` / `kvtm_save_v13_backup`; Demo uses `kvtm_save_v13__demo` / `_backup`; Google uses `kvtm_save_v13__google_<sanitized-sub>` / `_backup`. `setSaveProfile(profile)` derives a safe id (`[A-Za-z0-9_-]`, max 120) and resets transient save state. Only Offline may migrate the v12→v8 chain; Demo and Google always start in their own namespace. `deleteCurrentProfileSave()` backs the explicit Demo reset. Export filename includes the active profile id.
- **Restore**: tries the active profile's primary then backup; if primary corrupt and backup valid, falls back (marks `restoredFromBackup`). If the active profile's own primary/backup are both invalid, writes are blocked and bytes retained. Invalid legacy candidates are skipped so an older valid version may still be recovered; corrupt Offline/legacy data does not block a fresh Google profile. Multi-tab conflict is detected through `storage` events (warning + save block), not a lock. Autosave triggers on HUD microtask, 5 s interval, `pagehide`, hidden-tab `visibilitychange`.
- **Import/export**: JSON export; import capped at 4 MB, validated; import writes backup of a valid prior primary and sets `saveBlocked` to force reload. Old v3 demo store not migrated. R14 VM tests cover isolation/reset/migration; R14/R15 native Chromium tests verify reload, corrupt-primary fallback and close/reopen persistence. **R16a validation:** v12–13 `friendActions` must have boolean `water`/`bug`/`steal`; friend gardens must keep valid two-floor/nine-slot shapes, catalog-valid content, supported bug IDs, optional boolean marks and string `day` when present. Missing `day` remains accepted for historical v13 entries; malformed friend data rejects the import. The auditor noted that older partial action objects or unknown legacy bug IDs may therefore need future migration rather than silent acceptance.

### 3.11 Render/input/quality (R15)

- Logical resolution remains 972×594; CSS `#stage-scaler` remains uniform (minimum 0.4) and pointer mapping (`pointer.js`) uses `#game-shell` bounds, independent of backing size. `game-loop.js` now applies the active `renderScale`, including screen shake, instead of fixed 2×.
- `computeRenderScale()` (remake-design): `needed=clamp(dpr*stageScale,1,2)`; low = 1, high = `needed`, auto = `needed*autoFactor`, final clamp 0.75–2 and 3-decimal rounding. Backing dimensions are `round(972*scale)` × `round(594*scale)`. DPR 1/1.5/2 Chromium high sizes were 1188×726, 1782×1089 and 1944×1188; low was 972×594.
- `STATE.autoCtrl.quality` is now `"auto"` / `"high"` / `"low"` (new/default profiles `auto`; existing saved high/low remain valid), persisted and consumed by the renderer. High uses full cosmetic particle density; low uses half; auto derives density from its factor. Settings applies changes immediately and defaults back to auto.
- Auto samples visible rAF windows for one second: average `>24 ms` is slow, `<18 ms` fast; two slow windows lower the factor by 0.25 (floor 0.75), three fast windows raise it (cap 1), with a 4,000 ms cooldown. Hidden gaps are excluded, visible long frames count, and gameplay `dt` stays clamped at 0.05 s.
- The registry loader groups 418 image keys into 407 unique URLs after R17b Part B (413 / 402 before it), loads current-map/critical art first and streams the rest. `imageReady()` (`complete && naturalWidth>0`) guards direct draws/`drawSprite()`; `assetsLoaded`/`loadedKeys` count successful decodes while completed/failed keys and URLs are tracked separately. The separate R7 generated-UI-art loader remains a 34-image `Promise.all` and is not part of this loader.
- `cachedGradient()` is caller-keyed, bounded to 256, and reused across draw-time CTM/screen-shake changes. All scale/adaptive/loader constants are remake-design engineering values, not measured VNG rules. Exact verification and limitations: `docs/R15_VALIDATION.md`.

## 4. Google OAuth Client ID setup (R14, static-host only)

Static hosting has no backend. Google Identity Services (GIS) can return a signed ID token (JWT) to browser JavaScript; the remake decodes its public claims to label a local profile. **There is no server-side token verification, no cloud save, no cross-device sync, and no server authority.** Anyone can edit `localStorage`; do not market this as secure login or anti-cheat.

Setup steps:

1. In Google Cloud Console create/select a project (e.g. `kvtm-remake`).
2. Configure **Google Auth Platform → OAuth consent screen** (External, or Internal for Workspace): app name, support email, developer contact; scopes `openid`, `email`, `profile` only. Add test users while in Testing, or publish when ready.
3. **Credentials → Create credentials → OAuth client ID → Application type: Web application**. Name it e.g. `KVTM static site`.
4. Under **Authorized JavaScript origins** add each exact origin to be used — scheme + host + port, **no path, no trailing slash, no wildcard**:
   - local dev: `http://127.0.0.1:8788` (and `http://localhost:8788` only if you actually open that host; pick one origin per browser profile/save).
   - production static host: e.g. `https://<account>.github.io` (GitHub Pages project sites all share `https://<account>.github.io` as origin) or the exact custom domain.
   - `file://` or `null` origins are not suitable for Google sign-in; serve over HTTP(S).
5. Copy the **Client ID** (ends in `.apps.googleusercontent.com`) into `src/core/auth-config.js` (`window.KVTM_AUTH_CONFIG.googleClientId`). The Client ID is public by design. **Never put a Client Secret in this repo or browser code**; this flow does not use one.
6. Client code loads `https://accounts.google.com/gsi/client`, initializes GIS with `client_id`, callback, `auto_select: false`, `cancel_on_tap_outside: true`, renders the button, then validates the returned credential: `aud === googleClientId`, issuer `accounts.google.com` or `https://accounts.google.com`, numeric `exp` not passed, non-empty `sub`. Use `sub` only as a sanitized local profile suffix (`google_<sanitized-sub>`). Profile name/email/avatar from the token are untrusted display text (escape/render with `textContent`; avatar URL restricted to `https://` and length-clamped).
7. Test on the exact authorized origin and record the result in `docs/R14_VALIDATION.md`. Common failures: `origin_mismatch` / disabled button (origin missing/mismatched), empty Client ID (button disabled with helper note), blocked third-party script/offline (Google unavailable; Offline/Demo must still work), expired or wrong-audience token (reject with visible message).
8. Explain in UI/docs: signing in only names a **local save namespace on this browser origin**; clearing site data deletes it; another browser/device starts empty unless the player manually exports/imports JSON. `rememberProfile` controls whether the active-profile marker (`kvtm_active_profile_v1`) persists. Logout returns to the gate without deleting saves; only Demo reset deletes the Demo namespace.

## 5. Static deployment and security limits

- **Hosting**: any static file server capable of serving `index.html`, `src/`, `assets/` (e.g. GitHub Pages, Netlify, Cloudflare Pages, a local Python HTTP server via `RUN_GAME.bat`). No server runtime, database, secrets, or npm build step is required. `dist/KVTM.html` is generated by `tools/build.py` only when a build artifact is in scope.
- **Public by nature**: all client code, asset data, balance tables and the Client ID are downloadable. Do not store secrets or private keys anywhere in the repo.
- **Client-side trust boundary**: `localStorage` is user-editable, the system clock is user-controlled (crop timers/daily resets use `Date.now()`), saves can be edited/imported, and leaderboard/friends/presence are simulated. Never claim anti-cheat, server-authoritative saves, secure OAuth sessions, or real multiplayer.
- **Data safety**: saves are per origin (and per profile namespace in R14); clearing browser storage or switching origins/hosts loses access unless the player exported JSON. Export backups before upgrades. Account for storage quota errors (writes can be blocked; preserve invalid data rather than overwriting it).
- **Untrusted input**: imported save JSON (validated, 4 MB cap) and Google profile claims/names must be treated as untrusted (no raw HTML injection; sanitize storage ids to `[A-Za-z0-9_-]`, max 120 chars; avatar only `https://`).
- **Offline-first**: Google and all online services are optional; Offline and Demo profiles must remain playable with no network and with an empty `googleClientId`.
- **Privacy**: minimal Google claims (`openid`, `email`, `profile`); no server receives or stores tokens; no analytics/backend is present. State this in the gate footnote/docs.

## 6. Roadmap R14–R20 (summary)

Detailed scope, acceptance criteria and work items are in `docs/IMPLEMENTATION_PLAN.md` §4–§5. Each phase ends with a new `docs/R<N>_VALIDATION.md`, updated `README.md`, updated roadmap/status, passing tests (or recorded blocks), and intact asset/save compatibility.

| Phase | Focus | Key deliverables | Baseline status |
| --- | --- | --- | --- |
| **R14** | Profile gate, per-profile saves, Demo isolation, Arena repair | `auth-config.js`, `auth.js`, `demo.js`, `auth.css`, profile gate DOM, namespaced saves, logout/reset, working arena button + tests, updated manifest/VM loaders | **Implemented and validated in working tree (uncommitted)**; real Google sign-in unverified — `docs/R14_VALIDATION.md` |
| **R15** | Adaptive DPR and real quality tiers | Central render-scale helper, DPR/quality-driven canvas backing, functional `autoCtrl.quality` effects, frame-time downgrade with hysteresis, critical-first loader, pure tests + DPR browser checks | **Implemented and validated in working tree (uncommitted)**; visual/physical-GPU checks unverified — `docs/R15_VALIDATION.md` |
| **R16** | Social simulation depth | R16a: late-login guard, fixed/labelled leaderboard, deterministic per-day friend gardens, data-driven visitor, expedition/arena stat separation, photo/import validation + tests. Still open: optional normalized provider, deterministic visitor schedule, pure seeded expedition combat | **R16a implemented and validated in working tree (uncommitted)**; broader R16 remains planned/open; R16 browser screens unverified — `docs/R16_VALIDATION.md` |
| **R17** | Equipment identity, combat model, approved content | R17b Part A: item instances/schema-2 migration, shared `warriorCombatStats`/resolver, arena exactly-once playback, gear UI and audit fixes. Part B: five approved AI sprites (four shop pots + red bean) with full shop/plant/save integration; unapproved candidates omitted | **Implemented and validated** — `docs/R17B_VALIDATION.md` |
| **R18** | Content expansion | Additive provenance-backed crops/pots/fertilizers/events/story/NPCs; every new asset registered/verified; no invented VNG tables | Planned |
| **R19** | Late-game economy and parity | Multi-stage deterministic economy scenarios, cloud/Rainbow/late-level audit, offline-timer decision, long-run performance | Planned |
| **R20** | Hardening, regression, final acceptance | Environment-configurable browser tests, security/robustness pass, final docs/asset hashes, optional design-only Online adapter (server-side token verification/account saves; not shipped) | Planned |

## 7. Current gaps and doc discrepancy log

- **R13 baseline vs working tree**: R14 (profiles/Demo/arena), R15 (adaptive rendering/loading), R16a (late-login/social correctness) and R17a (additive content) are committed on `dev`; R17b Part A is implemented and validated in the working tree. Check `git status --short`/`git log` before citing a baseline. `docs/asset-manifest.json` records 28 scripts, 4 stylesheets and optional Google Identity Services, and `python tools/verify.py` passes. `dist/KVTM.html` is rebuilt for R17b.
- **Arena, rendering and R16a correctness are no longer open R13 gaps in the working tree**: R14 browser smoke confirms the arena loop; R15 Chromium checks confirm functional auto/high/low scaling and pointer mapping; R16a Node tests cover late login, social data, expedition stat separation, photo guard and friend-save validation. Historical §§2–3 of `IMPLEMENTATION_PLAN.md` intentionally retain the old R13 gap snapshot.
- **Google/visual/hardware limits**: real Google sign-in still needs a configured Client ID and authorized origin; the R16a late-popup guard is tested in VM and Chromium without a real Google account. `tools/test-r16-browser.py` exercises the leaderboard and a friend garden. Earlier screenshots were not visually inspected either. DPR/quality results are Playwright Chromium emulation, not physical-GPU or weak-PC/long-session benchmarks.
- **R7 generated-art loader**: `src/ui/r7-art-renderer.js` still initializes its own 34-image UI set through `Promise.all`; failure logs `R7 asset init` and skips that enhancement. It is separate from the R15 registry loader and remains a robustness candidate.
- **Social**: R16a fixed the leaderboard field/invention bug, daily friend-garden regeneration, hardcoded visitor identity and dead duplicate friend modal. Friends remain static, gardens synthetic, the visitor cosmetic, and the board explicitly offline. Optional normalized-provider work, deterministic visitor scheduling and browser checks of the visitor and expedition remain open.
- **Expedition**: R16a removed the erroneous `stats.arenaWins`/`q_arena` credit. R17b replaced the summed-ATK/HP resolver with the shared per-warrior `resolveBattle`; boss HP/rewards/first-clear/15% repeat rules are unchanged, and the boss attack constant was tuned against 500-seed old rates. The expedition UI consumes the new turn records.
- **Equipment/content/authority/data loss**: see `AGENTS.md` “Current known gaps”.
- **Verification status**: reviewer-observed 2026-12-22 R17b runs passed all ten Node suites (cloud 73, offline 33, R11 27, R12 31, R13 31, R14 76, R15 72, R16 45, R17 26, R17b 445 = 859 assertions), 28 syntax checks and all ten browser fixtures; `verify.py` passed 443 files / 488 references. Native HTTP reload, corrupt-primary fallback and Chromium close/reopen with a temporary disk profile pass on Windows Chromium. Real Google sign-in and weak-PC frame rate remain unverified. On Windows checkouts `release/KVTM_R7_6_Original.html` is CRLF; `tools/verify.py` may normalize line endings for comparison — do not edit the baseline.
