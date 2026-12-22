# Work order: login fix and R16a social fixes

Start only when R15 is finished: its suite, all older suites and `python tools/verify.py` pass, and its validation doc is written. Defects below were confirmed in code on 2026-12-22; line numbers may have moved, so grep the function names. The design decisions are made. Do not widen the scope.

## 0. Late Google login changes the active profile (`src/core/auth.js`)

`chooseProfile()` sets `AUTH.profile` and remembers it even when the game has already started, while `startGame()` returns early. A Google popup finished after starting Demo or Offline then shows Google but saves to the other profile. Fix: return `false` at the top of `chooseProfile()` when `AUTH.started`. Assert in `test-r14.cjs` that the profile, remembered marker and `SAVE_KEY` are all unchanged.

## R16a tasks, in order

1. **Leaderboard** (`openLeaderboardModal`, `src/ui/upgrade-and-activities.js`). It reads `f.level`/`f.gold`, but `FRIENDS` has `lvl` and no gold, so invented values show. Read `lvl`. Rank by level, then by `rank`. Drop the gold column for friends rather than inventing a number. Label the board as offline simulated neighbours, in Vietnamese.
2. **Expedition counted as arena** (`resolveExpedition`, `src/core/progression.js`). An expedition win increments `stats.arenaWins`, which completes the `q_arena` daily quest. Remove that increment. Add no new stat.
3. **Photo reward while visiting** (`btn-snap-share`, `src/input/controls.js`). Block the reward when `STATE.visitingFriend` is set; the PNG download still works. The text promises 3 rewards a day and the code gives 1: correct the text to 1.
4. **Friend gardens never change** (`enterFriendGarden`, `src/gameplay/garden-actions.js`). Store the current daily key on each `STATE.friendGardens[rank]` entry. On entry, regenerate when the key is missing or old. Choose pots, seeds, decor and bugs with a small seeded generator from `rank + dayKey`, so the same friend and day always match. `bug_beetle` is currently unreachable; make both bugs possible. Keep the existing slot shape so v13 saves load. Watering and stealing marks must survive a revisit and a save/restore on the same day.
5. **Dead duplicate** (`openFriendVisitModal`, `src/ui/upgrade-and-activities.js`). Nothing calls it except itself, and its rewards and odds differ from the live path. Confirm with grep across `src`, `index.html` and `tools`, then delete it.
6. **Visitor** (`src/render/game-loop.js`, `src/core/state.js`). Take the visitor's name and sprite from `FRIENDS` instead of hardcoded copies. Clicking the visitor must still give no reward.
7. **Imported saves** (`validSave`, `src/core/persistence.js`). Reject `friendActions` and `friendGardens` entries with wrong types (non-boolean marks, unknown bug IDs). First check which values the current code really writes; every existing valid v13 save must still pass.

## Parallel plan

Run these as `kvtm-implementer` subagents in the background, all at once. Give each its task text and its owned files. No file appears twice.

| Agent | Tasks | Owns |
| --- | --- | --- |
| A | 1, 5 | `src/ui/upgrade-and-activities.js` |
| B | 0, 7 | `src/core/auth.js`, `src/core/persistence.js` |
| C | 2, 4 | `src/core/progression.js`, `src/gameplay/garden-actions.js` |
| D | 3, 6 | `src/input/controls.js`, `src/render/game-loop.js`, `src/core/state.js` |

The parent edits none of those files while agents run. Meanwhile it writes `tools/test-r16.cjs` and the task 0 assertions in `tools/test-r14.cjs` from this document. B needs the exact slot and daily-key field names from task 4: use `day` (a `dayKey()` string) on each `friendGardens` entry, and keep all slot fields unchanged. When all four report, the parent reads the diff, resolves cross-file requests, then runs every suite. Then one `kvtm-auditor` reviews the saved diff.

**Not in this order:** expedition combat rewrite, a new provider file, new save keys, new neighbours, arena balance, visual redesign.

## Done when

- `tools/test-r16.cjs` covers tasks 1–7, including one old v13 save without a daily key and one rejected malformed import. Where possible, confirm each assertion fails without the fix.
- Every older suite passes with no assertion removed or loosened, and `python tools/verify.py` passes.
- `docs/R16_VALIDATION.md` is written, with all balance choices labelled `remake-design`.
- Nothing is committed and `dist/KVTM.html` is not rebuilt for R16. The reviewer does both after checking the diff.
