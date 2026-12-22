# KVTM Implementation Plan (after R13)

Status: updated 2026-12-22. **R14, R15, the narrow R16a correctness slice and the R17a additive content batch are implemented and validated** (atop the committed **R13 Advanced Farming** baseline `1a24325`; see git history for the later phase commits). Broader R16 social-provider/expedition work remains open, and the original R17 equipment/combat scope is now labelled **R17b**. See `docs/R14_VALIDATION.md` through `docs/R17_VALIDATION.md` for exact observed results and limitations. `dist/KVTM.html` has been rebuilt with R17a. The legacy greenhouse was extracted to `feature/hang-hoa-nguyen-lieu`; `dev` now has four mushroom zones and no greenhouse state. Re-check `git status --short` before starting because other agents may be editing the tree.

Sections 2–3 below are the **historical R13 baseline and gap snapshot**, not the current state. Section 4 records phase targets and current status; §5 retains implementation guidance. If code and this plan differ, code is the current state and this document is the target.

Companion documents:

- `AGENTS.md` — operating rules, load order, commands.
- `docs/RULES_AND_ROADMAP.md` — game rules, verified-web vs remake vs mobile-only, Google OAuth setup, static security limits, roadmap summary.
- `docs/REFERENCE_PROVENANCE.md` — reference files, URLs, asset/derivative policy.
- `docs/R17_VALIDATION.md`, `docs/R16_VALIDATION.md`, `docs/R15_VALIDATION.md`, `docs/R14_VALIDATION.md`, `docs/R13_VALIDATION.md` and earlier `docs/R*_VALIDATION.md` — what was actually verified in each phase.

## 1. Non-negotiable constraints

1. **Architecture stays static and dependency-free**: HTML + CSS + classic scripts loaded by `index.html`; no framework, bundler, ES modules, runtime npm, backend, or database. Build artifact is produced only by `tools/build.py`.
2. **Assets are immutable**: 438 existing files / 483 manifest references stay byte-identical. New art/audio is additive, manifest-registered, provenance-recorded, and verified with `python tools/verify.py` (see `docs/REFERENCE_PROVENANCE.md`).
3. **Save continuity**: never write into older keys; new save shape bumps version and widens validation/migration; backup primary→backup only when the old primary is valid; both invalid = preserve stored data and block writes. Demo saves stay isolated from real career saves.
4. **Evidence labels**: verified Zing Me Web screenshot/source facts, remake design numbers, mobile/ZingPlay-only features, and unknowns stay separate. Never present remake tuning as recovered VNG data.
5. **Exit criteria per phase**: source syntax check, relevant Node VM tests (existing + new assertions), asset verification, updated validation doc with exact observed outputs, honest limitations, updated roadmap status.
6. **No external service is required to play**. Google login is optional and only a local profile gate in a static build; gameplay must keep working with Offline/Demo profiles when Google is not configured or the network is unavailable.

## 2. Baseline snapshot (R13 committed; historical)

| Area | State at `1a24325` | Evidence / files |
| --- | --- | --- |
| Runtime | 23 JS files + 3 CSS files loaded from `index.html`; no modules/framework; `dist/KVTM.html` standalone build supported | `index.html`, `docs/asset-manifest.json` `script_order` |
| Assets | 438 files, 22,002,872 bytes, 483 manifest references; baseline `release/KVTM_R7_6_Original.html` SHA-256 `614c79bb…deecd` | `docs/asset-manifest.json`, `tools/verify.py` |
| Save | `kvtm_save_v13` + `_backup`; legacy fallback v12→v8 same origin; allowlist `SAVE_FIELDS`; validation v8–v13 | `src/core/persistence.js` |
| Career | Level 1, 6,000 gold, 0 clover/Xu, 3 planted + 3 spare clay pots; EXP `round(1500+450L+18L^1.65)`; 8 story chapters; 3 daily rounds | `src/core/progression.js` (`initCareer`, `STORY`, `expRequired`) |
| Farming | Care multipliers, watering/fertilizer, pot upgrade, 3 forge recipes, set bonus, guardian feeding/tick, collection book | `src/gameplay/farming.js`, `docs/R13_VALIDATION.md` |
| Cloud | 20 floors, gem requirements, floor quests, Rainbow (Ngũ Sắc) level 1–5; verified screenshot rules kept separate from remake thresholds | `src/core/cloud-progression.js`, `docs/R9_CLOUD_RULES.md` |
| Expedition | 10 stages (301–310), 5 matches/stage, 3 free/day + tickets, first-clear vs 15% repeat, deterministic summed-ATK/HP simulation, pre-credited rewards | `src/core/progression.js` `resolveExpedition`, `src/ui/upgrade-and-activities.js` `EXPEDITION_STAGES` |
| Arena | Battle code, 3 attempts/day, rewards and `q_arena` quest exist, **but no DOM challenge button** | `src/gameplay/arena.js`, `src/input/controls.js:326` |
| Social | Static 8-entry `FRIENDS`; synthetic friend gardens; leaderboard with static friends + player (fallback bug); cosmetic `onlineVisitor` NPC | `src/data/catalogs.js`, `src/gameplay/garden-actions.js`, `src/ui/upgrade-and-activities.js`, `src/render/game-loop.js` |
| Rendering | 972×594 logical; 1944×1188 backing; fixed `ctx.setTransform(2, 0, 0, 2, …)`; `fitStage()` CSS scale; `autoCtrl.quality` unused | `src/core/runtime.js`, `src/render/game-loop.js`, `src/ui/upgrade-and-activities.js` |
| Tests | 195 Node assertions across 5 suites; Playwright inline build tests on Linux paths; native localhost reload unverified here | `tools/test-*.cjs`, `tools/test-*-browser.py`, `docs/R13_VALIDATION.md` |

