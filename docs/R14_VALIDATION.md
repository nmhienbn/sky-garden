# KVTM R14 — Profiles, Demo isolation and Arena repair

## Scope

R14 adds a static-host-friendly profile gate with three providers: the historical Offline career, an explicitly selected full-feature Demo, and an optional Google-labelled **local** profile. It also makes arena battles reachable and persists their attempts/results.

In scope: profile selection/remembering, per-profile primary/backup namespaces, Demo reset isolation, client-side Google ID-token claim checks, boot integration, arena DOM/control/HUD repair, warrior-click repair, test-harness support, and manifest/load-order updates.

Out of scope: server-side Google token verification, cloud saves, cross-device sync, anti-cheat, real multiplayer, and the R16+ social/equipment/content work. No asset bytes were added or changed.

**Evidence labels:** profile keys, the 3-attempt arena limit, Demo fixture values, and arena rewards are **remake-design**. Google behaviour is an integration design for a static site, not recovered VNG behaviour and not a server-authenticated account system. No new **verified-web** gameplay number is claimed.

## Changes

- `index.html`, `src/styles/auth.css`: profile gate with Offline, Demo and Google states; loading screen starts hidden until a profile starts; active profile name/kind appears in the HUD; arena overlay now has `#btn-start-battle` and `#lbl-arena-attempts`.
- `src/core/auth-config.js`, `src/core/auth.js`: public-only configuration (`googleClientId`, `rememberProfile`, `demoEnabled`, `offlineEnabled`); normalized/escaped profile data; active marker `kvtm_active_profile_v1`; test-only `window.__KVTM_TEST_PROFILE__` entry; logout preserves saves and reloads; Demo reset removes only Demo primary/backup and the active marker.
- Google Identity Services is loaded only when a Client ID is configured. The browser checks `aud`, issuer, expiry and non-empty `sub` before using claims as a local namespace label. It does **not** verify a signature on a server or create an authenticated session. Empty configuration, script failure and initialization failure leave Offline/Demo usable and expose a retry/help state.
- `src/core/persistence.js`: Offline keeps `kvtm_save_v13` and `_backup`; Demo uses `kvtm_save_v13__demo`; Google uses `kvtm_save_v13__google_<sanitized-sub>`. Profile ids are restricted to `[A-Za-z0-9_-]`, capped at 120 characters for the storage key. Only Offline may migrate v12→v8. Demo/Google never inherit the Offline career. Invalid legacy candidates are skipped; an invalid primary/backup belonging to the active profile still blocks writes and preserves its bytes. Export filenames include the active profile id.
- `src/core/demo.js`: deterministic full-feature fixture layered on `initCareer()` and `repairCareer()`: level 500, 999,999,999 gold, 999,999 clover, 9,999 Xu, 20 cloud floors, Rainbow 5, stocked inventory/materials/skills, populated floors and cleared expedition stages. It is test content, not a recovered account or economy.
- `src/gameplay/arena.js`, `src/input/controls.js`, `src/ui/hud-dock.js`: entry requires the arena map and existing level/boss/friend/active-battle guards; attempts are consumed once per start; the button binding is null-safe; HUD reports attempts and blocked reasons; battle end re-enables the control and writes the result. Wrong-map/invalid starts do not consume an attempt.
- `src/input/pointer.js`: clicking an arena warrior opens `openWarriorUpgradeModal(wi)` rather than the unrelated equipment path.
- `src/core/bootstrap.js`, `index.html`, `docs/asset-manifest.json`: profile-aware boot (`initDemoProfile()` only for Demo, otherwise `initCareer()`), 26 scripts/4 stylesheets in the documented order, optional Google Identity Services listed as an external resource.
- `tools/browser_test_env.py`: shared Windows/Linux Chromium launcher, isolated storage shim, test-profile injection, readiness wait and temporary screenshot directory. Existing browser fixtures use Offline explicitly; R14/R15 have separate smoke coverage.

## Verification

Run from `D:\sky-garden` on 2026-12-22. Browser runs used Playwright with `C:\Users\Hi\AppData\Local\ms-playwright\chromium-1140\chrome-win\chrome.exe`.

