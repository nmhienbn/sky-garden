# KVTM R15 — Adaptive DPR, quality tiers and loading

## Scope

R15 makes rendering resolution and the existing quality setting functional while preserving the 972×594 logical coordinate system, CSS stage size, Vietnamese UI, pointer mapping and gameplay timing. It also makes registry image loading critical-first/deduplicated, adds decoded-image guards, and makes the rAF loop lifecycle visibility-aware.

Out of scope: a new renderer, framework, GPU dependency, game-balance changes, visual redesign, the separate R7 generated-UI-art loader, and R16+ gameplay systems. No asset bytes changed.

**Evidence labels:** all scale limits, adaptive thresholds, particle densities, loader concurrency and hysteresis values below are **remake-design** engineering choices. They are not VNG data and are not presented as measured performance on physical consumer GPUs.

## Changes

### Render scale and quality

- `src/core/runtime.js` is the single source of truth for render scale. `computeRenderScale()` uses:
  - `needed = clamp(dpr * stageScale, 1, 2)`;
  - `low`: fixed `1`;
  - `high`: `needed`;
  - `auto`: `needed * autoFactor`;
  - final clamp `0.75..2`, rounded to three decimals.
- `applyRenderScale()` sets backing dimensions to `round(972 * scale)` by `round(594 * scale)`, keeps the existing CSS layout unchanged, updates smoothing and clears the bounded gradient cache when dimensions change. `fitStage()` records the CSS stage scale and reapplies the backing scale on resize.
- `src/render/game-loop.js` now draws with `ctx.setTransform(renderScale, 0, 0, renderScale, shX * renderScale, shY * renderScale)` and keeps `clearRect` in logical coordinates. `src/input/pointer.js` remains based on `#game-shell` bounds and 972×594.
- New/default profiles use `quality: "auto"` (`src/core/state.js`). Existing saved `high`/`low` values remain valid. The settings UI offers **Tự động / Cao / Thấp**, applies the choice immediately and resets to `auto`.
- High uses full cosmetic density; low uses 1× backing and half density. Auto maps its current factor to density. Only cosmetic snow/ambient/trail particle counts are reduced; gameplay entities and logic are not removed.

### Adaptive quality and loop lifecycle

- A one-second rAF sampling window feeds `updateAdaptiveQuality()` only while quality is `auto`.
- Average `>24 ms` counts as slow; `<18 ms` counts as fast; the middle band resets both counters. Two slow windows lower `autoFactor` by 0.25 (floor 0.75); three fast windows raise it by 0.25 (cap 1). Changes have a 4,000 ms cooldown and separate thresholds/counters for hysteresis.
- `usableFrameSample()` excludes hidden-tab gaps but includes visible long frames. This avoids losing evidence of a genuinely slow visible frame; gameplay `dt` remains independently clamped to 0.05 s, so rendering policy does not change game logic timing.
- `startGameLoop()`/`stopGameLoop()` make rAF start idempotent and cancelable. Visibility changes stop the loop and resume only after an explicit unlock. No frame starts merely because the tab became visible before boot.

### Loading, draw readiness and caches

- `src/core/bootstrap.js` groups 413 registry image keys by URL: 402 unique URLs and 11 duplicate aliases. Each URL creates one `Image`, shared by all its logical keys.
- Current-map/critical art loads first (concurrency 8); the game starts after that group settles, then remaining art streams with concurrency 12 during idle time (or a timeout fallback).
- `imageLoadStats` distinguishes `loadedKeys` (decoded successes), `completedKeys`, `failedKeys`, `failedUrls` and critical success/failure. Failed downloads no longer increment `assetsLoaded` or masquerade as loaded images. Loading progress uses settled critical keys so a failure cannot leave the bar stuck.
- `imageReady()` requires `complete && naturalWidth > 0`. Direct canvas draws and `drawSprite()` use it, preventing draws of empty/broken image objects.
- `cachedGradient()` is keyed by the caller’s complete geometry key, bounded to 256 entries and reused across draw-time CTM/screen-shake changes. Chromium testing during development showed CanvasGradient coordinates follow the transform active when drawn, so CTM/render-scale key components and the old shake bypass were removed. Resize clearing remains harmless.

### Test harness

- Added `tools/test-r15.cjs`, `tools/test-r15-browser.py`, and shared `tools/browser_test_env.py` support for DPR contexts.
- Converted the five legacy browser fixtures to the shared Windows/Linux harness and explicit Offline profile injection. `tools/test-cloud-browser.py` now advances `stats.cropHarvested` for the Rainbow fixture; its earlier failure was a stale test assumption about the current Rainbow counter, not a source regression.
- `dist/KVTM.html` was rebuilt only after source tests passed; it was not hand-edited.

## Verification

Run from `D:\sky-garden` on 2026-12-22. Browser runs used Playwright with `C:\Users\Hi\AppData\Local\ms-playwright\chromium-1140\chrome-win\chrome.exe`.

### Syntax and VM suites

PowerShell syntax check over `src/**/*.js`:

```text
checked 26, failed 0
```

