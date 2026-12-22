# KVTM Reference Provenance and Asset/Derivative Policy

This document records where the research material for the KVTM remake came from, what can and cannot be recovered from it, and the rules for using references and adding art/audio to the repository.

**Important honesty note:** this file records filenames, technical metadata, checksums and citation URLs recovered from the research markdown files. The `blog-*`, `gamek-*`, `tienphong-*` and `yt-*` names are acquisition labels, not verified descriptions of image contents. Subsequent visual findings are recorded separately in `docs/REFERENCE_OBSERVATIONS.md`: 11 downloaded references were decoded and inspected; `tienphong-2015.avif` remains undecoded and uninspected. Visual claims must continue to use the `kvtm-visual-researcher` agent (`local/deepseek-v4.1-flash`) with filename + SHA-256 as described in §5.

## 1. Where the references live

All supplied/downloaded research artifacts are in the temporary workspace, **not in the repository**, and are not shipped:

- `C:\Users\Hi\AppData\Local\Temp\opencode\uploads\<uuid>\*.docx` — the four user-supplied documents.
- `C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-wiki.md`, `kvtm-research-1.md`, `kvtm-research.md`, `kvtm-research-2.md` — extracted markdown compilations of those documents (the last two are byte-identical).
- `C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-references\*` — 12 downloaded image/AVIF files.

Temp files can be deleted or changed by the host; hashes below are the identity record. Do not copy research images into `assets/` or anywhere in the repo unless a task explicitly adds a new, separately named, provenance-recorded asset under the policy in §4.

## 2. Supplied documents (four `.docx`) and extracted markdown

Extracted markdown keeps the original document text and citation lists. Both `Research Report.docx` and `Research Report (2).docx` contain identical extracted text, so `kvtm-research.md` and `kvtm-research-2.md` are byte-identical. No `.docx` contains embedded media (`word/media/` is empty); the large `.docx` size is XML/packaging overhead.

| Supplied file | Temp folder UUID | Bytes | SHA-256 of `.docx` | Extracted markdown | MD bytes | MD SHA-256 | Unique citation URLs | Notes |
| --- | --- | ---: | --- | --- | ---: | --- | ---: | --- |
| `Wiki Khu Vườn Trên Mây.docx` | `02924f0a-ae3d-422a-8b04-ab752c4229d1` | 19,699 | `1ed72b503e200832491129631ac87a6d552a890b2f60ce260704c796aa22fa7b` | `kvtm-wiki.md` | 19,189 | `7d1163d54324005e6929f9196c5354cf165791889701081fefd8afd3d40efd5f` | 24 | Clean report: archive sources, Web vs Mobile separation, Golden Castle fruit-warrior fragments; ends with citation list. |
| `Research Report (1).docx` | `abc96fa6-8d8d-4a63-b951-217072ae6cb4` | 3,135,624 | `e7cc777a4e6d3852b94cef18fd9f89e7936414163c1cf105058b26d965aff306` | `kvtm-research-1.md` | 25,523 | `8228c9a760e0c8ec8d1cd74f70b1e4f8edd568332033e1e902d8daea32846775` | 26 | Opening lines 1–251 are raw LLM planning/preamble (not report content); Vietnamese answer begins around line 252; cites 26 sources (last citation is `khuvuontrenmay.wordpress.com/2014/09/30/xu-so-dom-dom/`). |
| `Research Report.docx` | `d8fec88b-320c-4d30-b483-38ba1d35b5f7` | 3,133,878 | `2b2cc0621db6374bdbcdcd06b5a4d1e4c4ec17a1aaba058f370733266f7eaa90` | `kvtm-research.md` | 23,975 | `1a3d6f1b7cda3169e9417a67635d8ba8fc131239fb4dbda9e61a46926b7eedb6` | 56 | Opening lines 1–164 are raw LLM planning/preamble; YouTube-oriented follow-up answer; 56 citations. |
| `Research Report (2).docx` | `b7a3d796-cea7-4a1a-b6cc-06b688988af0` | 21,734 | `ec4068aac570e25969fa12a0fe053f1f29684cfd77a20b61cc1d2370fe5c967a` | `kvtm-research-2.md` | 23,975 | `1a3d6f1b7cda3169e9417a67635d8ba8fc131239fb4dbda9e61a46926b7eedb6` | 56 | Re-export of the same text as `Research Report.docx`; extracted markdown identical. |

Extraction caveats:

- These are **secondary LLM-assisted compilations** of public snippets, not original VNG design documents. The preambles/planning text in `kvtm-research-1.md` and `kvtm-research*.md` shows they were generated with research tooling.
- Inline `<sup>N</sup>` numbers point to the citation list at the end of each document. Citation-to-claim matching is imperfect in places (for example a claim in `kvtm-research.md` citing a video whose title in the citation list is about a different topic). **Treat inline citations as leads, not proof; verify against the primary URL before labelling a claim verified-web.**
- The exact per-file download URL of each of the 12 downloaded images is **not recorded** anywhere in the supplied set (no sidecar file, no URL in EXIF/metadata, and the research markdown files do not map filenames to URLs). The full recoverable source-citation URL lists are in Appendix A; they can be regenerated from the markdown files.

## 3. Downloaded reference files (12)

Technical metadata was read from file bytes (Pillow for JPEG, ISO-BMFF `ispe` box for AVIF) for identification only. **No statement here describes what the picture shows.** The "acquisition label / candidate family" column is derived solely from the filename prefix and, for `blog-main.jpg`, an EXIF date consistent with the blog post date; it is **not** a confirmed per-file source attribution.

| # | File (in `kvtm-references\`) | Bytes | Dimensions / format | Technical metadata | Full SHA-256 | Acquisition label / candidate source family (exact URL unknown) |
| ---: | --- | ---: | --- | --- | --- | --- |
| 1 | `blog-decor.jpg` | 198,157 | 720×536 JPEG | EXIF DateTime absent; APP0 only | `187a45bc20668910b9873fc249c91ed48f8583e71d503dae965102b69f117380` | `blog-*` label; candidate blog family (`khuvuontrenmay.wordpress.com/2014/09/18/sky-garden/`, `laudaivang.blogspot.com`, `toiyeukhuvuontrenmay.blogspot.com`, `we-are-one-game.blogspot.com`, `zingappstore.wordpress.com`, `bqtzing.weebly.com`). |
| 2 | `blog-garden.jpg` | 220,329 | 720×450 JPEG | EXIF DateTime absent; APP0 only | `c0923670ec1bad1f69e69eb0f579ecc6e99b98760c5eeb7eb05eef890ae0f875` | `blog-*` label; same blog source family as above. |
| 3 | `blog-items.jpg` | 112,272 | 484×313 JPEG | EXIF DateTime absent; APP0 only | `05194dcb7527a37f51aacee00030adc942d9e99c8b7a6e9633992c4e36ff77ce` | `blog-*` label; same blog source family. |
| 4 | `blog-main.jpg` | 39,449 | 439×229 JPEG | EXIF DateTime `2014:09:18 09:11:35`; APP0+APP1 | `b617eb5f5b8f7ef71f7f8d35930e6f71444d7a0731e0de5576a8f71549dbf292` | `blog-*` label; EXIF date matches the `khuvuontrenmay.wordpress.com/2014/09/18/sky-garden/` post date, a candidate source only. |
| 5 | `blog-quest.jpg` | 50,592 | 500×288 JPEG | EXIF DateTime absent; APP0 only | `966cddca3193cfabcb938b2093c26c629351529790245d9b5f2477b1e683e4cf` | `blog-*` label; same blog source family. |
| 6 | `blog-shop.jpg` | 51,955 | 574×308 JPEG | EXIF DateTime absent; APP0 only | `cc5d2bef3c626b6a6c3045ad7edb9695a94997d7a3b9b45fcfb1f634d886ff3c` | `blog-*` label; same blog source family. |
| 7 | `gamek-battle.jpg` | 109,638 | 600×448 JPEG | EXIF DateTime absent; APP0+APP1 | `3402d6808199e9253c89345e644b947da0ce4fdfab095e26688dbf6eed1bdf40` | `gamek-*` label; candidate GameK family (`gamek.vn/khu-vuon-tren-may.htm`, `gamek.vn/mobile-social/khu-vuon-tren-may-gung-cang-gia-cang-cay-201307010158573.chn`; `genk.vn` article is a related candidate). Exact article/image URL not recorded. |
| 8 | `gamek-firefly.jpg` | 155,840 | 600×446 JPEG | EXIF DateTime absent; APP0+APP1 | `494f0d1161c79270e7a26ade7b725858bd64d2935d6907f0a85a2682ee5228ea` | `gamek-*` label; GameK candidate family as above. |
| 9 | `gamek-garden.jpg` | 128,020 | 600×446 JPEG | EXIF DateTime absent; APP0+APP1 | `9f9ceffd46db088cdeb29f62f678a53927b219b0797119ff89b035a48b56bbf6` | `gamek-*` label; GameK candidate family as above. |
| 10 | `tienphong-2015.avif` | 60,418 | 640×480 AVIF (`ftypavif`, `ispe`) | Contains an `Exif` item name; no source URL embedded/found | `0f1920c9b1a3c123b6f96e8c985c7b7a1939eb761a8767fb0202a0aa8f94b46d` | **Source URL unrecoverable.** Filename suggests a 2015 Tiền Phong item, but no `tienphong`/`avif` URL appears in any of the four research markdown files; do not attribute or cite this file as evidence until a source is located. |
| 11 | `yt-golden-castle-2012.jpg` | 143,750 | 1280×720 JPEG | EXIF DateTime absent; APP0 only | `a1527d57d39f0e10f41840e246b09e386a1b07eef6ff8de63c378fcd9164839b` | `yt-*` label; 1280×720 is a common YouTube thumbnail size; candidate videos in `kvtm-research.md` include Golden Castle-era uploads (e.g. `https://www.youtube.com/watch?v=FcAWQx3Hr9M` channel video list, `QOhmBucV-Mc`, `yxw4I2qV6Qg`). Exact video ID not recorded. |
| 12 | `yt-zing-2014.jpg` | 82,146 | 1280×720 JPEG | EXIF DateTime absent; APP0 only | `7b7919eb02e83d5d2fb35c2ab3b074a0424373a7531c7e5e6221a304edc73c93` | `yt-*` label; candidate YouTube family as above; exact video ID not recorded. |

