---
name: kvtm-assets
description: Zing Me research-pack lookup plus rules for adding pots, plants, art/audio, manifest entries and provenance. Load before designing or editing plant/pot content, touching assets/, src/assets/registry.js, docs/asset-manifest.json, docs/asset-sha256.txt or docs/REFERENCE_PROVENANCE.md, or describing an image.
---

# KVTM assets and provenance

The pre-R17b baseline is 438 files / 22,002,872 bytes / 483 manifest references, all immutable. R17b Part B added four approved sprites, so the current expected totals are 442 files / 22,616,937 bytes / 487 references. If an existing asset's hash mismatches, restore the file; never edit its manifest hash.

## Mandatory Zing Me research-pack lookup

Before naming, balancing, drawing or integrating a pot/plant, read the durable index first:

1. `docs/REFERENCE_PROVENANCE.md` §§1–5 — exact source locations, hashes, evidence limits and derivative policy.
2. `docs/REFERENCE_OBSERVATIONS.md` — what was actually inspected in the user screenshots; do not turn agent-only readings into facts.
3. The relevant extracted markdown in `C:\Users\Hi\AppData\Local\Temp\opencode\`: `kvtm-wiki.md`, `kvtm-research-1.md`, `kvtm-research.md` (same text as `kvtm-research-2.md`). Find headings/keywords first; do not load whole compilations into context.
4. Original sources only when a claim needs `verified-web`: `docs/REFERENCE_PROVENANCE.md` Appendix A has the recoverable URL lists. The four `.docx` files are secondary LLM-assisted compilations, not VNG design documents.

Reference locations (study only, never runtime dependencies):

- `C:\Users\Hi\AppData\Local\Temp\opencode\uploads\<uuid>\` — four supplied `.docx` files and eight supplied screenshots (six unique).
- `C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-references\` — 12 downloaded JPG/AVIF references; exact per-file URLs are not recorded.
- `C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-*.md` — extracted research text.

Temp files can disappear. If they are missing, use the hashes/observations in the two `docs/REFERENCE_*.md` files and ask the user to restore the originals; never invent their contents. Do not copy the research pack into the repo. New evidence belongs in the provenance/observation docs with filename + SHA-256.

## Pot/plant content workflow

1. **Inventory before creating.** Compare `POTS`/`SEEDS`, `POT_UPGRADE_CHAIN`, `SEED_LEVELS`, `FARM_CARE`, sprite/anchor maps, shop/acquisition and existing registry keys. Reuse registered unused art before generating anything.
2. **Freeze a content table before edits.** For every entry record: stable ID, Vietnamese name, evidence label (`verified-web`, `remake-design`, `mobile-only` or `unknown`), source filename/hash or URL, sprite key, gameplay role, unlock, prices/timing/care, root/soil anchor, acquisition and save impact. Names and balance not directly supported stay `remake-design`; never invent VNG statistics.
3. **Decide each pot's role explicitly.** A new upgrade-chain pot and a cosmetic variant have different save/balance effects. Do not silently insert art into `POT_UPGRADE_CHAIN`.
4. **Integrate the whole loop, not just a catalog row.** A plant may need unlock level, seed shop entry, planting, care, growth/harvest, sell price, collection/friend rendering, root anchor and save/reload coverage. A pot may need upgrade role, soil anchor, shop/preview and save coverage. Optional feature-branch systems (for example the extracted greenhouse) must not be assumed to exist on `dev`.
5. **Separate art provenance.** Mark each sprite as existing immutable art, original remake/procedural art, or an authorised reference derivative. Research screenshots are study-only by default. Shipping a crop requires the user to confirm the exact file/hash and accept the unclear rights in the current task; record that acceptance and the derivative in `docs/REFERENCE_PROVENANCE.md`.
6. **Use non-overlapping ownership.** Discovery agents report proposed IDs/tables and integration points first. The parent freezes IDs and shared files; implementation agents own disjoint files. Only the parent integrates `catalogs.js`, shared registries/manifests and tests.
7. **Verify actual output.** Run the Node suites and `tools/verify.py`; when build/browser scope permits, inspect rendered plant/pot sprites at gameplay scale, not just file existence.

## Image-generation capability

The user allows image generation with Hugging Face or GitHub tools and models. A local generator is installed outside the repo
in `C:\Users\Hi\kvtm-imagegen\` (RTX 3050, 4 GB): DreamShaper 8 + LCM, with automatic background removal.

`C:/Users/Hi/kvtm-imagegen/venv/Scripts/python.exe tools/generate_ai_art.py --key pot_example --kind pot --prompt "..." --seeds 1,2,3`

- `--kind pot` gives 320x320, `--kind plant` 264x304. `--init <existing sprite>` with `--strength 0.5-0.75` keeps the game's style.
- Run one generation at a time. Candidates and their `.json` metadata go to `C:\Users\Hi\kvtm-imagegen\out\<key>\`, never to `assets/`.
- Inspect every candidate next to existing sprites before choosing. Reject wrong shapes, stray objects and dirty edges.
- A chosen sprite follows "Add an asset"; copy model, revision, licence, prompt, seed and SHA-256 into provenance and label it
  `remake-design, AI-generated`.
- Another model needs `safetensors`, a recorded licence, about 4 GB VRAM, and no `trust_remote_code`. Check free disk space first.
- The game must never need these tools. Do not use research screenshots as `--init`.
- `tools/generate_content_art.py` remains the deterministic SVG alternative.

## Which images may ship

- **Existing `assets/` files:** reuse freely. A crop or conversion is a new, separately named derivative.
- **Research references** (`C:\Users\Hi\AppData\Local\Temp\opencode\kvtm-references\`, `uploads\`, the `.docx` files and their extracts): for study only. Do not copy them into the repo or crop shipped art from them. If the user explicitly asks to ship crops from them, confirm the exact files and that they accept the unclear rights, then record both in provenance.

## Add an asset (only when the task asks for new content)

1. Create it at a new path under `assets/`, matching neighbouring formats and sizes.
2. Add an entry to `references` in `docs/asset-manifest.json`:
   `{"key":"...","origin":"ASSET_DATA|R7_SRC|CSS|HTML","path":"assets/...","mime":"image/webp","bytes":0,"sha256":"<64 hex>","width":0,"height":0,"mode":"RGB"}`
3. If code loads it through `ASSET_DATA`, add the snake_case key to `src/assets/registry.js`.
4. Update the manifest summaries, which `verify.py` does not check: `unique_asset_files`, `unique_bytes`, `logical_references`, `registry_entries`, `registry_images`, `references_by_origin`.
5. Append `<sha256>  assets/...` to `docs/asset-sha256.txt`.
6. In `docs/REFERENCE_PROVENANCE.md`, record the source or generator, date, licence, SHA-256, and "derivative of <path>" where that applies.
7. Run `python tools/verify.py`. The file and reference counts should rise by exactly what you added.

Compute bytes, hash and dimensions with a script; never type them by hand.

## Get an image inspected

1. Use `kvtm-visual-researcher` with up to 4 exact paths and a specific question. For more images, run several in parallel.
2. If you need a hash in the record, compute it first and include it in the brief.
3. If the agent reports `NOT INSPECTED` or its model is unavailable, open the image yourself only if your model accepts images. Otherwise record "not inspected" and tell the user.
4. Trust the agent for layout, objects and colours. Do not trust the numbers or small text it reads from low-resolution screenshots: in a test it gave two different readings of one identical image. Check them on an enlarged crop, or leave them out.
5. Record findings with filename and SHA-256. They show what the image displays, not where it came from or how the original game worked.

Reference hashes and caveats: `docs/REFERENCE_PROVENANCE.md` §3. The `.docx` files are secondary compilations, so check a claim against its Appendix A URL before labelling it `verified-web`.