All Node suites passed:

| Command | Observed ending |
| --- | --- |
| `node tools/test-cloud.cjs` | `PASS 73 cloud assertions` |
| `node tools/test-offline.cjs` | `PASS 33 offline assertions` |
| `node tools/test-career-r11.cjs` | `PASS 27 R11 assertions` |
| `node tools/test-r12.cjs` | `PASS 31 R12 assertions` (intentional quota-error log) |
| `node tools/test-r13.cjs` | `PASS 31 R13 assertions` |
| `node tools/test-r14.cjs` | `PASS 69 R14 assertions` |
| `node tools/test-r15.cjs` | `PASS 72 R15 assertions` |

R15 assertions cover scale normalization/clamping, low/high/auto dimensions, adaptive thresholds/cooldown/hysteresis, particle counts, decoded-image readiness, visible-long-frame sampling, gradient-cache identity/bounds, 402-URL/413-key grouping, current-map critical sets, loop lifecycle, and a simulated successful/failed image queue.

### Asset verification and build

`python -X utf8 tools/verify.py`:

```text
PASS: 438 files, 483 references, original SHA-256 verified (working-tree CRLF normalized to LF for comparison; bytes unchanged)
```

`python -m py_compile` over `browser_test_env.py` and the five legacy browser fixtures produced no errors. `python -X utf8 tools/build.py` then produced `D:\sky-garden\dist\KVTM.html`.

### R15 Chromium DPR/quality smoke

`python -X utf8 tools/test-r15-browser.py` observed:

```text
PASS DPR 1: high=1188x726 low=972x594 auto=891x545 pointer=486,297
PASS DPR 1.5: high=1782x1089 low=972x594 auto=1337x817 pointer=486,297
PASS DPR 2: high=1944x1188 low=972x594 auto=1458x891 pointer=486,297
PASS quality settings Tự động/Cao/Thấp and default reset
HEADLESS RAF CADENCE {'frames': 89, 'averageMs': 17.415, 'p95Ms': 16.8}
PASS no page errors
```

For every DPR context the test also observed loader stats equivalent to `{keys:413, unique:402, dup:11, loaded:413, failed:0, finished:true}` and confirmed every registry image passed `imageReady()`. High dimensions follow the stage-aware formula; `auto` values above are after deliberately setting `adaptiveQuality.factor=.75`. Low is always 972×594. The centre pointer check remained logical `(486,297)`.

The cadence line is a headless Chromium rAF sample (89 intervals), **not** a GPU benchmark, a frame-time percentile for gameplay scenes, or evidence about physical low-end devices.

### Other browser regressions

All commands below were run against the fresh `dist/KVTM.html` and ended with the shown PASS lines:

- `python -X utf8 tools/test-offline-inline.py`: 413/413 images; save controls; quest round; gear forge; story; locked pot purchase; constellation resource deduction; no page errors.
- `python -X utf8 tools/test-cloud-browser.py`: 413 images; purchases/floor 2; warehouse gem; floor 20; Rainbow; wish; simulated-storage restore; no JS errors.
- `python -X utf8 tools/test-r12-browser.py`: 413/413 assets; journal/profile save UI; purchase/lock UI; persisted audio preference; no page errors.
- `python -X utf8 tools/test-r13-browser.py`: 413 assets; collection/pagination; crop care; fertilizer; forge purchase; guardian/save; no page errors.
- `python -X utf8 tools/test-r14-browser.py`: profile gate, Demo isolation, arena entry/reward/persistence, no page errors (details in `docs/R14_VALIDATION.md`).
- `python -X utf8 tools/test-offline-browser.py`: native HTTP, 413 images; real reload persistence; export UI; corrupt-primary fallback; browser close/reopen with a temporary on-disk Chromium profile.

The cloud fixture initially failed on its old Rainbow setup because it incremented only legacy `stats.harvested`. The fixture was corrected to increment `stats.cropHarvested`; the rerun passed all lines above. No game assertion was weakened.

## Unverified and limitations

- Browser screenshots were generated under the configured temporary screenshot directory but **not visually inspected**. No visual-diff, art-quality or “identical pixels” claim is made.
- DPR 1/1.5/2 were Playwright emulation contexts. No physical high-DPI monitor, mobile GPU, integrated GPU benchmark, thermal throttling test or long-session performance test was run.
- The rAF cadence sample does not establish a stable 60 FPS on user hardware. Adaptive thresholds are engineering choices and need broader device testing.
- The registry loader is covered, but `src/ui/r7-art-renderer.js` still has a separate generated-UI-art `Promise.all` over its own 34-image map. A failure rejects that enhancement’s initialization and logs `R7 asset init`; it is not part of the new registry loader. This was inspected, not changed, and remains a possible robustness improvement.
- Real Google login remains unverified as documented in R14; it is unrelated to renderer acceptance.

## Remaining work

R16 should focus on labelled social simulation and deterministic expedition extraction, then R17 on equipment/combat identity. R20 should collect broader hardware/performance evidence and decide whether to harden the separate R7 generated-art loader. R15 has no known failing source or browser test.