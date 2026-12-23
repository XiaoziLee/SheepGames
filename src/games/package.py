"""Make portable, self-contained releases and verify their contents from disk."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from hashlib import sha256
from html.parser import HTMLParser
import json, base64, gzip, sys
root=Path(__file__).resolve().parents[2]
out=root/'发行'/'羊羊运动会'
people=root/'角色'
prefix='羊羊运动会'
def pack(path, entries):
    staging=path.with_suffix('.zip.tmp')
    with ZipFile(staging,'w',ZIP_DEFLATED,compresslevel=6) as archive:
        for label,src in entries.items():
            assert src.is_file() and src.stat().st_size,src
            archive.write(src, path.stem+'/'+label,compress_type=ZIP_STORED if src.suffix=='.blend' else ZIP_DEFLATED)
    with ZipFile(staging) as archive:
        assert len(archive.namelist())==len(entries)
        for label,src in entries.items():
            payload=archive.read(path.stem+'/'+label)
            assert sha256(payload).digest()==sha256(src.read_bytes()).digest(),src
    staging.replace(path)
    print('PASS',path.name,len(entries),'files',round(path.stat().st_size/1048576,1),'MiB')
class Local(HTMLParser):
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k in ('href','src') and v:assert v.startswith(('data:','#')),v[:120]
html=(out/'index.html').read_text()
Local().feed(html)
embedded=json.loads(html.split('<script id="models" type="application/json">')[1].split('</script>')[0])
assert len(embedded)==50
book=people/'赛会新选手'
game={k:out/k for k in ['index.html','玩法说明.txt']}
assert len({p['key'] for p in embedded})==len(embedded)
assert len({p['name'] for p in embedded})==len(embedded)
logo=(root/'docs/brand/sheep-games.png').read_bytes()
assert 'data:image/png;base64,'+base64.b64encode(logo).decode() in html
if '--game-only' in sys.argv:
    # The public checkout only needs the lightweight game assets.
    for i,p in enumerate(embedded):
        folder=people if i<4 else people/'羊村四人组' if i<8 else book
        src=folder/'轻量模型'/(p['name']+'.glb')
        raw=src.read_bytes()
        assert gzip.decompress(base64.b64decode(p['gzip']))==raw,src
        assert raw[:4]==b'glTF' and int.from_bytes(raw[8:12],'little')==len(raw)
        meta=json.loads(raw[20:20+int.from_bytes(raw[12:16],'little')])
        assert len(meta['skins'])==1 and len(meta['animations'])==33,src
        assert p['special'] in {a['name'] for a in meta['animations']},src
        assert not any(r.get('uri') for r in meta['buffers']+meta.get('images',[]))
    print('PASS embedded title and 50 local GLBs, 33 animations each')
    pack(root/(prefix+'-50人试玩.zip'),game)
    sys.exit(0)
library=json.loads((book/'动作索引.json').read_text())
assert len(library['players'])==len(embedded)
models={'模型说明.txt':root/'src/games/模型说明.txt'}
def include(file):
    src=file.resolve()
    models[src.relative_to(root).as_posix()]=src
def gltf(src,actor):
    raw=src.read_bytes()
    assert raw[:4]==b'glTF' and int.from_bytes(raw[8:12],'little')==len(raw)
    meta=json.loads(raw[20:20+int.from_bytes(raw[12:16],'little')])
    assert not any(r.get('uri') for r in meta['buffers']+meta.get('images',[]))
    assert len(meta['skins'])==1 and len(meta['animations'])==33
    clips={a['name']:a for a in meta['animations']}
    for item in actor['clips']:
        a=clips[item['id']]
        ends=[meta['accessors'][s['input']]['max'][0] for s in a['samplers']]
        assert a['channels'] and abs(max(ends)-item['durationSeconds'])<1e-5,(src,item)
    return [meta['nodes'][j]['name'] for j in meta['skins'][0]['joints']]
for f in [*game.values(),book/'index.html',book/'动作索引.json']:include(f)
trio={}
for i,(p,a) in enumerate(zip(embedded,library['players'])):
    assert p['name']==a['name'] and p['key']==a['key'] and p['special']==a['clips'][2]['id']
    assert len(a['clips'])==33 and len(a['live'])==7
    files={k:book/v for k,v in a['refs'].items()}
    assert files['lite'].read_bytes()==gzip.decompress(base64.b64decode(p['gzip']))
    assert gltf(files['lite'],a)==gltf(files['glb'],a)
    for key,src in files.items():
        include(src)
        if 8<=i<=10:trio[a['name']+'/'+('轻量/' if key=='lite' else '')+src.name]=src
assert len(trio)==12
print('PASS 50 embedded GLBs match the files, 100 skeletons with 33 clips each',flush=True)
pack(root/(prefix+'-50人试玩.zip'),game)
pack(people/'山羊与羚羊-三人模型.zip',trio)
pack(people/(prefix+'-50人动作模型.zip'),models)
