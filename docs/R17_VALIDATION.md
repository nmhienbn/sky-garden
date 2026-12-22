# KVTM R17a — Additive crops and pots (content batch 1)

## Scope and naming

R17a is the first narrow content slice pulled forward from the broader R18 content-expansion roadmap. It adds two crops and two upgrade-chain pots using art that was already registered and immutable. The original R17 equipment-instance/shared-combat scope remains open as **R17b**; it is not partially claimed here.

All names, Vietnamese labels, balance values, unlock levels and friend-garden pool choices below are **remake-design**. No new **verified-web** rule is claimed, no VNG table is reconstructed, and no research screenshot was used as runtime art. `docs/REFERENCE_OBSERVATIONS.md` records that the inspected primary pages supplied no verified name, price, grow time or upgrade statistic for these four IDs.

Out of scope: new binary assets, equipment instances, combat changes, seasonal events, new save keys, a save-version bump, AI-generated shipping art, and any runtime dependency on Python, Hugging Face or a network service.

## Content table

| ID | Role and acquisition | Remake-design values | Existing sprite (dimensions, SHA-256) | Render anchor |
| --- | --- | --- | --- | --- |
| `flw_marigold` | Cúc Vạn Thọ; seed shop, planting, harvest, farm book and friend gardens | Level 6; 5,400 s; 2,400 gold / 140 EXP; 1,200 gold or 2 Xu; dry/pest `0.72 / 0.84` | `assets/plants/flw_marigold.webp` (84×100), `a448f072c83a3413e54a45de8838f7de723856ee99fea4cc83a6a636f3fa73a9` | root `[0.5,0.98]` |
| `flw_radish` | Củ Cải Tinh Nghịch; `isVeg:true`; seed shop, planting, harvest, farm book and friend gardens | Level 11; 7,200 s; 9,000 gold / 320 EXP; 3,000 gold or 3 Xu; dry/pest `0.66 / 0.80` | `assets/plants/flw_radish.webp` (65×100), `271a836786fd76d44e7200522c68965b7dbfd99f5b262ecaf7d3fd8d1acb439a` | root `[0.52,0.95]` |
| `pot_square_gold` | Chậu Hoàng Kim Thạch 5★; shop and appended upgrade target after `pot_hermes` | Level 135; +96% gold / +94% EXP; 1,450,000 gold or 205 Xu; upgrade price is the normal 45% of target price | `assets/pots/sprites/pot_square_gold.webp` (184×174), `5267e5a2ba7ac92cc106b130a2acdb38c85c6b677f3058f47945af147462c23c` | soil `[0.5,0.38]` |
| `pot_artemis_classic` | Chậu Artemis Cổ Điển 5★; shop and appended upgrade target after `pot_square_gold` | Level 140; +98% gold / +96% EXP; 1,600,000 gold or 225 Xu; upgrade price is the normal 45% of target price | `assets/pots/sprites/pot_artemis_classic.webp` (125×130), `d96562c697373066c8646c814f22d7a790c0f0dc2e804ad7f35b362c7024e34d` | soil `[0.52,0.66]` |

The two pots are appended to `POT_UPGRADE_CHAIN`, so all 27 existing level, price and rate indices stay unchanged. Both new pots meet the existing `potRequired >= 35` rule and therefore participate in the three-of-a-kind +5-point set bonus. Their R5 animation entries use the existing intermittent sparkle path with `part:null`; no overlay sprite was invented.

## Gameplay integration

- `src/data/catalogs.js`: two `SEEDS` and two `POTS` rows with shop prices/descriptions.
- `src/core/progression.js`: `SEED_LEVELS` entries; the existing `canUseSeed()` purchase/planting gate applies without a special case.
- `src/gameplay/farming.js`: both `FARM_CARE` rows; existing watering, pest, fertilizer, harvest, set-bonus and upgrade paths apply.
- `src/core/state.js`: appended pot-chain links and legacy literal inventory entries. `initCareer()` still constructs a fresh level-1 career; the literals are not new-player gifts.
- `src/gameplay/garden-actions.js`: both crops/pots enter the deterministic friend-garden pools. They do not depend on the extracted greenhouse system.
- `src/render/sprites.js`: existing root/soil anchor tables and R5 sparkle configuration. The four sprites were not edited.
- Save compatibility: the existing generic `inventory`, placed-slot and `farmBook().harvests` structures hold the new IDs. No key or version changed. Node coverage writes and reloads inventory, a placed mature crop, and both harvest counts.