What this means for citation:

- You may cite a file by filename + SHA-256 as "downloaded reference, source URL not recorded; candidate family X" after visual inspection.
- You may **not** write "this is the official screenshot from article Y" or "this shows feature Z" unless you have (a) visually inspected it with the vision agent and (b) located the actual source URL. For `tienphong-2015.avif`, neither is currently available.
- The R9 cloud-floor rules are sourced from user-supplied screenshots referenced in `docs/R9_CLOUD_RULES.md`, not from these 12 files. Do not merge those evidence bases.

## 4. Asset and derivative policy

Repository baseline facts (enforced by `tools/verify.py`):

- Pre-R17b baseline: 438 files under `assets/`, totalling 22,002,872 bytes; 483 references in `docs/asset-manifest.json`; 414 `ASSET_DATA` registry entries, 413 registry images. R17b Part B adds five files (713,013 bytes), so current totals are 443 files / 22,715,885 bytes / 488 references / 419 registry entries / 418 registry images. The 438 baseline files and their existing checksums remain immutable.
- `release/KVTM_R7_6_Original.html` is a read-only baseline, SHA-256 `614c79bba24fb32beeaff7ea8c54056d38e8315e48aacea84156eccf8f9deecd` (LF bytes). Never edit it (nor `docs/asset-sha256.txt` history) to fix a Windows CRLF checkout warning.
- `tools/verify.py` checks every manifest reference's existence/bytes/SHA-256, that the actual `assets/` file set equals the manifest set, that `script_order`/`stylesheet_order` files exist and are referenced in `index.html`, that every `assets/...` path matched by regex in `index.html`/`src/**/*.js`/`src/**/*.css` is in the manifest, and the raw baseline hash.

Rules:

1. **Existing assets are immutable.** Do not modify, overwrite, rename, delete, resize, re-encode, optimise or "fix" any existing file under `assets/`. This includes sprites, backgrounds, audio, SVGs generated for R9/R7, etc.
2. **Research references are not shipped assets.** The four `.docx`, extracted `.md` files and 12 downloaded images live in temp only. Never copy them into `assets/`, `src/`, `docs/`, or `dist/`. Do not trace or re-draw from an uninspected image and call it verified.
3. **Additive new assets only**, and only when the task explicitly requires new art/audio:
   - Give the file a new, unique, descriptive path under `assets/` (never overwrite an existing path; prefer lossless/optimised formats consistent with neighbours).
   - Register a new manifest reference entry (`key`, `origin`, `path`, `mime`, `bytes`, `sha256`, `width`, `height`, `mode` as applicable) in `docs/asset-manifest.json`; keep summary counts (`unique_asset_files`, `unique_bytes`, `logical_references`, `registry_entries`, `registry_images`, `references_by_origin`) consistent with the actual files/references. If a new runtime image gets a logical key, add it to `src/assets/registry.js` (`ASSET_DATA`) and ensure the key count stays in sync.
   - Append the new checksum line to `docs/asset-sha256.txt` without altering existing lines (history stays intact), if that file is maintained for the task.
   - Record provenance in this document or a new `docs/R<N>_VALIDATION.md`: origin (original/generated/procedural), author/tool used, licence, date, SHA-256, and whether it is a derivative.
   - Re-run `python tools/verify.py` (see skill `kvtm-verification` for the Windows CRLF caveat).
