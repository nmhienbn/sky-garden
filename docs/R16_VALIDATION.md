# KVTM R16a — Login and offline-social correctness

## Scope

R16a is the accepted, deliberately narrow correctness slice of the broader R16 roadmap. It fixes the late-profile login race and the seven social/save defects in `docs/WORK_ORDER_R16.md`; it is not the full R16 social-provider or expedition-combat redesign.

In scope: refusing profile selection after play has started, truthful offline leaderboard data, expedition/arena stat separation, photo rewards while visiting, deterministic daily friend gardens, removal of the dead friend-visit modal, data-driven cosmetic visitor identity, and structural validation of friend data in imported saves.

Out of scope: expedition combat extraction or balance, equipment identity, a new social provider, real accounts/presence/chat, new neighbours, new save keys, arena balance changes, and visual redesign. No new **verified-web** rule is claimed. The seeded-generation algorithm, daily-key choice, leaderboard ordering, synthetic garden contents and existing photo reward amounts are **remake-design**. `FRIENDS` remains an explicitly offline simulated cast, not recovered VNG social data.

## Changes

### Profile selection after start

- `chooseProfile()` now returns `false` immediately when `AUTH.started` is true (`src/core/auth.js`). A Google popup that finishes after Offline or Demo has started can no longer replace the active profile, remembered-profile marker or `SAVE_KEY`.
- `tools/test-r14.cjs` adds the regression assertions for all three values. This raises the R14 suite from 69 to 73 assertions; no existing assertion was removed.

### Leaderboard and dead friend modal

- `openLeaderboardModal()` reads `FRIENDS.lvl`, displays the player row, sorts level descending then friend `rank`, and no longer invents friend gold or shows a gold tab (`src/ui/upgrade-and-activities.js`).
- The Vietnamese heading explicitly says the board is offline and its neighbours are simulated, not online players.
- The unused duplicate `openFriendVisitModal()` was removed after confirming that no source, HTML or tool caller remained. The live `enterFriendGarden()` path is unchanged apart from the daily-generation fix below.

### Expedition result accounting

- `resolveExpedition()` no longer increments `stats.arenaWins`. Expedition victories therefore no longer advance `q_arena`; actual arena victories still do (`src/core/progression.js`, `src/gameplay/arena.js`). No replacement statistic was added.
- Combat itself, stage numbers, rewards and the save-before-animation contract are unchanged. The summed-ATK/HP simulation remains a known limitation, not a newly verified combat model.

### Photo reward

- The share/reward handler refuses to grant the daily reward while `STATE.visitingFriend` is set, with a Vietnamese explanation. The separate PNG download button still works (`src/input/controls.js`).
- The dialog now correctly says the reward can be claimed **once per day**, matching the existing `photoClaims >= 1` guard. The unchanged home-garden reward is +100 gold and +1 clover.

### Daily friend gardens

- Each `STATE.friendGardens[rank]` entry now stores `day`, a local `dayKey()` string (`YYYY-MM-DD`). This uses the existing v13 `friendGardens` save field; no save key or version bump was added (`src/gameplay/garden-actions.js`).
- A missing entry or an entry whose `day` differs from the current key is regenerated. The small local PRNG is seeded by `rank + "|" + day`, so the same friend and calendar day produce the same two-floor, nine-slot garden.
- Pots, seeds, decor and bug placement come from existing catalogs. Both `bug_caterpillar` and `bug_beetle` are reachable. Slot field names and the existing `floors`/`monkeys` shape are retained.
- Regeneration replaces the old day's garden, while water, steal and bug state remain in the saved entry when leaving, saving/restoring and revisiting on the same day. An older v13 entry without `day` remains structurally valid and is regenerated on entry.

### Visitor identity and reward boundary

- Initial visitor state and spawn-time name/sprite now come from `FRIENDS` (`src/core/state.js`, `src/render/game-loop.js`). Hardcoded duplicate identity strings are no longer the source of truth.
- The visitor remains a cosmetic offline NPC. Clicking still only plays feedback and a greeting; it grants no currency, EXP or item (`src/input/pointer.js`).

### Imported save validation

- For version 12–13 payloads, `validSave()` now checks that `friendActions` values contain boolean `water`, `bug` and `steal` marks, and that friend gardens have two nine-slot floor arrays, catalog-valid pots/seeds, supported bug IDs, optional boolean water/steal marks, a `monkeys` record, and either a string `day` or no legacy `day` (`src/core/persistence.js`).
- Malformed friend data rejects the import instead of reaching restore. Representative current-writer output and a historical v13 garden without `day` are accepted by the R16 suite.

