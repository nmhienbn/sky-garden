# Work order R17b — gear items, one combat model, new pots and beans

Design is decided here; implement it, do not redesign it. If the code makes a decision impossible, stop and say why.
Facts: `docs/REFERENCE_OBSERVATIONS.md`, section "2013 player blog". Everything else here is `remake-design`.

## Start condition

Part A changes files that R14–R17a also changed. Start it only after the greenhouse question is answered and R14–R17a are
committed. Part B writes outside the repo until its last step, so it can start now.

## Part A — gear and combat

### Decisions

1. **Slots.** Keep the seven save keys `helm, armor, weapon, gem1, gem2, gem3, gem4`. Labels: Nón, Áo, Vũ khí, Trang Sức/Ngọc.
   A `gem*` item fits any of the four gem slots.
2. **Item.** `{id, slot, name, sprite, stars}`, stars 1–5. HP and ATK are **derived** by one function `gearStats(slotKey, stars)`
   with today's equipped values: 145 HP per star for helm, armor and every gem; 55 ATK per star for weapon; 26 ATK per
   star for gem1 and gem3. Ignore stored `hp`/`atk`/`rage`. The bag now shows numbers that equipping never gives; this fixes it.
3. **Tier label by stars:** 1–2 Xanh, 3 Bạc, 4 Tím, 5 Vàng. The tier names are verified; this mapping is not.
4. **Equipped gear.** `w.gear[slot]` becomes an item or `null`. Equipping returns the old item to the bag (today it is
   destroyed). Allow swapping to a weaker item. A swap must work with a full bag, because it frees the slot it needs.
   Add unequip; refuse it when the bag is full.
5. **IDs.** A persisted counter `battle.nextGearId`; never `Date.now()`. No ID may occur twice across bag and equipped gear.
6. **Costs unchanged:** enhance `enhanceCost(stars)`, fuse 60,000 gold, lucky exchange 50,000 gold with the same odds, bag 16.
   Refuse before changing anything if gold is short, the bag is full, a fight is running, or a friend's garden is open.
   Fuse only bag items. Gem items fuse with any gem item of the same stars.
7. **Migration.** Keep the storage key and envelope version 13. Add `battle.gearSchema = 2`; without it, turn star number `n`
   into an item with `n` stars (`0` → `null`), give bag items new IDs, and derive stats. `warriorCombatStats` must return the
   same numbers before and after. Validate schema 2 strictly: known slot, integer stars 1–5, unique IDs, bag ≤ 16.
   Old saves (v8–v13) must still load. Keep `_backup` behaviour. Demo stays separate.
8. **Power.** Show `Sức mạnh = floor(1.05 × (HP + 5 × ATK))` for a warrior and for the team.
9. **One damage function** `combatDamage(atk, rng)`: `max(1, round(atk × (0.9 + 0.2 × rng())))`, with `rng()` clamped to 0–1.
   Arena, expedition and forest boss all use it, and all read warrior stats only from `warriorCombatStats`.
10. **Resolver** `resolveBattle({allies, enemies, rng, maxRounds: 60})` in `src/gameplay/combat.js`. Pure: no `STATE`, DOM, time or
    `Math.random`. Each round, every living ally attacks a random living enemy, then every living enemy attacks a random living
    ally. Reaching the cap is a loss. It returns `{won, rounds, turns[]}`; each turn has attacker, target, damage and HP left.
11. **Expedition.** `simulateExpeditionBattle(teamSnapshot, stage, match, rng)` wraps the resolver with one boss. Keep boss HP, costs,
    rewards, first-clear and 15% repeat rules. Boss attack hits one warrior, so tune only its attack constant: win rate for team levels
    2, 10, 20 and 40 on stages 301, 305 and 310 (matches 1 and 5, 500 seeds) must stay within 10 points of today's code.
    Record the old rates **before** changing anything, and report both tables.
12. **Arena.** Resolve once at the start, then save the attempt and reward together, then play `turns[]` at the current 0.72 s pace.
    A reload during the animation must not repeat, lose or refund anything. Report the win rate before and after.
13. **Forest boss** stays real-time (it is saved mid-fight); it only switches to the shared stats and damage function.

Not in this order: evolution, map pieces, the sixth warrior, new bosses. They are recorded facts for a later phase.

### Parallel plan