## 3. Verified gaps (R13; historical)

### 3.1 Arena battle is unreachable

- `startArenaBattle()` (`src/gameplay/arena.js`) immediately reads `document.getElementById("btn-start-battle")` and writes `btn.disabled` / `btn.textContent` — it throws if the element is missing.
- `index.html` contains **no** `#btn-start-battle`. `src/input/controls.js` around line 326 has the explicit comment `// Arena has no challenge button - only Warrior Equipment & Upgrade`.
- Existing logic: entry guard (`!STATE.battle.active && !STATE.forestBoss.active && !STATE.visitingFriend && canEnterMap("arena")`, arena unlocks at level 8), max 3 attempts/day via `STATE.daily.arenaAttempts`, ally HP reset from `warriorCombatStats`, alternating turns every 0.72 s with random target/damage variance, victory grants `+12 arenaScore`, `+6,000 gold`, `+10 clover`, `+1 item_vial_orange`, `+650 EXP`, increments `stats.arenaWins`; defeat gives no reward. `updateBattle()` is called every frame from `gameLoop`.
- Consequences: daily quest `q_arena` ("win 1 arena battle") cannot be completed; arena rewards and progression are dead content; `arenaScore` is display-only.

### 3.2 Rendering fixed at 2× with unused quality setting

- `index.html` canvas attributes are fixed at `width="1944" height="1188"`. `game-loop.js` hardcodes `ctx.setTransform(2, 0, 0, 2, shX * 2, shY * 2)` every frame and does `clearRect(-20, -20, VW + 40, VH + 40)` in logical units.
- `fitStage()` (`src/core/runtime.js`) scales `#stage-scaler` with a uniform CSS transform, min 0.4. Pointer input (`src/input/pointer.js`) maps `clientX/clientY` through `#game-shell.getBoundingClientRect()` to 972×594 — independent of canvas backing size.
- `STATE.autoCtrl.quality` (`"high"` / `"low"`) is saved by `SAVE_FIELDS`, editable in settings (`upgrade-and-activities.js` around lines 439–440, default at 526), but **never read by the renderer**. There is no DPR awareness on the canvas, no frame-time budget, no automatic downgrade; `r7-art-renderer.js` only samples `devicePixelRatio` for cached generated button/modal art.
- Risk: blurry or wasteful rendering depending on device pixel ratio/window scale; on low-end machines there is no way to reduce cost; the settings toggle is currently cosmetic.

### 3.3 Social systems are offline simulations presented as friends/online

- `FRIENDS` is a hardcoded 8-entry array (`rank`, `name`, `lvl`, `sprite`) in `src/data/catalogs.js`. No account, friend list, or presence API exists.
- `enterFriendGarden(fr)` in `src/gameplay/garden-actions.js` generates a deterministic-but-synthetic 2-floor × 9-slot garden in `STATE.friendGardens[rank]` with fixed pot/seed/decor/bug patterns; it is persisted in the save. Visiting restricts claims/actions to friend-garden rules (no daily quest claims, no daily payment), allows catching bugs/watering/stealing flowers/releasing bugs per the existing code path, and caps friend actions at 10 claims/day (`claimFriendAction`).
- Leaderboard modal (`openLeaderboardModal()`, `upgrade-and-activities.js`) builds rows from `FRIENDS` plus `"Bạn (Chủ Vườn)"`, sorts by level or gold. Bug: it reads `f.level` / `f.gold` but `FRIENDS` entries use `lvl`, so every friend falls back to `420 + idx*17` level and synthetic gold; the visible numbers are neither real nor the catalog values.
- `STATE.onlineVisitor` (`state.js`, drawn in `game-loop.js` around line 133) is a cosmetic NPC that walks in/out with two hardcoded names (`Nguyễn Hoàng Quốc Th...`, `Vua cutegavip1101`) and greetings. It is not persisted, not tied to friends, and performs no social action.
- These systems are acceptable as **explicitly labelled offline simulation**; they must not be described as online/multiplayer until a real backend exists.

### 3.4 Expedition combat is a thin simulation

- `resolveExpedition(st, match, rng)` (`progression.js`) unlocks stage 1 by default; later stages unlock when the previous stage has cleared 5 matches (`cleared[prev] >= 5`) or the current stage already has progress. Limit is 5 matches per stage (`match <= min(5, cleared[current]+1)`).
- Entry validation: not visiting a friend, level ≥ 12, stage unlocked; consumes one of 3 free daily attempts, else one ticket; returns `null` if none. Tickets come from completing a daily round at level ≥ 12.
- Combat is a loop using team sums only: `atk = Σ warriorCombatStats(w).atk`, `maxHp = Σ warriorCombatStats(w).hp`, boss HP `round(st.hp * (0.85 + match * 0.12))`; alternating ally/boss hits with `±15%` RNG variance, boss damage `st.hp*0.025 + match*80`; maximum 400 turns. There are no roles, skills, targeting, gear item identities, or per-warrior survival state. Result is recorded and rewards credited **before** the result animation; reload cannot discard a saved win.
- Win rewards: first clear = 100% of `st.gold`/`st.exp` + 150 clover; repeat = 15% gold/EXP + 15 clover. Existing later-stage clears remain accessible. 7-day/level-500 economy and combat fidelity are not proven.

### 3.5 No Google login, no per-profile saves, no demo/career separation at R13 commit