4. **Derivatives.** A derivative of an existing asset or reference must be a **new file** (never overwrite the source), must be explicitly documented as a derivative with source path + SHA-256 and what changed, and must not be presented as original VNG art. Generated UI art (`src/render/r7-art-renderer.js`, R9 SVG icons) is already a remake derivative/creation, not VNG sprites. Screenshot-like reference images must not be cropped into assets unless a task explicitly authorises and records provenance.
5. **No visual claims without inspection.** Agents must not assert what a reference image shows based on filename or expectation. Use `.opencode/agents/kvtm-visual-researcher.md` (`local/deepseek-v4.1-flash`), which returns observations tied to filename + SHA-256 and separates observation from inference.
6. **Evidence labelling in docs.** Every rule/claim is labelled verified-web / remake-design / mobile-only / unknown (see `docs/RULES_AND_ROADMAP.md` §1). When a public source is only a secondary compilation, say so and point to the primary URL. Do not invent VNG numbers, tables, dates or screenshot contents.
7. **No binary bloat or secret leakage.** Do not add font/audio/image files from unknown licences or embed external resources beyond the existing Google Fonts reference; do not add trackers, keys or secrets. New files should be reasonably sized and used by runtime code or explicitly documented as reference-only.

## 5. Using the visual-researcher agent

