# KVTM R17b — Gear items and one combat model

## Scope

R17b implements Part A of `docs/WORK_ORDER_R17B.md`: item-instance gear, schema-2 migration, one damage/resolver path for arena, expedition and the forest boss, and arena playback that cannot pay twice. Part B (new pots/beans and approved sprites) is a separate commit.

Evidence: the 2013 player blog section in `docs/REFERENCE_OBSERVATIONS.md` is `verified-web` for gear slot names, tier names, evolution, boss table and pot/bean names. The gear-stat values, star-to-tier mapping, power formula use, resolver rules, migration and all balance are `remake-design` unless explicitly stated otherwise. The power formula was inferred from five of six blog boss rows; it is not a quoted VNG formula.

Out of scope for Part A: evolution, map pieces, a sixth warrior, new bosses, new art, and any save-key/version change.

## Old win rates (recorded before changes)

Recorded on commit `5c1c80a` with `C:\Users\Hi\AppData\Local\Temp\opencode\r17b_record_old.cjs`; raw JSON is `C:\Users\Hi\AppData\Local\Temp\opencode\r17b_old_winrates.json`. Each scenario used 500 battles with mulberry32 seeds 1–500, reused across scenarios. Expedition used the real `resolveExpedition`; arena used `startArenaBattle`/`updateBattle`.

Two team setups were recorded. **Primary tuning target: fixture gear** (the literal `STATE.battle.allies` gear, with only warrior levels changed), because it exercises gear and gives non-degenerate rates. **Sensitivity: career gear** (`initCareer()`, all gear empty), which represents a fresh career.

### Fixture gear — old expedition

| Level | 301 m1 | 301 m5 | 305 m1 | 305 m5 | 310 m1 | 310 m5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| 10 | 100.0% | 12.2% | 0.0% | 0.0% | 0.0% | 0.0% |
| 20 | 100.0% | 100.0% | 55.0% | 0.0% | 0.0% | 0.0% |
| 40 | 100.0% | 100.0% | 100.0% | 8.6% | 0.0% | 0.0% |

Arena, fixture gear: L2 100.0%, L10 100.0%, L20 100.0%, L40 100.0%.

### Career gear — old expedition (sensitivity)

| Level | 301 m1 | 301 m5 | 305 m1 | 305 m5 | 310 m1 | 310 m5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| 10 | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| 20 | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| 40 | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |

Arena, career gear: L2 100.0%, L10 100.0%, L20 100.0%, L40 100.0%.

## Implementation

- `src/gameplay/gear.js`: seven slot keys (`helm`, `armor`, `weapon`, `gem1`–`gem4`), item shape `{id,slot,name,sprite,stars}`, and `gearStats(slot,stars)`. HP is 145/star for helm, armor and every gem; ATK is 55/star for weapon and 26/star for gem1/gem3. Stored `hp`/`atk`/`rage` are ignored. `makeGear` uses persisted `battle.nextGearId`, never `Date.now()`.
- Equip/unequip/enhance/fuse/lucky are domain helpers in `gear.js`. A full-bag swap removes the chosen bag item first, then returns the replaced item, so it always has room; weaker swaps and cross-gem-slot equips are allowed. Gems fuse with any gem of the same star. Refusals happen before any gold/bag mutation.
- `src/core/persistence.js`: `battle.gearSchema=2` and `nextGearId` are validated strictly, including unique IDs across bag and equipped items, bag ≤16, known slots and integer stars 1–5. Saves without `gearSchema` remain valid and are migrated by `migrateGear(true)` during `restoreProgress()`. Envelope version and storage keys are unchanged; `_backup` behavior remains.
- `src/gameplay/combat.js`: `combatDamage(atk,rng)` clamps the roll and applies `max(1, round(atk*(0.9+0.2*r)))`. Pure `resolveBattle()` runs living allies then living enemies each round, caps at 60 rounds as a loss, and returns turn records with attacker/target/damage/HP left. `simulateExpeditionBattle()` wraps one boss with the existing HP formula and `0.0225*stage.hp + 80*match` attack.
- `src/gameplay/arena.js`: resolves once at start, applies the reward immediately, saves attempt and reward together, then plays saved turns at 0.72 s. Playback persists its turn and never re-rolls or pays again. A legacy active save without a result ends safely without reward.
- `src/core/progression.js`: `warriorCombatStats()` now derives from equipped items via `gearStats`; `resolveExpedition()` builds a team snapshot and delegates to `simulateExpeditionBattle`; old duplicate `fuseGear` was removed.
- `src/core/state.js` / `src/core/demo.js`: fresh/demo state uses schema-2 items and unique IDs.
- `src/render/game-loop.js`: forest boss uses `warriorCombatStats` and `combatDamage`; the boss remains real-time. The arena hover tooltip no longer assumes numeric gear. The boss trigger in `src/input/pointer.js` is unchanged.
- `src/input/controls.js`: formation cards use derived combat stats and power.
- `src/ui/upgrade-and-activities.js` / `src/styles/refinements.css`: gear window shows item tiers (Xanh/Bạc/Tím/Vàng), derived stats, warrior/team `Sức mạnh = floor(1.05*(HP+5*ATK))`, equip/swap/unequip and enhance/fuse/lucky controls. Imported item names are HTML-escaped. Bag gems open a four-slot picker. Expedition playback now consumes `side`/`damage`/`targetHp` turns and tracks exact per-ally HP.