- R13 has one `localStorage` namespace per origin (`kvtm_save_v13`), one `initCareer()` start, and no account UI. `state.js` literals (level 469, 10,088,597 gold, etc.) are leftover demo values overwritten by `initCareer()` at boot; there is no selectable, isolated full-feature demo profile.
- Required next step (R14): static-host-friendly profile gate (Google Identity Services, local Offline career, local Demo fixture), per-profile save namespaces, logout/reset semantics, and honest static-security messaging. Detailed in §5.1–§5.3 and `docs/RULES_AND_ROADMAP.md`.
- No backend: Google login can only label local browser storage by the Google account's `sub`; it cannot sync saves across devices or prevent tampering.

### 3.6 Other open gaps

- **Equipment identity**: gear is slot star ranks (`w.gear` 0–5) with enhance/fuse; no individual item instances, stats, unequip/replacement inventory.
- **Content**: 13 main crops (`FARM_CARE`), 27-pot upgrade chain, 8 static friends, existing maps and small events; no seasonal calendar, deep NPC schedules, full original VNG seed/pot catalog, or recovered main quest 148–150.
- **Offline world**: closed-tab time only advances timestamp-based crop/cooldown timers; no automatic harvesting, machine collection, guardian catching, or expedition while closed.
- **Persistence/security**: browser storage is origin/profile specific and tamperable; export JSON backup is manual; no anti-cheat, no server clock, no cross-tab lock (conflict detection only). Native disk-profile reload remains unverified in this environment.
- **Documentation/testing**: browser Playwright scripts hardcode Linux paths and simulated storage; no exhaustive UI regression; no real-time long-run economy proof.

## 4. Phased roadmap R14–R20

Each phase must end with: new `docs/R<N>_VALIDATION.md`, updated `README.md`, updated roadmap/status here, tests passing (or blocked items explicitly recorded), and no regression in save migration or asset verification.

### R14 — Profile gate, per-profile saves, Demo isolation, Arena repair

**Status (2026-12-22): implemented and validated in the working tree.** Profile/Demo/arena source and browser tests pass; native HTTP reload and Chromium close/reopen persistence also pass. Real Google sign-in remains unverified until a Client ID and authorized origin are supplied. Details: `docs/R14_VALIDATION.md`.

**Goal:** one static-origin entry screen with three clearly separated profiles (Offline career, Demo fixture, optional Google-labelled local profile), isolated saves, honest security copy, and a working arena challenge loop.

Scope:

1. **Profile gate UI** (`index.html`, `src/styles/auth.css`, `src/core/auth.js`): auth screen with Google Identity Services button (disabled with explanatory note when `googleClientId` is empty), Offline career button, Demo button; remember active profile under `kvtm_active_profile_v1` when `rememberProfile` is true; `logoutProfile()` returns to the gate without deleting that profile's save; `resetDemoProfile()` clears only the Demo namespace and returns to the gate.
2. **Config** (`src/core/auth-config.js`): `window.KVTM_AUTH_CONFIG = Object.freeze({ googleClientId: "", rememberProfile: true, demoEnabled: true, offlineEnabled: true })`. Public values only; no client secret. Document exact Authorized JavaScript origins in `RULES_AND_ROADMAP.md`.
3. **Google credential handling**: load `https://accounts.google.com/gsi/client`; initialize with configured Client ID; decode JWT payload client-side; check `aud === clientId`, issuer in `accounts.google.com` / `https://accounts.google.com`, numeric `exp` not passed, non-empty `sub`; normalize profile fields (`name`, `email`, `avatar` restricted to `https://`, lengths clamped); treat failures with a visible note and keep Offline/Demo usable. Do not claim server verification.
4. **Per-profile save keys** (`persistence.js`): keep `kvtm_save_v13` for provider `local`; use `kvtm_save_v13__<safe-id>` + `_backup` for others (`demo`, `google_<sanitized-sub>`), sanitized to `[A-Za-z0-9_-]` max 120; `setSaveProfile(profile)` resets save state before boot; only `local` may run legacy v12→v8 migration; `deleteCurrentProfileSave()` for Demo reset; export filename includes profile id. Existing v13 data in older saves remains untouched.
5. **Demo vs career** (`src/core/demo.js`, `bootstrap.js`): `initDemoProfile()` starts from `initCareer()` then installs a deterministic fully unlocked fixture (level 500, huge currencies/inventory, all 20 floors, Rainbow 5, all expedition stages cleared, pots/crops placed across floors). Demo is test content, never migrated from legacy keys, never seeds the normal career, and never borrows career balances. Normal career stays level 1 / 6,000 gold.
6. **Boot flow**: `auth.js` `initAuth()` runs on `window.onload`; selects/restores profile, calls `setSaveProfile`, hides auth screen, shows loading screen, calls `bootGame()`; test hook `window.__KVTM_TEST_PROFILE__` may bypass UI for browser tests only.
7. **Arena repair** (`index.html`, `src/input/controls.js`, `src/gameplay/arena.js`): add a real `#btn-start-battle` control in arena view/HUD; bind click to `startArenaBattle()`; keep it disabled/hidden when battle/boss/visiting friend or not in arena; guard null DOM access; keep 3/day limit and reward amount (remake values); show attempts left and result/retry state; ensure `q_arena` can complete; add tests (§5.4).
8. **Script order / manifest**: add new scripts and `auth.css` to `index.html` and `docs/asset-manifest.json` (`script_order`, `stylesheet_order`), and to VM test loaders where needed. `verify.py` must pass; asset files still 438/483 unless additive art is added.

Acceptance:

- Offline profile continues existing `kvtm_save_v13` career; Demo uses separate namespace and reset only clears Demo; Google is disabled gracefully with empty Client ID and works with a valid configured origin (manual verification on a real origin; record if unverified).
- Arena can be entered, fought, won/lost, saved/reloaded; 3/day enforced; rewards/quest credit once; no page errors.
- Node suites updated with profile/save-isolation/demo/arena assertions and pass; existing assertions not weakened.

### R15 — Rendering budget: adaptive DPR and real quality tiers

**Status (2026-12-22): implemented and validated in the working tree.** Auto/high/low, DPR 1/1.5/2 Chromium checks, loader stats, pointer mapping, quality UI and all source/browser regressions pass. Visual inspection and physical-GPU benchmarking remain unverified. Details: `docs/R15_VALIDATION.md`.

**Goal:** sharp output on high-DPR displays without wasting GPU on low-end devices; make the existing `quality` setting functional.

Scope:

1. Centralize render scale in one place (suggested helper in `runtime.js` or a new `src/render/render-scale.js` loaded before `game-loop.js`): compute `renderScale` from `window.devicePixelRatio`, stage scale and quality tier (e.g. clamp total backing scale to `[1, 2]`; high tier up to `min(2, dpr)`, low tier fixed 1 or similar). Keep logical coordinate system 972×594 and all existing draw calls unchanged.
2. On resolution/mode change set `canvas.width = round(972 * renderScale)`, `canvas.height = round(594 * renderScale)`; in `game-loop.js` replace hardcoded `setTransform(2, 0, 0, 2, …)` with the active scale (`ctx.setTransform(scale, 0, 0, scale, shX * scale, shY * scale)`), keep `clearRect` in logical coordinates. Do not change CSS size of `#stage-scaler`/`#game-shell`; `pointer.js` must remain accurate (add assertion using synthetic rect).
3. Wire `STATE.autoCtrl.quality` to actual cost controls: particle/snow/ambient density, `imageSmoothingQuality`, generated-art cache key/resolution budget, and optional FPS cap or skip policy where safe. Persist/read setting consistently in settings UI; avoid a visible layout change.
4. Adaptive performance: measure rolling frame time / rAF delta in `gameLoop` (ignoring tab-hidden gaps and the existing 0.05 s `dt` clamp); if sustained frame time exceeds a threshold (for example >28 ms over ~2 s), step down render scale/effects and optionally notify subtly; step back up only with hysteresis and only while not in battle/animation. Never downgrade inside a timed gameplay transaction or change game logic timings.
5. `r7-art-renderer.js` already keys generated button/modal art by DPR; keep caches bounded and invalidate on quality/DPR/scale change.
6. Tests: pure helper tests for scale selection/clamping and hysteresis thresholds; browser screenshot smoke at DPR 1, 1.5, 2 and low/high quality with identical logical layout and no page errors. Record actual measured frame times honestly (no fabricated numbers).

Acceptance:

- Canvas backing size follows device DPR/quality within clamp; no blurry upscaling at DPR > 2 beyond documented clamp; low quality produces measurably less work/backing pixels.
- All existing suites pass; layout/hit-testing unchanged; `verify.py` passes.
- Validation doc reports real device/emulation conditions and remaining untested hardware.

### R16 — Social simulation depth: friends, leaderboard, visitors, expedition

**Status (2026-12-22): the narrow R16a correctness slice is implemented and validated in the working tree.** Reviewer-run Node suites (including `PASS 45 R16 assertions` and `PASS 73 R14 assertions`), asset verification and all eight browser fixtures (including `tools/test-r16-browser.py`, run on the rebuilt `dist/KVTM.html`) pass. No R16a bug was confirmed by the scoped auditor. Real Google sign-in and weak-PC frame rate remain unverified. Details and non-blocking compatibility observations: `docs/R16_VALIDATION.md`.

**Goal:** replace misleading hardcoded social shells with coherent, labelled offline simulation and clean interfaces a future Online adapter can implement.

Completed in **R16a** (`docs/WORK_ORDER_R16.md`):

1. **Late profile guard**: after `AUTH.started`, `chooseProfile()` returns false without changing the active profile, remembered marker or `SAVE_KEY`.
2. **Leaderboard**: reads `FRIENDS.lvl`, sorts level descending then rank, includes the player, drops the invented friend-gold column, and labels the board as offline simulated neighbours. The dead duplicate `openFriendVisitModal()` is removed.
3. **Friend gardens**: existing v13 entries gain a `dayKey()` string; missing/old days regenerate from a local seeded generator using `rank + day`. Same-day water/steal/bug state survives save/restore, both bug IDs are reachable, and malformed friend structures are rejected by `validSave()`. No new save key was added.
4. **Visitor**: name/sprite come from `FRIENDS`; clicking remains cosmetic and reward-free.
5. **Cross-system correctness**: expedition wins no longer increment `stats.arenaWins` or advance `q_arena`; visiting photo share grants no reward while PNG download remains available; dialog text matches the existing one-per-day reward.

Remaining broader **R16** scope (not completed by R16a):

1. **Optional social model/adapter**: if still desired, normalize the existing offline `FRIENDS` seed behind a small provider interface without adding fake gold, real-presence claims or a backend requirement. R16a intentionally reads the static catalog directly and has no `gold`/`online` provider fields.
2. **Visitor scheduling**: identity is data-driven, but spawn timing/selection still uses the existing runtime random path. Seed scheduling per neighbour only if this remains a requirement; keep it cosmetic and reward-free.
3. **Expedition depth (part 1)**: extract a pure deterministic function taking team snapshot, stage, match and seeded RNG; expose a round-log summary; preserve pre-credited rewards and save-before-animation; validate RNG and add first-clear/repeat/unlock/ticket/reload tests. R16a only fixed the arena-stat leak and did not rewrite combat.
4. **R16-specific browser/visual and compatibility coverage**: `tools/test-r16-browser.py` covers the leaderboard and friend garden; still add the visitor and expedition screens, and decide how legacy partial/unknown friend data should migrate rather than merely fail validation.