First, the parent records the old win rates and adds `gear.js` and `combat.js` to `index.html`, the manifest `script_order` and test loaders.
Then run these implementers **at the same time**; nobody edits another row's files.

| Agent | Owns | Work |
| --- | --- | --- |
| A1 | new `src/gameplay/gear.js`, `src/core/persistence.js` | decisions 1–7 |
| A2 | new `src/gameplay/combat.js`, `src/gameplay/arena.js` | decisions 9–12 (the simulation functions) |
| A3 | `src/ui/upgrade-and-activities.js`, `src/styles/refinements.css` | gear window: tiers, swap, unequip, real stats, power |
| A4 | new `tools/test-r17b.cjs`, `tools/test-r17b-browser.py` | tests from this order, not from the code |

The parent alone edits `src/core/progression.js`, `src/core/state.js`, `src/core/demo.js`, `src/render/game-loop.js`,
`src/input/pointer.js`, `index.html` and the manifest. Shared interface: `gearStats`, `makeGear`, `equipGear`, `unequipGear`, `enhanceGear`,
`fuseGear`, `luckyGear`, `migrateGear`, `combatDamage`, `resolveBattle`, `simulateExpeditionBattle`.

## Part B — new pots and beans

The original names below are `verified-web`. Their look, price, bonus and most timings are not: label those `remake-design`.

- **Pots:** `pot_kirin` Chậu Kì Lân, `pot_diamond` Chậu Kim Cương, `pot_golden_snail` Chậu Ốc Vàng, `pot_cloud_sea` Chậu Biển Mây,
  `pot_aquatic` Chậu Thủy Sinh, `pot_aries` Chậu Bạch Dương. Phượng Hoàng, Hồng Ngọc, Sư Tử, Kim Ngưu and Song Tử already exist.
- **Plants:** `crop_bean_green` Đậu Xanh (6 h, verified), `crop_bean_red` Đậu Đỏ, `crop_bean_gold` Đậu Vàng.

1. Generate candidates with `tools/generate_ai_art.py` (see the `kvtm-assets` skill). Run **one** generation at a time: the GPU has 4 GB.
   Try `--init` with a nearby existing sprite, so the style matches. Other Hugging Face or GitHub models are allowed if
   they fit, use `safetensors`, and have their licence recorded. Never run remote code from a model repo (`trust_remote_code`).
2. Up to four `kvtm-visual-researcher` agents compare candidates with existing sprites at game size: style, outline, clean edges,
   one object, soil opening visible (pots), no pot attached (plants). Reject freely. Ship nothing that looks wrong.
3. Do not use the reference screenshots as `--init` and do not crop them into the game.
4. After Part A is committed, the parent integrates approved sprites using the full content workflow in `kvtm-assets`.
   They are shop pots with a role of their own, not new steps in `POT_UPGRADE_CHAIN`. A bean spin is not in this order.

## Done when

- Node suites, the build, then browser suites (at most four at once), then `python tools/verify.py` have been run and their output seen.
- Tests cover: stats equal before and after migration; each old save version; corrupt or duplicate gear rejected; swap with a
  full bag; no action changes gold on refusal; same seed gives the same battle; arena reload pays once.
- One `kvtm-auditor` per part reviews the diff. Confirm its findings in the code before fixing.
- `docs/R17B_VALIDATION.md` has observed output, both win-rate tables and limitations; README, plan and `AGENTS.md` are updated.
- Part A and Part B are separate commits on `dev`, pushed as the user asked. Stage files by name. No temp files or secrets.

## Art review addendum (2026-12-22, supervising session)

The supervising session viewed `C:\Users\Hi\kvtm-imagegen\out\selected_sheet.png` and made the final Part B decision:

- Approved for step 4: `pot_kirin_14`, `pot_diamond_9`, `pot_cloud_sea_12`, `pot_aries_7` (hashes in `SELECTION.md`).
- Rejected: `crop_bean_red_13`, because it reads as cherries. **No bean plants in this phase.**
- `pot_golden_snail` and `pot_aquatic` also have no approved art.
- `docs/R17B_VALIDATION.md` lists all five missing items: the three beans plus those two pots.
- Commit this work order and `tools/generate_ai_art.py` with R17b. Keep `tools/__pycache__/` out of git.
- If a GitHub push needs the user's sign-in, leave the push pending and continue locally. Never put a token in a file, URL or command.