Read `.opencode/agents/kvtm-visual-researcher.md` and invoke `kvtm-visual-researcher` (`local/deepseek-v4.1-flash`) with the exact file path(s) under `C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-references\` (or an asset under `assets/` / a generated screenshot). Ask for:

- per-file observations only (layout, text, numbers, UI elements, art style) with confidence,
- explicit "not visible / unreadable" items,
- no authenticity/source claims from pixels alone,
- filename + SHA-256 in the report.

Record its findings in a validation or provenance update with the file hash. If your model cannot inspect images, say so; do not guess contents.

## 6. Reproducibility checks

Run in PowerShell (adjust `$base` if temp moved). These only read files; they do not alter the repo.

```powershell
$base = 'C:\Users\Hi\AppData\Local\Temp\opencode'
Get-ChildItem "$base\kvtm-references" | ForEach-Object {
  $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower()
  "{0}  {1}  {2}" -f $h, $_.Length, $_.Name
}
Get-ChildItem "$base\uploads" -Recurse -Filter *.docx | ForEach-Object {
  $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower()
  "{0}  {1}  {2}" -f $h, $_.Length, $_.Name
}
```

To regenerate the unique URL lists from the extracted markdown (Python 3):

```powershell
$env:PYTHONIOENCODING='utf-8'
python -c "import re,pathlib; base=pathlib.Path(r'C:\Users\Hi\AppData\Local\Temp\opencode'); [print(f, len(set(u.rstrip('.,;') for u in re.findall(r'https?://[^\s\)\]<>\"\'`]+', (base/f).read_text(encoding='utf-8'))))) for f in ['kvtm-wiki.md','kvtm-research-1.md','kvtm-research.md']]"
```

Expected asset baseline before R17b Part B: `python tools/verify.py` → `PASS: 438 files, 483 references, original SHA-256 verified` on LF bytes. After the five authorised R17b additions it is `PASS: 443 files, 488 references, original SHA-256 verified` (Windows CRLF clones may add the normalisation note; see skill `kvtm-verification`).

## 7. R17a reused art and generated-art experiments

### Existing immutable sprites reused by R17a

R17a added no file under `assets/`. It reused four already registered sprites; the hashes below identify the exact bytes and all four remain covered by the unchanged 438-file baseline:

| Runtime key | Path | SHA-256 |
| --- | --- | --- |
| `flw_marigold` | `assets/plants/flw_marigold.webp` | `a448f072c83a3413e54a45de8838f7de723856ee99fea4cc83a6a636f3fa73a9` |
| `flw_radish` | `assets/plants/flw_radish.webp` | `271a836786fd76d44e7200522c68965b7dbfd99f5b262ecaf7d3fd8d1acb439a` |
| `pot_square_gold` | `assets/pots/sprites/pot_square_gold.webp` | `5267e5a2ba7ac92cc106b130a2acdb38c85c6b677f3058f47945af147462c23c` |
| `pot_artemis_classic` | `assets/pots/sprites/pot_artemis_classic.webp` | `d96562c697373066c8646c814f22d7a790c0f0dc2e804ad7f35b362c7024e34d` |

The visual-researcher inspected these exact paths. The two plants have bottom-centred roots; the gold pot has an isometric square soil face and Artemis Classic has a concave crescent scoop. R17a uses single-point render-space anchor approximations and records gameplay-scale inspection in `docs/R17_VALIDATION.md`; it does not claim that one point describes the whole opening. Names, IDs and balance are **remake-design**.

### Hugging Face experiment — rejected output, not a shipped asset

On 2026-12-22 an isolated temporary CPU environment ran `segmind/tiny-sd` at revision `cad0bd7495fa6c4bcca01b19a723dc91627fe84f` (model tag `license:creativeml-openrail-m`) using torch `2.16.0+cpu`, diffusers `0.30.3` and NumPy `1.26.4`. The input was a text prompt only; **no research image, screenshot, existing sprite or other image was supplied**. Seed `17017`, 12 steps, guidance 7.5, 256×256. The model and output are not runtime dependencies and are not in the repository.

The temporary output `C:\Users\Hi\AppData\Local\Temp\opencode\hf-tiny-sd-smoke\tiny_sd_marigold_256.png` is 256×256 RGB, SHA-256 `96184dfccf140263f1128cf6a0eb235792325a533083b174617020c85bae5bc7`. Visual inspection found an abstract green mascot/emblem on an opaque white square, not a recognizable marigold, with soft/cropped edges and no alpha. It was rejected and never copied into `assets/`, `src/`, `docs/` or `dist/`. No licence claim is made for shipping it.

### Deterministic procedural fallback

`tools/generate_content_art.py` (Python standard library only) emits original SVG plus JSON metadata at new paths and refuses overwrite. It uses no AI model, research image, external file, font or network resource. Smoke checks covered XML, metadata hashes/byte counts, root/soil anchors, absence of script/text/external references, seven variants, invalid CLI input and overwrite refusal. Generated smoke files remain under `C:\Users\Hi\AppData\Local\Temp\opencode\`; no procedural output has been approved or registered as a game asset.

## 8. R17b Part B approved generated sprites

On 2026-12-22 the parent integrated only the five candidates marked `SHIP` in the external `C:\Users\Hi\kvtm-imagegen\out\SELECTION.md` / `selection.json`. Generation ran in the external GPU workspace and candidates stayed outside the repository; the reusable driver is `tools/generate_ai_art.py`, and the selected PNG bytes were copied unchanged to new paths. `pot_golden_snail`, `pot_aquatic`, `crop_bean_green` and `crop_bean_gold` had no approved candidate and were not added. Names are `verified-web` from the 2013 player blog in `docs/REFERENCE_OBSERVATIONS.md`; the images, prices, bonuses, levels and crop timing are `remake-design`.

Common generation record, copied from each candidate's sidecar JSON:

- Model: `Lykon/dreamshaper-8`, revision `a7e52b98680b1ba8ff7bce97c7f9f2e2e5337917`, licence `creativeml-openrail-m`.
- LoRA: `latent-consistency/lcm-lora-sdv1-5`, revision `cf2fced511dbe7e26c8d1d397e728fbab875db4b`, licence `openrail++`.
- 8 steps, guidance 1.8, LCM scheduler, `safetensors`, no remote code. Background removal: `rembg isnet-general-use`. Driver: `tools/generate_ai_art.py`.
- All outputs were reviewed as `remake-design, AI-generated`. They are derivatives of existing immutable sprites only through the listed `--init` style input, not of research screenshots.

| Runtime key | Shipped path | Bytes / dimensions | Seed / `--init` (strength) | SHA-256 |
| --- | --- | --- | --- | --- |
| `pot_kirin` | `assets/pots/sprites/pot_kirin.png` | 157,025 / 320×320 RGBA | 14 / `assets/pots/sprites/pot_gold.png` (0.5) | `92b2336faabf41126b6d96baeca0eec663a667f1ade821212088e1f67c875ec3` |
| `pot_diamond` | `assets/pots/sprites/pot_diamond.png` | 146,359 / 320×320 RGBA | 9 / `assets/pots/sprites/pot_frost.png` (0.55) | `c45226992b35bce18cc2b806ced00d35a3bb0f8b7a97cb6adf5a7b14ffd03a42` |
| `pot_cloud_sea` | `assets/pots/sprites/pot_cloud_sea.png` | 147,915 / 320×320 RGBA | 12 / `assets/pots/sprites/pot_frost.png` (0.5) | `11bb6a24ec2bcfa4c3307917b99bbbc146619ddc51d5c39ef9b41b8d72670fdb` |
| `pot_aries` | `assets/pots/sprites/pot_aries.png` | 162,766 / 320×320 RGBA | 7 / `assets/pots/sprites/pot_gold.png` (0.55) | `8e3d672a15a1bc6b2a442fc9ce103e24a23894503e78fcbabfe30addff53d1bc` |
| `crop_bean_red` | `assets/plants/crop_bean_red.png` | 98,948 / 264×304 RGBA | 13 / `assets/plants/crop_tomato.webp` (0.7) | `1b362b781fe8e2f19023ef08f4c5feb759e3ec5d7efc45ff3587801b382fdd32` |

Visual inspection was performed on the exact files above with two `kvtm-visual-researcher` agents, and alpha was checked programmatically (RGBA, transparent corners). All four pots are one complete empty planter with visible bare soil and no plant/water/loose object. All four are readable at about 100 px. Recorded caveats: `pot_kirin` reads as a gold dragon/lion-like mythic beast more than a classical qilin; `pot_diamond` facet shadows can suggest an owl face; `pot_cloud_sea` fine relief may soften at small size; `pot_aries` soil has an embossed-spiral look. `crop_bean_red` is one connected pot-free plant with clean transparency and readable red/green shapes, but reads more like cherries/berries than bean pods; it was accepted because the external review marked it `SHIP`, not because the bean silhouette is unambiguous.

Soil/root anchors are single-point render-space approximations from native-resolution inspection, not recovered VNG data: `pot_kirin [0.51,0.42]`, `pot_diamond [0.485,0.405]`, `pot_cloud_sea [0.505,0.415]`, `pot_aries [0.51,0.415]`, `crop_bean_red [0.5,0.98]`. No existing asset, research image or release baseline was modified.

## Appendix A — Recoverable source citation URLs

These are the unique URLs appearing in each document's citation list (duplicates in the original lists removed). They are the **only** recoverable source-URL mapping for the compiled research; they are not mapped one-to-one to the 12 downloaded files. `kvtm-research-2.md` has the same list as `kvtm-research.md`.

### A.1 From `kvtm-wiki.md` (24 unique URLs)

1. <https://kvtm.fandom.com/vi/wiki/Khu_V%C6%B0%E1%BB%9Dn_Tr%C3%AAn_M%C3%A2y>
2. <https://logos.fandom.com/vi/wiki/Zing_Me>
3. <https://vietnamnet.vn/gioi-thieu-game-khu-vuon-tren-may-tren-zingme-i346005.html>
4. <https://es.scribd.com/doc/54588100/H%C6%B0%E1%BB%9Bng-d%E1%BA%ABn-Auto-KVTM-4-1>
5. <https://khuvuontrenmay.wordpress.com/2014/09/18/sky-garden/>
6. <https://github.com/RainbowBunny/Sky-Garden>
7. <https://gamek.vn/mobile-social/khu-vuon-tren-may-gung-cang-gia-cang-cay-201307010158573.chn>
8. <http://toiyeukhuvuontrenmay.blogspot.com/2014/09/vng-vua-moi-cho-ra-oi-tinh-nang-lau-ai.html>
9. <https://tgs.vn/game/lot-top-500-de-nhan-qua-cua-khu-vuon-tren-may/>
10. <http://laudaivang.blogspot.com/2013/>
11. <http://laudaivang.blogspot.com/2013/04/cach-kiem-iem-may-man.html>
12. <http://laudaivang.blogspot.com/2013/06/nhiem-vu-xu-so-om-om.html>
13. <http://laudaivang.blogspot.com/2013/02/cach-xap-xep-chau-tren-lau-ai-vang.html>
14. <https://www.youtube.com/watch?v=iWDLghuo128>
15. <https://play.google.com/pc-store/games/details?id=com.cscmobi.merge.plant&hl=vi>
16. <https://www.youtube.com/watch?v=9u_5qmzRuJ0>
17. <https://www.youtube.com/watch?v=yxw4I2qV6Qg>
18. <https://download.vn/cach-them-tang-may-va-nang-cap-chau-trong-khu-vuon-tren-may-18853>
19. <http://we-are-one-game.blogspot.com/2014/02/cac-loai-chau-trong-khu-vuon-tren-may.html>
20. <https://zingappstore.wordpress.com/tag/khu-vuon-tren-may/>
21. <https://download.com.vn/khu-vuon-tren-may-cho-android-84690>
22. <https://download.com.vn/khu-vuon-tren-may-124423>
23. <https://kvtm.fandom.com/vi/wiki/Ch%E1%BA%ADu_%C4%90%E1%BB%93ng>
24. <http://bqtzing.weebly.com/4-new.html>

### A.2 From `kvtm-research-1.md` (26 unique URLs)

1. <https://khuvuontrenmay.wordpress.com/2014/09/18/sky-garden/>
2. <http://laudaivang.blogspot.com/2013/>
3. <http://laudaivang.blogspot.com/2013/06/nhiem-vu-xu-so-om-om.html>
4. <https://genk.vn/nhin-lai-chang-duong-phat-trien-cua-game-khu-vuon-tren-may-2012071610516245.chn>
5. <https://tuoitre.vn/plo/khu-vuon-tren-may-da-co-phien-ban-cho-mobile-post338294.html>
6. <https://congluan.vn/khu-vuon-tren-may-game-viet-thanh-cong-nhat-chinh-thuc-ra-mat-tren-zalo-post957.html>
7. <https://thanhnien.vn/hang-loat-su-kien-hap-dan-mung-sinh-nhat-hong-khu-vuon-tren-may-1851123620.htm>
8. <https://vietnamnet.vn/mung-sinh-nhat-hong-khu-vuon-tren-may-va-nhan-nhung-phan-qua-gia-tri-ig9125.html>
9. <https://zingappstore.wordpress.com/tag/khu-vuon-tren-may/>
10. <https://play.google.com/store/apps/details?id=vn.kvtm.js&hl=vi>
11. <https://download.com.vn/khu-vuon-tren-may-cho-android-84690>
12. <https://es.scribd.com/doc/54588100/H%C6%B0%E1%BB%9Bng-d%E1%BA%ABn-Auto-KVTM-4-1>
13. <https://khuvuontrenmay.wordpress.com/>
14. <http://laudaivang.blogspot.com/2013/02/cach-xap-xep-chau-tren-lau-ai-vang.html>
15. <https://kvtm.fandom.com/vi/wiki/Khu_V%C6%B0%E1%BB%9Dn_Tr%C3%AAn_M%C3%A2y>
16. <https://gamek.vn/khu-vuon-tren-may.htm>
17. <https://gamehub.vn/tags/khu-vuon-tren-may.10302/>
18. <https://kenh14.vn/gioi-tre-soi-suc-san-lung-bo-suu-tap-frozen-moana-mickey-trong-game-khu-vuon-tren-may-201612101238374.chn>
19. <https://download.vn/top-3-tinh-nang-khong-the-bo-qua-khi-choi-khu-vuon-tren-may-7464>
20. <http://toiyeukhuvuontrenmay.blogspot.com/2014/09/vng-vua-moi-cho-ra-oi-tinh-nang-lau-ai.html>
21. <https://kvtm.fandom.com/vi/wiki/Ch%E1%BA%ADu_%C4%90%E1%BB%93ng>
22. <http://laudaivang.blogspot.com/>
23. <http://laudaivang.blogspot.com/2013/04/cach-kiem-iem-may-man.html>
24. <https://tgs.vn/game/lot-top-500-de-nhan-qua-cua-khu-vuon-tren-may/>
25. <https://vietgiaitri.com/dua-top-nhan-qua-cung-khu-vuon-tren-may-20130619i822116/>
26. <https://khuvuontrenmay.wordpress.com/2014/09/30/xu-so-dom-dom/>

### A.3 From `kvtm-research.md` / `kvtm-research-2.md` (56 unique URLs, YouTube-heavy)

1. <https://www.youtube.com/@tranthienkhang4013/videos>
2. <https://www.youtube.com/user/hksave/videos>
3. <https://www.youtube.com/channel/UCsx7PT6VOB4Z0ceCH1A0DkQ/videos>
4. <https://www.youtube.com/watch?v=FcAWQx3Hr9M>
5. <https://www.youtube.com/watch?v=1yZ8QLMa9Po>
6. <https://www.youtube.com/watch?v=QOhmBucV-Mc>
7. <https://www.youtube.com/watch?v=yxw4I2qV6Qg>
8. <https://www.youtube.com/watch?v=0DpISeQyLDk>
9. <https://www.youtube.com/hashtag/kvtm>
10. <https://www.youtube.com/watch?v=pqFKnomXV4c>
11. <https://www.youtube.com/watch?v=Oe3bP-uHn7g>
12. <https://www.youtube.com/watch?v=VnHCqpVAcm4>
13. <https://www.youtube.com/watch?v=wgkV97J1lu8>
14. <https://www.youtube.com/channel/UCiJBejPN5KoFUnqFgrFDaqA>
15. <https://www.youtube.com/watch?v=kT8jTp68HOA>
16. <https://www.youtube.com/@D%C5%A9ngN%C3%B4bita-KhuV%C6%B0%E1%BB%9DnTr%C3%AAnM%C3%A2yZP>
17. <https://www.youtube.com/watch?v=Un7nSeeJQM0>
18. <https://www.youtube.com/watch?v=qqKr51FPJBc>
19. <https://www.youtube.com/watch?v=jIl9d4-1sP0>
20. <https://www.youtube.com/watch?v=F0m7XFJqHO0>
21. <https://www.youtube.com/watch?v=MJWZYFbmdu4>
22. <https://www.youtube.com/watch?v=B7WsEmPZSlo>
23. <https://www.youtube.com/watch?v=FqBPd4Gsm2c>
24. <https://www.youtube.com/watch?v=fHkElS2LkIg>
25. <https://www.youtube.com/watch?v=ZRbkna81CZM>
26. <https://www.youtube.com/watch?v=TyLy6GffCTo>
27. <https://www.youtube.com/watch?v=81jahTdOjE0>
28. <https://www.youtube.com/watch?v=qHH5-fmjiEI>
29. <https://www.youtube.com/watch?v=lMDftRH_qmY>
30. <https://www.youtube.com/watch?v=JAVCC1rF710>
31. <https://www.youtube.com/watch?v=Qpj8s9xAX-Q>
32. <https://www.youtube.com/watch?v=wG2lPHx-iyI>
33. <https://www.youtube.com/watch?v=qRXrd_r3Onk>
34. <https://www.youtube.com/watch?v=JIz9AnzUxe4>
35. <https://www.youtube.com/watch?v=PMsBqrr0gac>
36. <https://www.youtube.com/watch?v=O6HLibdoDnY>
37. <https://www.youtube.com/watch?v=E1P7ljUpE0Y>
38. <https://www.youtube.com/watch?v=1SmHTkfbpnM>
39. <https://www.youtube.com/channel/UCPbUq_kQt9dNYIa7tihxWkg/videos>
40. <https://www.youtube.com/watch?v=yH455U8oC28>
41. <https://www.youtube.com/watch?v=LfGiYV99er0>
42. <https://www.youtube.com/channel/UCFZn01kdhFfVwaL2N9x_b6w>
43. <https://www.youtube.com/watch?v=ZSv76CoC0BY>
44. <https://www.youtube.com/watch?v=_smr7y1Zvmc>
45. <https://www.youtube.com/watch?v=GX3oLnsAQ5M>
46. <https://www.youtube.com/watch?v=D-pOb86s2qA>
47. <https://www.youtube.com/watch?v=ZiOpiArknzk>
48. <https://www.youtube.com/hashtag/khuvuontrenmay>
49. <https://m.youtube.com/channel/UCv0-n8suO01NCQgUQU3sV3A/about>
50. <https://www.youtube.com/watch?v=AZJOnxbkAXI>
51. <https://www.youtube.com/watch?v=-IOOJQuvIhg>
52. <https://www.youtube.com/watch?v=-jclm-Ph26w>
53. <https://www.youtube.com/watch?v=0PUZZqKW7HA>
54. <https://www.youtube.com/watch?v=vJaqoagGcJY>
55. <https://www.youtube.com/watch?v=V13z_hYi6os>
56. <https://www.youtube.com/watch?v=b3guJ5YpoHw>