## Greenhouse extraction to a feature branch

The research pack contains no evidence that the original web game had a greenhouse, and the R8–R12 validation documents do not establish one. The `greenhouseSlots` / `alchemyFlowers` system was therefore legacy **remake-design**, not a `verified-web` feature. It has been moved out of `dev` to **`feature/hang-hoa-nguyen-lieu`**, which preserves the full R14–R17a snapshot including the five-species greenhouse.

On `dev`:

- `greenhouseSlots`, `alchemyFlowers`, `GREENHOUSE_ALCHEMY`, `harvestGreenhouseSlot()`, the floor-4 renderer/hit-tests, alchemy HUD and greenhouse initialization are removed.
- Mushroom navigation is contiguous again: levels `[0,5,10,20,40]` map to four zones. The firefly house moves from zone 5 to **zone 4**, including its background, net chip, pointer interactions, Demo shortcut and harvest-all branch.
- The immutable assets and registry keys for the old greenhouse (`bg_mushroom_greenhouse`, `material_fire`, `material_water`, `material_sea`) remain untouched but unused. No asset or hash was removed.
- Save envelope/version stays 13. `greenhouseSlots` and `alchemyFlowers` are no longer required or copied from new saves. Old saves with those extra fields still pass `validSave()`; the existing write path copies the valid prior primary into `_backup` before writing the new shape. An old `mushroomFloor:5` restores to 4, while an old greenhouse floor 4 at level 34 clamps to the highest unlocked zone (3).
- R17 Node coverage asserts the four-zone table, old-save acceptance, backup retention, omission from new saves and both floor-clamp cases. Chromium asserts that the greenhouse globals are absent, only four zone buttons exist, and zone 4 renders the firefly house.

## Visual inspection and the farm-book fix

`kvtm-visual-researcher` inspected the four source sprites and the R17 Chromium screenshots. Source inspection found casual-cartoon art suitable for the game and noted that neither pot opening is a simple ellipse: the gold pot has an isometric square soil surface, while Artemis Classic is a crescent scoop. The current single-point anchors are therefore deliberate render-space approximations, not claims about a complete planting footprint.

At gameplay scale, the reviewer found both plants naturally seated in both pots, with no floating, sinking, horizontal offset, plant-scale mismatch or bad overlap. The gold/Artemis pots differ in perspective and ornament, a minor art-direction inconsistency accepted for this reuse batch. No anchor change was made after that visual check.

The first farm-book review did expose a real layout defect: on the five-row **Hoa** page, the final action row was below the visible scrollport. `openFarmBookModal()` now keeps its original compact layout and adds a dedicated `farm-book-modal` class; `refinements.css` tightens only this modal's content gap from 9 px to 5 px. `showModal()`, `showConfirmModal()` and `closeModal()` all remove the class, so it cannot leak into a later dialog. The R17 browser fixture asserts `scrollHeight <= clientHeight + 1` and that `#book-profile` is inside the content viewport on both the last seed page and last pot page, checks the compact class remains present, and exercises both class-cleanup paths.

Final visual recheck confirmed the compact farm-book frame, all five seed rows, `3/3` pagination and both action buttons fully inside the modal. A separate zone-4 screenshot confirmed the Firefly House title/egg/timer and no greenhouse planting grid or Hỏa/Thủy/Hải Sinh panel.

