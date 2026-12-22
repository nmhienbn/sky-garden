"""Check source asset paths, bytes, SHA-256, entrypoints and baseline."""
from pathlib import Path
import json,hashlib,re,sys
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'docs/asset-manifest.json').read_text(encoding='utf-8'))
seen={}; errors=[]
for item in m['references']:
    p=item['path']; f=ROOT/p
    if p not in seen:
        if not f.is_file():errors.append('Missing '+p);continue
        raw=f.read_bytes();seen[p]=(len(raw),hashlib.sha256(raw).hexdigest())
    if seen[p]!=(item['bytes'],item['sha256']):errors.append('Mismatch '+p)
actual={p.relative_to(ROOT).as_posix() for p in (ROOT/'assets').rglob('*') if p.is_file()}
if actual!=set(seen):errors.append('Asset file set mismatch: '+str(actual^set(seen)))
html=(ROOT/'index.html').read_text(encoding='utf-8')
scripts=re.findall(r'<script\s+src="(src/[^"]+)"\s*></script>',html)
styles=re.findall(r'<link\s+rel="stylesheet"\s+href="(src/[^"]+)"\s*/?>',html)
if scripts!=m['script_order']:errors.append('Script order mismatch: '+repr(scripts))
if styles!=m['stylesheet_order']:errors.append('Stylesheet order mismatch: '+repr(styles))
for p in m['script_order']+m['stylesheet_order']:
    if not (ROOT/p).is_file():errors.append('Missing entrypoint '+p)
for f in [ROOT/'index.html',*(ROOT/'src').rglob('*.js'),*(ROOT/'src').rglob('*.css')]:
    for path in re.findall(r'(?:\.\./\.\./)?assets/[\w./-]+\.(?:png|webp|jpg|gif|mp3|svg)',f.read_text(encoding='utf-8')):
        if path.removeprefix('../../') not in seen:errors.append(f'Unregistered {path} in {f.name}')
baseline_name=m.get('baseline','release/KVTM_R7_6_Original.html')
original=ROOT/baseline_name
baseline_note=''
if not original.is_file():
    errors.append('Missing original baseline '+baseline_name)
else:
    raw=original.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=m['baseline_sha256']:
        # Git for Windows may check the immutable LF baseline out as CRLF.
        # Compare canonical LF bytes without rewriting the working-tree file.
        normalized=raw.replace(b'\r\n',b'\n')
        if hashlib.sha256(normalized).hexdigest()==m['baseline_sha256']:
            baseline_note=' (working-tree CRLF normalized to LF for comparison; bytes unchanged)'
        else:
            errors.append('Original baseline checksum mismatch')
if errors:print('\n'.join(errors));sys.exit(1)
print(f"PASS: {len(seen)} files, {len(m['references'])} references, original SHA-256 verified{baseline_note}")