## New win rates and comparison

Same 500 mulberry32 seeds per scenario after integration. Raw JSON: `C:\Users\Hi\AppData\Local\Temp\opencode\r17b_new_winrates_0.0225.json`.

### Fixture gear — new expedition

| Level | 301 m1 | 301 m5 | 305 m1 | 305 m5 | 310 m1 | 310 m5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| 10 | 100.0% | 13.6% | 0.0% | 0.0% | 0.0% | 0.0% |
| 20 | 100.0% | 99.4% | 57.0% | 0.0% | 0.0% | 0.0% |
| 40 | 100.0% | 100.0% | 100.0% | 11.0% | 0.0% | 0.0% |

Maximum absolute fixture deviation from old: **2.4 percentage points** (L10 301 m5 +1.4, L20 301 m5 −0.6, L20 305 m1 +2.0, L40 305 m5 +2.4). All other fixture cases are unchanged at 0% or 100%. This meets the 10-point requirement.

### Career gear — new expedition (sensitivity)

Identical to old: L2/L10/L20 all 0%; L40 301 m1 100%, all other listed cases 0%.

Arena, both setups: old 100% at L2/L10/L20/L40; new 100% at the same levels.

## Verification

Commands were run on 2026-12-22 from `D:\sky-garden` after integration.

### Syntax and Node

- Full source syntax pass: `checked 28, failed 0`.
- `node --check` also passed for the new R17b test file.

| Command | Exact observed ending |
| --- | --- |
| `node tools/test-cloud.cjs` | `PASS 73 cloud assertions` |
| `node tools/test-offline.cjs` | `PASS 33 offline assertions` |
| `node tools/test-career-r11.cjs` | `PASS 27 R11 assertions` |
| `node tools/test-r12.cjs` | `PASS 31 R12 assertions` |
| `node tools/test-r13.cjs` | `PASS 31 R13 assertions` |
| `node tools/test-r14.cjs` | `PASS 76 R14 assertions` |
| `node tools/test-r15.cjs` | `PASS 72 R15 assertions` |
| `node tools/test-r16.cjs` | `PASS 45 R16 assertions` |
| `node tools/test-r17.cjs` | `PASS 26 R17 assertions` |
| `node tools/test-r17b.cjs` | `PASS 349 R17b assertions` |

Total: **763 assertions**.

### Assets and build

```text
PASS: 438 files, 483 references, original SHA-256 verified (working-tree CRLF normalized to LF for comparison; bytes unchanged)
```

`python tools/build.py` produced `dist/KVTM.html`; the artifact was not hand-edited.

### Browser fixtures

All ten scripts exited 0 against the rebuilt artifact:

| Script | Observed result |
| --- | --- |
| `tools/test-cloud-browser.py` | purchases/floor 2, gem dock, floor 20/rainbow/wish, simulated restore, no JS errors |
| `tools/test-offline-browser.py` | native HTTP 413 images; real reload; export; corrupt-primary fallback; Chromium close/reopen with disk profile |
| `tools/test-r12-browser.py` | 413/413 assets, journal/profile save, purchase/lock, audio preference, no page errors |
| `tools/test-r13-browser.py` | collection and pagination, crop care, fertilizer, forge, guardian/save, no page errors |
| `tools/test-r14-browser.py` | profile gate, Demo isolation, arena reward/persistence, no page errors |
| `tools/test-r15-browser.py` | DPR 1/1.5/2, quality switching, pointer `486,297`, loader and no page errors |
| `tools/test-r16-browser.py` | stable friend garden/offline label, blocked visiting photo reward, late profile refusal, no page errors |
| `tools/test-r17-browser.py` | R17 sprites, shop purchases, gameplay/crop info, greenhouse extraction, farm-book layout/class lifecycle, no page errors |
| `tools/test-r17b-browser.py` | gear tiers/derived stats/power, full-bag swap, weaker swap, unequip refusal, fuse/lucky paths, gem cross-fuse, arena reload pays once, no page errors |
| `tools/test-offline-inline.py` | inline 413/413 images, save controls, quests, forge, story, locked pot, constellation, no page errors |

R15 headless cadence in the final run was `{'frames': 89, 'averageMs': 17.416, 'p95Ms': 16.8}`. This is headless Chromium cadence, not a physical-GPU benchmark.

## Independent review

`kvtm-auditor` reviewed the Part A diff and new files. It confirmed no critical/high correctness bug in the gear/migration invariants, atomic gear actions, ID uniqueness, or arena/expedition reload safety. It reported six lower-severity issues, all confirmed in code and fixed:

1. Bag gems now open a four-slot picker (`data-gem-target`) and pass the chosen slot to `equipGear`, so a gem can move to any gem socket.
2. Save-supplied item names are HTML-escaped in bag, equipped, unequip and gem-picker markup. The browser test imports a schema-2 save with markup in an item name and verifies it stays inert.
3. The enhance success toast now shows the actual post-enhance star count.
4. Expedition playback tracks each ally's HP and uses the resolver's `targetHp`, so overkill cannot zero the displayed team HP while allies remain alive. Boss HP uses the same exact remaining-HP value.
5. Expedition squad and stage 304 now use registered `war_cucumber`, not missing `war_cuke`.
6. A legacy active arena save without a result resets ally/enemy HP and lunge before ending, with no reward.

The follow-up Node suite has 349 R17b assertions. Browser coverage includes the gem picker, exact enhance toast, deterministic overkill playback, cucumber sprites, XSS-inert item names, and the earlier arena reload checks. The auditor did not run commands or recompute the win-rate tables; those results are from the commands recorded above.

A second read of the fixes found two smaller hardening items, also fixed: the ally `w.name` interpolation in the gear modal is now escaped and covered by the same imported-save browser test, and the legacy expedition-turn fallback updates the targeted ally's tracked HP before recomputing the team total. No new high/critical issue was reported.

## Limitations

- The old expedition model used aggregate team HP and one boss attack per round; the new resolver tracks individual warriors. Rates are a balance check, not recovered VNG behaviour.
- Real Google sign-in and weak-physical-PC frame rate remain unverified.
- No evolution, sixth warrior, map pieces, new bosses or new art are included in Part A.

## Part B — approved new pots and bean

Part B is a separate commit. Only the five `SELECTION.md` decisions marked `SHIP` were integrated. `pot_golden_snail`, `pot_aquatic`, `crop_bean_green` and `crop_bean_gold` had no approved candidate and are absent. Names are `verified-web` from the 2013 player blog. Art is `remake-design, AI-generated`; prices, bonuses, levels, care and the red-bean timing are `remake-design`.

| ID | Name | Role / acquisition | Remake-design values | Sprite / anchor |
| --- | --- | --- | --- | --- |
| `pot_kirin` | Chậu Kì Lân | Shop pot, not in `POT_UPGRADE_CHAIN` | Level 145; 1,750,000 gold or 245 Xu; +100% gold / +98% EXP | `pot_kirin`; soil `[0.51,0.42]` |
| `pot_diamond` | Chậu Kim Cương | Shop pot, not in `POT_UPGRADE_CHAIN` | Level 150; 1,900,000 gold or 265 Xu; +102% gold / +100% EXP | `pot_diamond`; soil `[0.485,0.405]` |
| `pot_cloud_sea` | Chậu Biển Mây | Shop pot, not in `POT_UPGRADE_CHAIN` | Level 155; 2,050,000 gold or 285 Xu; +104% gold / +102% EXP | `pot_cloud_sea`; soil `[0.505,0.415]` |
| `pot_aries` | Chậu Bạch Dương | Shop pot, not in `POT_UPGRADE_CHAIN` | Level 160; 2,200,000 gold or 305 Xu; +106% gold / +104% EXP | `pot_aries`; soil `[0.51,0.415]` |
| `crop_bean_red` | Đậu Đỏ | Vegetable seed, shop and friend gardens | Level 26; 21,600 s; 36,000 gold / 900 EXP; 12,000 gold or 220 clover or 8 Xu; care `0.62/0.78` | `crop_bean_red`; root `[0.5,0.98]` |