Acceptance for full R16: no hardcoded social numbers leak into UI; friend/leaderboard/visit behaviour is clearly labelled simulation; expedition results are reproducible for a fixed seed and match; existing cloud/farming tests still pass. R16a satisfies the first two only for its implemented slice and does not satisfy the seeded-expedition or R16-screen criteria.

### R17a — Additive crops and pots (implemented content slice)

**Goal:** add a small, fully playable content batch without inventing VNG data or changing the immutable asset baseline.

Implemented and validated on 2026-12-22:

- `flw_marigold` (level 6) and `flw_radish` (level 11) are integrated through seed purchase, care, growth, harvest, farm book and friend gardens.
- `pot_square_gold` (level 135) and `pot_artemis_classic` (level 140) are appended after `pot_hermes`, preserving every existing chain index, with shop/upgrade/set-bonus/R5 integration.
- All names/numbers and pool choices are **remake-design**. The four reused sprites remain byte-identical; no generated or research-derived art shipped.
- The legacy greenhouse/Hang Hoa Nguyên Liệu system was **removed from `dev`** and preserved on `feature/hang-hoa-nguyen-lieu`. No research evidence established it as an original-web feature. Mushroom navigation now has four zones; the firefly house moved from zone 5 to zone 4. Old saves are accepted, backed up and rewritten without the greenhouse fields.
- Node, asset, build and Chromium coverage includes save/reload, save-backup/floor migration and a farm-book overflow regression. Exact values and observed outputs: `docs/R17_VALIDATION.md`.

Remaining R18 scope is the broader expansion (more content, events, NPCs/story and any newly authorised additive art), not a claim that the whole content roadmap is complete.

### R17b — Equipment identity, warrior combat, and expedition model

**Goal:** move from slot-star ranks to owned equipment instances with real stats, and make arena/expedition/forest boss consume the same combat model.

**Part A implemented and validated on 2026-12-22** (see `docs/R17B_VALIDATION.md`):

1. Seven slot keys (`helm`, `armor`, `weapon`, `gem1`–`gem4`) hold `{id,slot,name,sprite,stars}` items or `null`. HP/ATK derive from slot+stars; stored `hp`/`atk`/`rage` are ignored. `battle.nextGearId` supplies unique IDs without `Date.now()`.
2. `battle.gearSchema=2` migrates inside envelope v13 (no key/version bump). Old schema-less saves load; corrupt/duplicate schema-2 gear and bag >16 are rejected. `_backup` behavior and Demo isolation remain.
3. `warriorCombatStats()` feeds `combatDamage()`, pure `resolveBattle()`, expedition and the real-time forest boss. Arena resolves once, saves attempt+reward together, then plays saved turns at 0.72 s; reload cannot re-roll or repay.
4. Expedition boss HP formula and rewards are unchanged; only the boss attack constant was tuned (`0.0225*stage.hp + 80*match`) so all 24 fixture scenarios stay within 2.4 percentage points of the old 500-seed rates (career sensitivity also matches).
5. Gear UI shows Xanh/Bạc/Tím/Vàng tiers, derived stats, warrior/team power, weaker swaps, unequip and a four-slot gem picker. Node/browser coverage includes migration, refusal atomicity, seeded resolver determinism, arena reload, XSS-inert imported item names and exact overkill playback. Independent audit findings were confirmed and fixed before commit.

**Part B implemented and validated (separate commit):** integrated only the four sprites approved by the supervising art review: `pot_kirin`, `pot_diamond`, `pot_cloud_sea`, `pot_aries`. They are shop pots (not upgrade-chain steps) with level/save integration. `crop_bean_red_13` was rejected as cherry-like, so no bean plants ship. `pot_golden_snail`, `pot_aquatic`, `crop_bean_green`, `crop_bean_red` and `crop_bean_gold` are all recorded as missing in `docs/R17B_VALIDATION.md`. All four files are additive, registered and provenance-recorded; no existing asset changed.

### R18 — Content expansion: crops, pots, events, NPCs, story

**Goal:** additive, provenance-backed content that broadens play without claiming recovered VNG tables.

Scope:

- Add new crop species/pots/fertilizers only with new additive art (or reuse existing assets unchanged) following `kvtm-assets` skill and `REFERENCE_PROVENANCE.md`. Each new number marked remake design unless backed by a documented verified source.
- Expand care profiles, seed/pot level gates, recipes, collection pages, shop tabs, tooltips; keep early-game curve from R11 intact unless a balance phase explicitly changes it.
- Seasonal/mini-event framework (config-driven schedule, explicit brand-new vs mobile-influenced origin, expiry handled via timestamps, no offline claims while closed unless explicitly designed and tested).
- NPC/story content: extend `STORY` chapters only with clearly labelled remake scripts; do not invent VNG quest 148–150 as recovered data.
- Content tests: catalog/manifest validation, unlock gates, inventory/warehouse semantics, collection counts, no free rewards.

Acceptance: all new assets registered/verified; content is reachable and tested; no regression in existing save migration; size/perf budget documented (ties into R15).

### R19 — Late-game economy, cloud/rainbow parity, balance scenarios

**Goal:** validate level 1→500+ progression and late-game sinks/sources with scenario tests rather than claims.

Scope:

- Extend deterministic scenario runner (like the R11 7-day scenario) to multi-stage simulations: early, mid, floor 10/20, Rainbow, expedition, forge, arena; report assumptions and outcomes.
- Audit cloud thresholds/quests/Rainbow and level 500+ economy; keep verified screenshot values frozen; mark any adjustment as remake design and record it in `docs/R9_CLOUD_RULES.md`/new validation doc (do not rewrite historical R9 doc; add a new delta document).
- Address runner-up gaps: offline-timer semantics (explicitly decide whether to add any closed-game simulation; if added, guard clock rollback, cap elapsed time, test migration), inflation/sink balance, UI clarity for long timers.
- Performance validation with large inventories/saves at the R15 quality tiers.

Acceptance: repeatable scenario outputs recorded; no soft-locks/unbounded overflow; save size bounds; tests cover level milestones and long elapsed times.

### R20 — Hardening, full regression, final acceptance, optional Online adapter design

**Goal:** stabilise and honestly close the offline remake scope; prepare (not secretly ship) a server-authoritative path.

Scope:

- Full browser regression where environment allows (fixed origin, reload, export/import, profile switching, arena, expedition, cloud, settings); document blocked checks with exact errors. Ensure Playwright scripts accept environment-configurable browser path/screenshot dir instead of hardcoded Linux paths (if scripts are changed, keep old documented invocation working).
- Security/robustness pass: import validation, untrusted strings (`textContent` for profile names, no `innerHTML` injection), storage quota failures, clock rollback/forward behaviour, multi-tab conflict, corrupted backups, OAuth failure states, no secrets.
- Finalize docs: README, validation, rules/roadmap, provenance, AGENTS commands; all asset hashes verified; release baseline intact.
- Optional design-only deliverable for an Online adapter: server-side Google ID-token verification, account-scoped saves, conflict resolution, anti-cheat limits; explicitly out of scope unless a backend is separately authorised and hosted. Offline build must remain fully playable without it.

Acceptance: every claimed pass has an exact command/output in `docs/R20_VALIDATION.md`; remaining limitations listed; no false completion claims.

## 5. Detailed work items for the immediate priorities

### 5.1 Google OAuth Client ID setup (R14)

Static-build setup does **not** require a backend, but requires an exact authorized origin and a Google Cloud OAuth client:

1. In Google Cloud Console create/select a project (e.g. `kvtm-remake`).
2. Configure **Google Auth Platform / OAuth consent screen**: External (or Internal for Workspace), app name, support email, developer contact; add scopes `openid`, `email`, `profile` (basic profile claims only); add test users while in Testing, or publish when ready. No sensitive/restricted scopes are needed.
3. **Credentials → Create credentials → OAuth client ID → Application type: Web application**. Name it (e.g. `KVTM static site`).
4. Under **Authorized JavaScript origins** add exact origins, no path, no trailing slash, no wildcard, matching scheme+host+port:
   - local: `http://127.0.0.1:8788` (use `http://localhost:8788` too only if you actually open that host; do not mix origins or profiles)
   - production static host: e.g. `https://<account>.github.io` (and the exact custom domain if used); GitHub project pages share the origin `https://<account>.github.io`, so that origin is what OAuth matches.
   Do **not** use `file://` or `null` origins for Google login; serve over HTTP(S).
5. Copy the **Client ID** (ends with `.apps.googleusercontent.com`) into `src/core/auth-config.js` as `googleClientId: "..."`. This value is public by design. Never paste the **Client Secret** anywhere in this repo/browser code; this flow does not use it.
6. Load Google Identity Services (`https://accounts.google.com/gsi/client`), call `google.accounts.id.initialize({ client_id, callback, auto_select: false, cancel_on_tap_outside: true })` and `renderButton(...)`; decode the returned ID token in the browser and validate `aud === clientId`, issuer `accounts.google.com`/`https://accounts.google.com`, `exp` in the future, and non-empty `sub`. Use `sub` only as the profile key suffix (`google_<sanitized-sub>`).
7. Test on the exact authorized origin and record results. Common failures: `origin_mismatch` / button disabled → origin missing/mismatched; empty Client ID → button stays disabled with helper note; third-party script blocked/offline → Google unavailable while Offline/Demo still work; token expired/audience mismatch → sign-in rejected.
8. Communicate clearly in UI/docs: signing in only names a local browser save namespace on this origin; there is no cloud backup/sync and clearing site data loses it; another browser/device has a separate empty profile until data is imported/exported manually.

### 5.2 Per-profile save keys and migration (R14)

Target key scheme (matches in-progress `persistence.js`):

| Profile | `provider` | Active marker | Primary save key | Backup key | Legacy v12→v8 migration |
| --- | --- | --- | --- | --- | --- |
| Offline career | `local` | `kvtm_active_profile_v1` stores `{provider:"local", id:"local", ...}` | `kvtm_save_v13` | `kvtm_save_v13_backup` | Yes (only when no current/legacy? follow existing chain) |
| Demo fixture | `demo` | stored/selected at gate | `kvtm_save_v13__demo` | `kvtm_save_v13__demo_backup` | **No** |
| Google local profile | `google` | stored when `rememberProfile` true | `kvtm_save_v13__google_<sanitized-sub>` | same + `_backup` | **No** |

Rules:

- Sanitize profile ids with `[A-Za-z0-9_-]` and a length cap; never build keys from raw untrusted strings.
- `setSaveProfile(profile)` must reset `saveReady`, `lastSavedRaw`, `lastSavePayload`, `saveBlocked`, warnings, backup flag, etc., before boot. Switching profiles requires a reload/restart so `STATE` is reinitialized (`initCareer()` or `initDemoProfile()`), then `restoreProgress()`.
- `exportProgress()` filename includes the active profile id; `importProgress()` imports only into the currently active profile namespace (with confirm) and writes backup of current valid primary before overwriting.
- Logout keeps the profile's save keys intact; only `resetDemoProfile()` deletes the Demo primary+backup. Deleting the active-profile marker just returns to the gate.
- Feature flags: `demoEnabled:false` disables Demo selection; `offlineEnabled:false` disables Offline selection; invalid stored active profile is ignored and gate is shown.
- Tests (Node VM with fake `localStorage`): Offline reads/writes `kvtm_save_v13`; Demo reads/writes `kvtm_save_v13__demo` and cannot see legacy career data; Google namespace derived deterministically; logout/reload does not copy saves; reset only deletes Demo; sanitize handles odd characters; version/migration tests still pass.

### 5.3 Local Demo vs normal career (R14)

- **Normal career (Offline, and Google-labelled local profile):** fresh start via `initCareer()`: level 1, 0 EXP, 6,000 gold, 0 clover/Xu, 3 planted `flw_purple` in floor 1 + 3 spare `pot_clay`, starter stock (`flw_purple` 8, `flw_pink` 4, `fert_1` 1, watering can, bug net, banana, monkey), all floors/maps reset to career rules, daily round 1. Existing same-origin `kvtm_save_v13` career is restored for Offline; Google-labelled profiles start empty (no silent copy from Offline).
- **Demo profile (`initDemoProfile()`):** deterministic full-feature fixture layered on `initCareer()`: level 500, 999,999,999 gold, 999,999 clover, 9,999 Xu, arena score 5000, net energy 999, 3600 s kingdom boost, floor 20 unlocked, 999 fireflies, ores/skills filled, 99 of each catalog inventory, cloud progress highest 20 / rainbow 5, all 20 floors populated with varied pots/crops, expedition stages cleared 5 with 99 tickets, etc. It is a test/fixture, **not** a recovered VNG account or economy model, has no legacy migration, and is isolated under the Demo key. It is reset only via the Demo reset action (deletes Demo save and returns to gate).
- UI must label profile kind (DEMO / OFFLINE / GOOGLE) and explain isolation on the gate's footnote/help text. Never let Demo completion/rewards affect normal career or leaderboard claims as if real.

### 5.4 Arena repair (R14)

Files: `index.html`, `src/input/controls.js`, `src/gameplay/arena.js`, possibly `src/ui/upgrade-and-activities.js`/`src/styles/refinements.css` for placement.

Steps:

1. Add a `#btn-start-battle` button to the arena HUD/overlay (classic button style, visible when `STATE.map === 'arena'`; if placed inside existing `map-extra-hud` or arena plaque, verify pointer-events/`hud-interactive` class so it is clickable above canvas). Text e.g. "Khiêu Chiến Ngay"/"Đang giao chiến...". Do not introduce new raster assets.
2. Bind click in `controls.js`: if map isn't arena, ignore; otherwise call `startArenaBattle()`. Refresh label/disabled state on map change, daily reset, battle end, and when visiting friend/boss active. Consider updating `openArenaFormationModal()` to expose the same action.
3. Harden `startArenaBattle()`/`updateBattle()`: null-check `btn` (tests/VM may not have DOM), keep 3/day guard (`STATE.daily.arenaAttempts >= 3`), refuse when battle/boss/visiting friend or level < 8; on win keep reward math; restore button state on victory/defeat; do not double-credit if update ticks repeatedly (existing `b.active=false` guard). Decide and document whether button is shown disabled or hidden when blocked; tooltip should state why.
4. Save/restore: `STATE.battle` is already in `SAVE_FIELDS`; verify active battle save/restore doesn't strand the button disabled after reload (bootstrap already handles `STATE.battle.active` by disabling button; after restore the battle continues via `updateBattle`; ensure button enabling at battle end works with the new DOM).
5. Tests:
   - VM: `startArenaBattle` refuses below level 8, during boss/friend visit, after 3 attempts; consumes attempt on start; deterministic win path credits exactly `+12` score, `+6000` gold, `+10` clover, `+1` `item_vial_orange`, `+650` EXP, `stats.arenaWins+1`, and `q_arena` progress; loss path credits nothing; save/restore active battle; button state transitions when fake button object provided.
   - Browser (inline build, simulated storage): map→arena shows clickable challenge button, clicking starts battle, completes or errors none, rewards visible; screenshot.
6. Evidence note: arena reward numbers/daily limit are **remake design** (no verified VNG table); do not cite them as original values.

### 5.5 Adaptive DPR / performance (R15)

Implemented design (as coded in `src/core/runtime.js`; all thresholds are remake-design):

```js
const needed = Math.max(1, Math.min(2, dpr * stageScale));
let scale = quality === 'low' ? 1 : quality === 'high' ? needed : needed * autoFactor;
scale = Math.max(0.75, Math.min(2, scale));
scale = Math.round(scale * 1000) / 1000;
```