### R14 VM suite

`node tools/test-r14.cjs` ended with:

```text
PASS 69 R14 assertions
```

Coverage includes profile normalization, safe key derivation, Google claim acceptance/rejection (without server verification), Offline→Demo isolation, fresh Google career despite corrupt Offline/legacy data, Demo-only reset, legacy migration boundaries, arena entry guards, attempt persistence, victory rewards and the fourth-battle refusal.

### Browser smoke

`python -X utf8 tools/test-r14-browser.py` exercised the actual gate DOM (no injected profile), clicked Demo, opened the profile modal, entered arena and completed a battle. Observed output:

```text
PASS profile gate, graceful unconfigured Google state
PASS Demo gate, full fixture and Offline isolation
PASS arena entry, click-to-fight, reward and persisted attempt
PASS no page errors
```

This run confirmed the Offline sentinel save was untouched while Demo wrote `kvtm_save_v13__demo`; arena score increased by 12, gold by 6,000, wins by 1, an orange vial was granted, and attempt 1/3 survived in the saved envelope.

`python -X utf8 tools/test-offline-inline.py` (inline built HTML with simulated storage) ended with all PASS lines, including `PASS 413/413 images; inline Chromium with simulated storage`, quest/forge/story/shop/constellation UI and `PASS no page errors`.

`python -X utf8 tools/test-offline-browser.py` used native HTTP on `127.0.0.1:18788`, a temporary Chromium disk profile, and the test-profile boot hook. Observed output:

```text
PASS native HTTP, 413 images
PASS real browser reload, garden, resources, gear, quests, cloud, machines
PASS export save UI
PASS corrupt-primary fallback
PASS browser close/reopen with native disk profile
```

The earlier R12/R13 browser regressions also passed against the fresh build; exact shared results are recorded in `docs/R15_VALIDATION.md`.

### Shared source and asset checks

All seven Node suites were run and passed:

| Command | Observed ending |
| --- | --- |
| `node tools/test-cloud.cjs` | `PASS 73 cloud assertions` |
| `node tools/test-offline.cjs` | `PASS 33 offline assertions` |
| `node tools/test-career-r11.cjs` | `PASS 27 R11 assertions` |
| `node tools/test-r12.cjs` | `PASS 31 R12 assertions` (intentional quota-error log) |
| `node tools/test-r13.cjs` | `PASS 31 R13 assertions` |
| `node tools/test-r14.cjs` | `PASS 69 R14 assertions` |
| `node tools/test-r15.cjs` | `PASS 72 R15 assertions` |

PowerShell syntax check over `src/**/*.js` reported `checked 26, failed 0`. `python -m py_compile` over the shared helper and five legacy browser fixtures produced no errors. `python -X utf8 tools/verify.py` reported:

```text
PASS: 438 files, 483 references, original SHA-256 verified (working-tree CRLF normalized to LF for comparison; bytes unchanged)
```

After those passes, `python -X utf8 tools/build.py` produced `D:\sky-garden\dist\KVTM.html`; browser tests ran against that build.

## Unverified and limitations

- **Real Google sign-in was not run.** The repository has an empty `googleClientId` and no user-supplied authorized static-site origin. Only the unconfigured UI state and synthetic claim parsing were tested. A real test requires the exact Client ID and Authorized JavaScript origin described in `docs/RULES_AND_ROADMAP.md` §4.
- The R14 gate test uses inline Chromium with simulated `localStorage`. Native HTTP reload/close-reopen persistence was verified separately with the test-profile boot hook, not by clicking a real Google account.
- Browser screenshots were generated but **not visually inspected** (image input/visual model unavailable). No claim is made about visual polish or screenshot diffs.
- Google profile names/email/avatar are untrusted display data. The implementation escapes/clamps them, but a full adversarial UI/security review remains R20 work.
- The client-only design cannot prevent local save editing and must not be described as secure login, cloud save, server authority or anti-cheat.

## Remaining work

R16 should address the labelled offline social model and deterministic expedition extraction. R17 owns equipment instances/shared combat. R20 should perform the broader security pass and real-origin OAuth test when credentials are available. R14 itself has no known failing source or browser test.