Integration notes:

- `potRequired()` honors an optional `requiredLevel` for shop pots, so they do not become level-1 high-tier items. `potUpgradeQuote()`, the upgrade modal, cauldron auto-target and crop-info action all distinguish a non-chain shop pot from a max-tier chain pot. The generic three-of-a-kind set bonus applies because their required levels are at least 35; the crop-info note shows the extra +5% Vàng & EXP.
- The crop is present in `SEEDS`, `SEED_LEVELS`, `FARM_CARE`, `PLANT_ROOT_ANCHORS` and the friend seed pool. Shop, planting, growth, harvest, farm book, Demo and save validation are generic. No new save field or migration is needed.
- Farm-book spacing was tightened from 5 px to 2 px so a full five-row page remains visible with the larger catalog; the existing R17 browser fit assertion still passes.
- The five new assets are registered in `ASSET_DATA`, `docs/asset-manifest.json` and `docs/asset-sha256.txt`. Current totals are 443 files / 22,715,885 bytes / 488 references / 419 registry entries / 418 registry images / 407 unique image URLs. Full provenance and visual caveats are in `docs/REFERENCE_PROVENANCE.md` §8.

### Part B verification

Commands were run on 2026-12-22 after the content integration and after `python tools/build.py` rebuilt `dist/KVTM.html`.

- Syntax: `checked 28, failed 0`; `node --check tools/test-r17b.cjs` passed.
- Node: cloud 73, offline 33, R11 27, R12 31, R13 31, R14 76, R15 72, R16 45, R17 26, R17b **445**. Total **859 assertions**, all PASS.
- `python -X utf8 tools/verify.py`: `PASS: 443 files, 488 references, original SHA-256 verified (working-tree CRLF normalized to LF for comparison; bytes unchanged)`.
- All ten browser fixtures exited 0. The new R17b checks observed: 418/418 registry images decode; shop pages contain all four new pots and `crop_bean_red`; the cloud renderer draws all five new sprites; non-chain pot refusal and crop-info care buttons work; schema-2 item and ally names stay inert; arena reload pays once.
- R17 farm-book seed/pot pages, visible actions and modal-class lifecycle still pass after the spacing adjustment.
- R15 headless cadence in this run: `{'frames': 89, 'averageMs': 16.854, 'p95Ms': 16.8}`. This is headless Chromium cadence, not a physical-GPU benchmark.
- Actual gameplay and farm-book screenshots were written to `C:\Users\Hi\AppData\Local\Temp\kvtm-browser-shots\KVTM_R17B_PartB_Gameplay.png` and `KVTM_R17B_PartB_FarmBook.png`. Visual researchers observed no broken/white-box images, five potted plants rooted at the soil line, and complete farm-book controls. Page 7/7 showed Kim Cương, Biển Mây and Bạch Dương; the R17 page-6/7 screenshot showed Chậu Kì Lân as the fifth card with a full-colour icon and no clipping. At roughly 50 px in gameplay, the two blue-white pots are hard to order by eye, and the red crop still reads as cherry/berry-like.

Part B independent review: `kvtm-auditor` confirmed no critical/high bug. It noted that the cauldron entry with only shop pots opened the forge without explanation; that path now shows `Chậu cửa hàng không thể nâng cấp.` before opening the forge. It also noted that the generic three-of-a-kind set bonus applies to the new high-level shop pots; this is now documented above. The purchase gate was checked in code: `gardenPurchaseQuote()` calls `canBuyGardenItem()`, which uses `itemRequired()`/`potRequired()` and therefore the new `requiredLevel` values.

Part B limitations: the red-bean sprite reads more like cherries/berries than pods at small size; `pot_kirin` is dragon/lion-like rather than an unambiguous qilin. They were integrated because the external selection marked them `SHIP`, and the caveats are recorded rather than hidden. Real Google sign-in and weak-physical-PC frame rate remain unverified.