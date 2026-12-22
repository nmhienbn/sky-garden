---
name: kvtm-verification
description: Exact commands, expected output and failure triage for testing KVTM changes, plus the validation-doc template. Load before running tests, interpreting a failure, claiming results or writing docs/R*_VALIDATION.md.
---

# KVTM verification

Run from `D:\sky-garden`. The commands below work in both PowerShell and Bash unless marked. Run them one at a time and read each exit code. Record `git status --short` before and after, because other agents may be changing the tree while you test.

## 1. Syntax

`node --check <file>` for each changed file. To check all of `src/` (PowerShell):

```powershell
$f = Get-ChildItem src -Recurse -Filter *.js; $bad = @($f | Where-Object { node --check $_.FullName; $LASTEXITCODE -ne 0 }); "checked $($f.Count), failed $($bad.Count)"; $bad.FullName
```

## 2. Node suites

| Command | Must end with |
| --- | --- |
| `node tools/test-cloud.cjs` | `PASS 73 cloud assertions` |
| `node tools/test-offline.cjs` | `PASS 33 offline assertions` |
| `node tools/test-career-r11.cjs` | `PASS 27 R11 assertions` |
| `node tools/test-r12.cjs` | `PASS 31 R12 assertions` (quota-error logs are intentional) |
| `node tools/test-r13.cjs` | `PASS 31 R13 assertions` |
| `node tools/test-r14.cjs` | `PASS 73 R14 assertions` |
| `node tools/test-r15.cjs` | `PASS 72 R15 assertions` |
| `node tools/test-r16.cjs` | `PASS 45 R16 assertions` |
| `node tools/test-r17.cjs` | `PASS 26 R17 assertions` |
| `node tools/test-r17b.cjs` | `PASS 440 R17b assertions` |

Also run any newer `tools/test-r*.cjs`. No PASS line means failure. Counts may rise; a drop needs a documented reason. New behaviour gets new assertions in the current phase's suite.

The suites load an explicit list of `src` files into Node `vm` with a fake DOM, so a new or moved script must be added to those lists.

## 3. Assets and entrypoints

`python tools/verify.py` must print `PASS: 442 files, 487 references, original SHA-256 verified` after the R17b Part B art review (the pre-R17b baseline was 438 / 483), plus any later intentional additions. A suffix about CRLF normalised to LF is normal on Windows.

It checks asset hashes and file set, script/stylesheet order against `index.html`, unregistered `assets/...` paths, and the baseline hash. It does not check registry contents or manifest summary counts.

## 4. Browser (when rendering, input, boot or UI changed)

- Run the scripts in `tools/test-*-browser.py` and `tools/test-offline-inline.py`, at most four at a time. They work on Windows through `tools/browser_test_env.py`. Chromium on this machine: `C:\Users\Hi\AppData\Local\ms-playwright\chromium-1140\chrome-win\chrome.exe`.
- Every browser script except `test-offline-browser.py` loads `dist/KVTM.html`, not the source. Rebuild it after source changes (once Node suites pass), or the result describes old code.
- The profile gate blocks boot unless the test sets `window.__KVTM_TEST_PROFILE__` (see `src/core/auth.js`).
- `test-offline-browser.py` covers native HTTP, real reload and disk persistence, and passes on this machine.
- Inline tests with simulated `localStorage` do not prove real reload or disk persistence. Say which kind you ran.

## 5. Build (after Node suites pass, before browser scripts)

`python tools/build.py` overwrites `dist/KVTM.html`.

## Triage

| Symptom | Action |
| --- | --- |
| `X is not defined` in a suite | Add the script to that suite's loader list, or fix load order |
| Save-version assertion fails | Update fixtures for the new version; keep legacy migration coverage |
| `Mismatch` / `Asset file set mismatch` | Restore the asset, or register an authorised new one (`kvtm-assets`) |
| `Unregistered assets/...` | Add the manifest reference |
| `Script order mismatch` / `Stylesheet order mismatch` | Sync the manifest with `index.html` |
| `Original baseline checksum mismatch` | The baseline content changed. Stop and tell the user; do not edit the hash |
| Failure in a file you did not touch | Check `git status`; another agent may be mid-edit. Rerun once, then report it |

## Validation doc: `docs/R<N>_VALIDATION.md`

1. **Scope:** what is in and out; evidence labels for new numbers.
2. **Changes:** files and behaviour, briefly.
3. **Verification:** exact commands and observed output, only for runs you did here.
4. **Unverified and limitations:** blocked tests, checks not done.
5. **Remaining work.**