## Verification

All results in this section are **reviewer-observed runs on 2026-12-22 with the R16 code in place**, not tests rerun during this documentation-only closeout. The parent session had also reproduced the Node and `verify.py` results below before documentation began.

### Node suites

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

The R16 suite covers leaderboard fields/order/label and dead-code removal, expedition/arena stat separation, home/visiting photo behaviour, same-day garden determinism and persistence, next-day regeneration, old keyless v13 data, reachable bug types, visitor identity/reward boundary, and malformed friend-data imports. A separate parent syntax pass over `src/**/*.js` reported `checked 26, failed 0`.

### Asset verification

`python -X utf8 tools/verify.py` ended with:

```text
PASS: 438 files, 483 references, original SHA-256 verified (working-tree CRLF normalized to LF for comparison; bytes unchanged)
```

No asset was added, removed, renamed or re-encoded.

### Browser fixtures

**Correction:** the first reviewer run of these fixtures used a `dist/KVTM.html` built before R16. Only `test-offline-browser.py` loads the source; the other fixtures load `dist`. The reviewer then rebuilt `dist/KVTM.html` with R16 and reran everything: all seven fixtures below, plus the new `tools/test-r16-browser.py`, exited `0`. The current tree's seven fixtures are the six `tools/test-*-browser.py` scripts plus `tools/test-offline-inline.py`:

- `tools/test-cloud-browser.py`
- `tools/test-offline-browser.py`
- `tools/test-r12-browser.py`
- `tools/test-r13-browser.py`
- `tools/test-r14-browser.py`
- `tools/test-r15-browser.py`
- `tools/test-offline-inline.py`

In particular, the reviewer's native `tools/test-offline-browser.py` run passed native HTTP loading, a real browser reload and Chromium close/reopen with an on-disk profile. Its recorded checks include:

```text
PASS native HTTP, 413 images
PASS real browser reload, garden, resources, gear, quests, cloud, machines
PASS browser close/reopen with native disk profile
```

Thus the old `ERR_BLOCKED_BY_ADMINISTRATOR` native-localhost limitation no longer applies on this machine. `tools/test-r16-browser.py` opens the leaderboard and a friend garden in the Demo profile, and checks real friend levels, the offline label, same-day stability, the blocked photo reward while visiting, and the refused late profile choice.

## Auditor verdict

One scoped `kvtm-auditor` review examined only the friend-garden, leaderboard, photo-reward, visitor, expedition-win and `validSave` hunks in `C:\Users\Hi\AppData\Local\Temp\opencode\review.diff`. Its verdict: **no confirmed R16a bug in the scoped changes**; the changes match the work order.

The auditor's non-blocking observations, not confirmed R16a regressions and not changed during this closeout:

- stricter legacy `friendActions` validation can reject a partial old/imported object;
- stricter current-catalog bug validation can reject an older/imported bug ID;
- the photo guard is inside the share/reward handler while download remains a separate action;
- the player has no static friend rank, so an equal-level leaderboard tie sorts below ranked friends.

The two save-validation observations are compatibility risks to keep visible for future migration/hardening work; they are not proof that a currently supported save in the test fixtures fails. The tie order is deterministic **remake-design**, and the photo separation is intentional.

## Unverified and limitations

- **Real Google sign-in remains unverified.** It needs a configured OAuth Client ID and exact authorized origin. The late-popup fix is VM-tested only, without a real Google account.
- **Partly covered in a browser:** the visitor walk-in, next-day garden change and expedition result are covered by the Node suite only.
- **Frame rate on a weak physical PC remains unverified.** R15 headless Chromium cadence is not a physical-GPU benchmark.
- There is no universal proof that every historical/imported friend-data shape is accepted. Current valid-writer shapes and one old keyless v13 garden are covered; malformed shapes are deliberately rejected, and the auditor's legacy compatibility observations remain open for future migration design.
- `dist/KVTM.html` was rebuilt by the reviewer with R16 included.
- Nothing was committed. R16a remains uncommitted alongside R14/R15 atop `1a24325`.

## Remaining work

The broader R16 goals still open are a normalized offline social adapter/provider (if still desired), deterministic visitor scheduling, and pure seeded expedition combat with an exposed round log. R17 owns equipment instances and the shared combat model. R20 should collect real-origin OAuth, adversarial import/UI security and physical-hardware evidence. R16a itself has no confirmed auditor-found bug and no known failing reviewer-run suite.