- `#game-canvas` keeps its CSS dimensions/layout; `fitStage()` records the uniform CSS stage scale and calls `applyRenderScale()`. `gameLoop` uses `ctx.setTransform(renderScale, 0, 0, renderScale, shX * renderScale, shY * renderScale)` and keeps `clearRect(-20,-20,VW+40,VH+40)` logical. Pointer mapping stays in `pointer.js` via `#game-shell` bounds.
- Quality defaults to `auto` for new profiles; saved `high`/`low` values remain valid. Low fixes backing at 1× and cosmetic density at 0.5; high uses `needed` and full density. Auto multiplies `needed` by `autoFactor` (0.75–1) and derives density from that factor.
- A one-second rAF window drives auto quality. Average `>24 ms` is slow and `<18 ms` is fast; two slow windows drop 0.25, three fast windows restore 0.25, with a 4,000 ms cooldown. Hidden gaps are excluded, visible long frames count, and gameplay `dt` remains clamped independently.
- Changing quality in settings applies immediately and persists through `autoCtrl`. Backing resize clears the bounded caller-keyed gradient cache; smoothing follows effective quality and scale.
- Registry loading is critical-first and URL-deduplicated. The separate `r7-art-renderer.js` generated-art loader still uses its own `Promise.all`; it was inspected and explicitly deferred, not silently rewritten.
- Pure tests cover scale/quality/hysteresis/loader/loop behavior. Playwright Chromium was run at DPR 1, 1.5 and 2 with high/low/auto dimensions, pointer checks, quality UI, loader stats and no page errors. Screenshots were generated but not visually inspected; rAF cadence is reported only as a headless sample. Exact results: `docs/R15_VALIDATION.md`.

### 5.6 Friend / leaderboard / visitor simulation (R16)

R16a implementation notes (authoritative for the working tree; they intentionally narrow the older proposal below):

- `openLeaderboardModal()` reads `FRIENDS.lvl` directly, drops friend gold rather than deriving/inventing it, sorts level descending then static rank, and labels the board "ngoại tuyến" / simulated neighbours. The player row is highlighted. An optional normalized provider remains future work.
- `friendGardenRng(rank, day)` uses a local deterministic PRNG; each existing v13 `friendGardens[rank]` entry carries `day` from `dayKey()`. Missing/old entries regenerate while same-day modifications persist. `validSave()` accepts an omitted legacy `day` and rejects malformed current friend data. Keep the slot shape and existing 10-claim friend-action cap.
- `onlineVisitor` takes its name/sprite from `FRIENDS` and remains cosmetic/reward-free. Scheduling is not yet deterministic.
- `tools/test-r16.cjs` covers leaderboard data/order/label, dead modal removal, daily/old garden behavior, both bug IDs, same-day save/restore, visitor identity/reward boundary and malformed imports.

If the optional provider is implemented later, keep `FRIENDS` as its seed, do not add a gold column without a real data source, and preserve the R16a save shape. Add deterministic visitor scheduling only with explicit seeded-time tests; do not imply live presence.

### 5.7 Expedition simulation depth (R16/R17)

- Keep current contract: each match result resolved once, saved before animation; free 3/day then tickets; 5 matches/stage; first clear full vs 15% repeat; `cleared` progression; later-stage access preserved.
- Extract a pure `simulateExpeditionBattle(teamSnapshot, stage, match, rng)` returning `{won, turns, bossMax, maxHp, gold, exp, clover, first}`; seeded RNG must be validated/clamped; no direct `Math.random` inside the pure function. Add per-ally HP/state if moving to R17 team model, but keep summed-power fallback documented.
- UI consumes the turn log for animation without recomputing outcome; fast-complete uses the same stored result. Add property tests for deterministic seed, max turn guard, zero/overflow guards, and reward calculations (first vs repeat).
- Document explicitly that current 10 stages/ids/HP/gold/EXP are remake design (not verified VNG boss tables) until provenance says otherwise.

## 6. Test matrix to extend per phase

| Suite | R13 baseline | Reviewer-observed after R14/R15/R16a (2026-12-22) | Future additions |
| --- | --- | --- | --- |
| `tools/test-cloud.cjs` | 73 assertions | `PASS 73 cloud assertions` | cloud rule changes only (keep frozen verified values) |
| `tools/test-offline.cjs` | 33 assertions | `PASS 33 offline assertions` | save/profile/migration/conflict/import changes |
| `tools/test-career-r11.cjs` | 27 assertions + 7-day scenario | `PASS 27 R11 assertions`; level 2, 36,358 gold, 1,308 EXP, 84 harvested | career/story/quest/care changes; re-run scenario and record deltas |
| `tools/test-r12.cjs` | 31 assertions | `PASS 31 R12 assertions` | purchase/planting/coin/overview regressions |
| `tools/test-r13.cjs` | 31 assertions | `PASS 31 R13 assertions` | farming/pot/forge/guardian/collection regressions |
| `tools/test-r14.cjs` | — | `PASS 73 R14 assertions` | profile/save/Demo/arena/late-login changes |
| `tools/test-r15.cjs` | — | `PASS 72 R15 assertions` | render-scale/quality/adaptive/loader changes |
| `tools/test-r16.cjs` | — | `PASS 45 R16 assertions` | R16a social/save correctness; future provider/expedition extraction |
| browser Python fixtures | inline Chromium on Linux paths; native unverified | all eight fixture runs exit 0, including native HTTP reload/close-reopen, R14/R15 smoke and offline inline | visitor and expedition screens, auth on a real Google origin, wider UI/security/hardware coverage |

Do not renumber or delete existing assertions to make a phase pass; adapt them (like prior version-key substitutions) and explain why in the validation doc.

## 7. Handoff checklist for the next agent

- [ ] `git status --short` and `git diff` reviewed; do not undo parallel/user work.
- [ ] Read `AGENTS.md`, newest validation doc, and the relevant section of this plan.
- [ ] Confirm asset hashes/`verify.py` baseline state before touching assets; remember Windows CRLF caveat.
- [ ] Implement only the phase slice; update `index.html` + manifest `script_order` if adding files; add tests.
- [ ] Run all Node suites + `python tools/verify.py` (+ browser tests where environment allows); record exact outputs.
- [ ] Write `docs/R<N>_VALIDATION.md`, prepend `README.md` section, update roadmap/status and provenance if references/assets changed.
- [ ] Report honestly what was not verified.