Inspected R17 screenshots (temporary test artifacts, not shipped):

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `KVTM_R17_New_Content_Gameplay.png` | 1,016,086 | `2f0192baae31186391b008305530d04cbebc1025cd69b87fa960114d7b07da67` |
| `KVTM_R17_Crop_Info.png` | 838,627 | `3ff71f551b60895f7e50932727eda807c11809b99852844212d1a3a08176fc59` |
| `KVTM_R17_Firefly_Floor4.png` | 1,111,410 | `1bcfae3bdad2b5afc00246e1b8472c6261e62a09050a6d9e7abd696a7b2d9a6d` |
| `KVTM_R17_Farm_Book_Seeds.png` | 779,486 | `1c19da7a3938a5f3677f650cc4d756ef869b5ea68ca2ad5e1503c2779209d6b8` |
| `KVTM_R17_Farm_Book_Pots.png` | 807,927 | `74f2aec3049a07323fba7b87dbf242ef55ad3e2584852b1b793dde94ed871bc4` |

## Verification

All commands below were run on 2026-12-22 from `D:\sky-garden` after the final R17a and greenhouse-extraction changes.

### Syntax and Node

- Changed UI scripts: `node --check src/ui/shop-and-dialogs.js` and `node --check src/ui/upgrade-and-activities.js` exited 0.
- Full source syntax pass: `checked 26, failed 0`.

| Command | Exact observed ending |
| --- | --- |
| `node tools/test-cloud.cjs` | `PASS 73 cloud assertions` |
| `node tools/test-offline.cjs` | `PASS 33 offline assertions` |
| `node tools/test-career-r11.cjs` | `PASS 27 R11 assertions` |
| `node tools/test-r12.cjs` | `PASS 31 R12 assertions` |
| `node tools/test-r13.cjs` | `PASS 31 R13 assertions` |
| `node tools/test-r14.cjs` | `PASS 73 R14 assertions` |
| `node tools/test-r15.cjs` | `PASS 72 R15 assertions` |
| `node tools/test-r16.cjs` | `PASS 45 R16 assertions` |
| `node tools/test-r17.cjs` | `PASS 26 R17 assertions` |

The R17 suite covers catalog integration, purchase gates, both shop transactions, appended upgrade links and preserved indices, the set bonus, planting/maturing/harvest/farm-book flow, friend-garden reachability, save/reload persistence, and the greenhouse extraction/save-backup/floor-renumbering checks. `tools/test-r13.cjs` now compares `FARM_CARE` against `Object.keys(SEEDS)` rather than freezing the old count at 13; this keeps the invariant while allowing additive content.

### Assets and build

```text
PASS: 438 files, 483 references, original SHA-256 verified (working-tree CRLF normalized to LF for comparison; bytes unchanged)
```

No file under `assets/`, `docs/asset-sha256.txt`, or the release baseline changed. The four reused files were already in the 438-file baseline and registry. `python tools/build.py` produced `dist/KVTM.html`; the build artifact was not hand-edited.

### Browser fixtures

All nine scripts below exited 0 against the rebuilt artifact (the native offline test also loads source over HTTP):

| Script | Final observed result |
| --- | --- |
| `tools/test-cloud-browser.py` | purchases/floor 2, gem dock, floor 20/rainbow/wish, simulated restore, no JS errors |
| `tools/test-offline-browser.py` | native HTTP 413 images; real reload; export; corrupt-primary fallback; Chromium close/reopen with disk profile |
| `tools/test-r12-browser.py` | 413/413 assets, journal/profile save, purchase/lock, audio preference, no page errors |
| `tools/test-r13-browser.py` | collection and pagination, crop care, fertilizer, forge, guardian/save, no page errors |
| `tools/test-r14-browser.py` | profile gate, Demo isolation, arena reward/persistence, no page errors |
| `tools/test-r15-browser.py` | DPR 1/1.5/2, quality switching, pointer `486,297`, loader and no page errors |
| `tools/test-r16-browser.py` | stable friend garden/offline label, blocked visiting photo reward, late profile refusal, no page errors |
| `tools/test-r17-browser.py` | registered/decoded R17 sprites, shop purchases, gameplay/crop info, greenhouse extraction and four-zone navigation, farm-book pages/actions and modal-class lifecycle, no page errors |
| `tools/test-offline-inline.py` | inline 413/413 images, save controls, quests, forge, story, locked pot, constellation, no page errors |

The R13 browser fixture now derives the farm-book pot total from `Object.keys(POTS).length`; it still opens the same pages, checks rows and exercises all original R13 flows. This accommodates 29 pots without deleting the assertion.

