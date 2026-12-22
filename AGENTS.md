# AGENTS.md — KVTM (Khu Vườn Trên Mây remake)

Browser-only remake of Zing Me's **Khu Vườn Trên Mây (web version, not mobile)**. Plain HTML + CSS + Canvas 2D + classic `<script>` files, offline-first, saves in `localStorage`. Committed baseline on `dev`: R17a (R14 profiles/Demo/arena, R15 rendering, R16a social correctness and R17a additive content; see `git log` and `docs/R*_VALIDATION.md`). R17b equipment/combat remains open. Run `git status --short` first because the tree may contain newer uncommitted work.

This file is injected into every session and subagent. Do not re-read it with a tool.

## Hard rules

1. **No rewrite.** No framework, bundler, TypeScript, ES modules, backend or runtime npm dependency. Must run from a static server and build with Python stdlib only.
2. **Immutable files.** Never modify, rename, delete or re-encode existing files under `assets/` (the 438-file baseline plus later additive art) or `release/KVTM_R7_6_Original.html`; never change or remove existing lines in `docs/asset-sha256.txt`. New art is additive: load skill `kvtm-assets` first.
3. **`dist/KVTM.html` is a build artifact.** Never hand-edit it. Run `tools/build.py` only when build output is in scope or browser tests need it, and only after the Node suites pass. Most browser tests load this file, not the source.
4. **Save compatibility.** Never rename or drop a save key without migration and backup. New persistent state goes in `SAVE_FIELDS` and `validSave()`; transient UI/input/animation state stays out. Demo must never read, migrate or overwrite career saves.
5. **Evidence labels.** Label every rule or number `verified-web`, `remake-design`, `mobile-only` or `unknown`. Never invent VNG numbers. Never say what an image shows unless it was actually opened and inspected.
6. **Security honesty.** Client-only game: no claims of anti-cheat, server authority, cloud saves or verified Google login. No secrets in the repo (the OAuth Client ID is public; a client secret is not). Treat imported saves and profile text as untrusted.
7. **Preserve contracts.** Vietnamese UI strings, element IDs, asset keys, save field names, domain IDs (`flw_purple`, `pot_clay`), and 972×594 logical coordinates.
8. **Scope.** Touch only what the task needs. Other agents may be editing this tree: never revert or claim changes you did not make. Never weaken a test to make it pass, and never edit old validation docs to hide limitations.
9. **Report honestly.** Say "passed" only for a command you ran and whose pass output you saw. Label everything else unverified.

If code and docs disagree, trust the code and note the discrepancy.

## Shell on this machine

- The shell tool has been both Windows PowerShell 5.1 and Git Bash, and can switch after a server restart. **Your first shell call should be `echo "$($PSVersionTable.PSVersion)"`**: a version number means PowerShell; anything else means Bash.
- PowerShell 5.1: no `&&` or `||` (use `;`), no `head`/`tail`/`sed`/`grep`/heredocs, use `curl.exe` instead of `curl`, `$env:TEMP` instead of `$TEMP`.
- Prefer the read, grep and glob tools over shell for looking at files; they work the same in both shells.
- Use `python -X utf8` whenever Vietnamese text is read or printed.
- Anything longer than a simple one-liner: write a script file in `C:\Users\Hi\AppData\Local\Temp\opencode\` and run it. Nested quotes in `python -c` / `node -e` fail repeatedly here.
- `src/assets/registry.js` declares a `const`, so in Node use `vm.runInContext(source + ';ASSET_DATA', context)`.
- If a command fails twice, change the approach instead of re-quoting it.

## Context budget

Past audits filled about 160k tokens and lost detail to compaction.

- Find with grep, then read only the needed line range. Do not read whole large files or docs "for background".
- The planning docs are large. Grep their headings (`^#`) and read one section:

| Need | Where |
| --- | --- |
| Current gaps, phase design, work items | `docs/IMPLEMENTATION_PLAN.md` §3, §4, §5 |
| Game rules as coded, by system | `docs/RULES_AND_ROADMAP.md` §3 |
| What is verified about the original web game | `docs/RULES_AND_ROADMAP.md` §1–2 |
| OAuth setup, static-host limits | `docs/RULES_AND_ROADMAP.md` §4–5 |
| Reference files, hashes, source URLs | `docs/REFERENCE_PROVENANCE.md` §2–3, Appendix A |
| What a past phase verified | newest `docs/R*_VALIDATION.md` |