R15 headless cadence in the final run was `{'frames': 89, 'averageMs': 18.913, 'p95Ms': 33.4}`. This is a headless Chromium cadence check, not a physical-GPU benchmark.

## Art-generation experiments (not shipped)

### Hugging Face smoke test

- Tooling: isolated temporary venv `C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-hf-venv`, Python 3.11, torch `2.16.0+cpu`, diffusers `0.30.3`, NumPy `1.26.4`; `USE_TF=0`, `TRANSFORMERS_NO_TF=1`, `USE_TORCH=1` avoid the machine's unrelated TensorFlow/Keras conflict.
- Model: `segmind/tiny-sd`, revision `cad0bd7495fa6c4bcca01b19a723dc91627fe84f`, model tag `license:creativeml-openrail-m`. The model was downloaded from Hugging Face; it is not a runtime dependency and no model file is in the repo.
- Input: text prompt only, explicitly no research image. Seed `17017`, 12 steps, guidance 7.5, 256×256, CPU. Generation plus setup took 58.743 seconds after download.
- Output: `C:\Users\Hi\AppData\Local\Temp\opencode\hf-tiny-sd-smoke\tiny_sd_marigold_256.png`, 256×256 RGB, SHA-256 `96184dfccf140263f1128cf6a0eb235792325a533083b174617020c85bae5bc7`.
- Inspection verdict: **rejected**. The image is an abstract green mascot/emblem on an opaque white square, not a recognizable marigold; it has soft edges and edge cropping, no alpha, and does not match the game sprites. It was not copied to `assets/`, registered, or shipped.

### Deterministic procedural fallback

`tools/generate_content_art.py` is a standard-library-only SVG/metadata generator. It writes only new files, refuses overwrite, records anchors/hashes/bytes, rejects unsafe IDs/colors/ranges, and uses no AI model, research image, font or network input. Smoke checks passed for XML parsing, metadata hashes/byte counts, root/soil anchors, script/text/external-reference absence, seven bloom/shape variants, invalid CLI rejection and overwrite refusal. Its output remains temporary and unapproved; it is not a substitute for visual review or asset provenance.

## Independent code review

A scoped `kvtm-auditor` review of the R17a integration returned: **no R17a gameplay or save-compatibility bug confirmed**. The four entries flow through purchase gates, planting/care/harvest, appended pot upgrades, set bonus, friend gardens, generic save structures and render tables without a new key/version.

The review did find three issues in the first farm-book/greenhouse presentation pass, all addressed before commit:

1. **Medium — accidental farm-book widening.** The first fix called `showModal(..., false, "farm-book-modal")`, changing the established 430 px compact layout to the 560 px default. The final code keeps `compact=true`; the 5 px content gap alone now passes the five-row fit checks.
2. **Low — modal class leak.** `showConfirmModal()` and `closeModal()` now remove `farm-book-modal` in addition to `showModal()`. The browser fixture opens a confirm dialog directly from the farm book and checks the close path, so the 5 px rule cannot affect later dialogs.
3. **Low — greenhouse sprite/reward mismatch.** The first fix centralized the mapping; the final extraction then removed the entire legacy system from `dev`, so that code now exists only on `feature/hang-hoa-nguyen-lieu`. R17 tests now assert its absence and the save/floor migration instead.

The auditor did not run commands and did not audit the broader R14–R16 changes; their own suites and validation documents remain the evidence for those phases.

## Remaining limitations

- Real Google sign-in remains unverified without a configured Client ID and exact authorized origin.
- Weak-physical-PC frame rate remains unverified.
- The two new pots use different perspective/ornament conventions from each other and from some neighbouring icons; a future art-direction pass may replace them with original additive art.
- No complete original Web seed/pot catalogue or numeric table was recovered. The four entries are remake content, not restored VNG items.
- `tienphong-2015.avif` remains undecoded/uninspected. No research-image crop is shipped, and shipping one would still require exact-file selection plus explicit acceptance of unclear rights.
- Hugging Face output was unsuitable in this trial. No generated image is approved for the game.