- Never dump `docs/asset-manifest.json`, `src/assets/registry.js` or `dist/KVTM.html`; query them with a script.

## Delegating

| Agent | Model | Use for |
| --- | --- | --- |
| `kvtm-auditor` | `local/deepseek-v4.1-flash` | Read-only review of code or docs. It has no shell. |
| `kvtm-visual-researcher` | `local/deepseek-v4.1-flash` | Describing images. GLM and ergo models cannot see images. |
| `explore` | inherits yours | Finding code. |
| `kvtm-implementer` | inherits yours | One designed change in files it alone owns. |

- Delegate only self-contained reading that would cost you more than about 10 file reads. Do small lookups yourself.
- One question per subagent, at most about 5 files. Split wider audits by subsystem and run them in parallel.
- A brief states: the question, exact paths, what is already known, and the answer wanted ("at most 10 findings, `file:line` each"). Not "audit everything" or "very thorough".
- The auditor cannot run git. For a diff review, first run `git diff --output="C:\Users\Hi\AppData\Local\Temp\opencode\review.diff" -- <paths>`, then pass that path and list untracked files separately.
- Run implementers in parallel (up to 4) when their file sets do not overlap. Only one agent edits a given file at a time; the parent integrates, writes shared tests and runs the full suites. Check a subagent's key claims in the code before acting on them.
- `Unknown model` or `Model unavailable`: do not retry the same model. Run `opencode models`, pick a live one, and tell the user.

## Architecture

| Path | Purpose |
| --- | --- |
| `index.html` | DOM overlay, canvas, and the authoritative script/stylesheet order |
| `src/core/` | `runtime.js` (viewport, render scale), `state.js` (`STATE`), `progression.js`, `cloud-progression.js`, `persistence.js`, `auth*.js`/`demo.js` (profiles), `bootstrap.js` (boot) |
| `src/data/catalogs.js` | Pots, seeds, decor, pets, items, static `FRIENDS` |
| `src/gameplay/` | `farming.js`, `garden-init.js`, `garden-actions.js`, `gear.js`, `combat.js`, `arena.js`, `mushroom-machines.js` |
| `src/render/` | `game-loop.js` (rAF loop, map drawing), `sprites.js`, `canvas-context.js` |
| `src/input/` | `pointer.js` (client → logical coordinates), `controls.js` (DOM bindings) |
| `src/ui/` | `hud-dock.js`, `shop-and-dialogs.js`, `upgrade-and-activities.js`, `r7-art-renderer.js` |
| `tools/` | `verify.py`, `build.py`, Node VM suites, Playwright scripts |

- **Globals and load order.** Scripts share globals. When adding or moving a script or stylesheet, update `index.html`, `script_order`/`stylesheet_order` in `docs/asset-manifest.json`, and the loader lists in `tools/test-*.cjs`.
- **State.** `STATE` is the single mutable state. Its literals are leftovers, overwritten at boot by `initCareer()` or `initDemoProfile()`, then `restoreProgress()`.
- **Mutation flow.** Handler → domain helper (validates and mutates `STATE`) → refresh UI (`updateHUD()`, `renderDock()`) → `scheduleProgress()`. Keep resource math out of UI code.
- **Canvas.** Changing the backing resolution must not change CSS size or pointer math.
- **Saves.** Offline career uses `kvtm_save_v13`; other profiles use `kvtm_save_v13__<safe-profile-id>`; each has a `_backup`. Legacy v8–v12 keys migrate into the Offline career and are left untouched. If primary and backup are both corrupt, writes are blocked.
- **Closed-tab time** advances timestamp-based timers only; there is no offline harvesting or income.

## Verify

Load skill `kvtm-verification` before running tests or claiming results. Minimum after a source change:

1. `node --check <file>` for each changed JS file
2. `node tools/test-<suite>.cjs` for `cloud`, `offline`, `career-r11`, `r12`, `r13`, `r14` and any newer suite
3. `python tools/verify.py`

Play locally with `.\RUN_GAME.bat` (`http://127.0.0.1:8788/`).

## Finishing a phase

Finishing a phase, not every edit, requires: a new `docs/R<N>_VALIDATION.md` (template in `kvtm-verification`), a new section at the top of `README.md`, updated status in `docs/IMPLEMENTATION_PLAN.md`, updated rules/provenance docs if rules or evidence changed, and this file if commands, save keys or architecture changed.
