"""Validate the self-contained game and package it for offline play."""
import base64
import gzip
import json
import sys
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[2]
game = root / 'dist' / 'SheepGames'
assets = root / 'assets' / 'athletes'
output = game.parent / ('SheepGames-Impact.zip' if '--preview' in sys.argv else 'SheepGames-50.zip')


class Local(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('href', 'src') and value:
                assert value.startswith(('data:', '#')), value[:120]


def verify_game():
    html = (game / 'index.html').read_text(encoding='utf-8')
    Local().feed(html)
    intro = html.split('<script id="audioBank"', 1)[0]
    for size in ('wide', 'tall'):
        cover = (root / 'assets/stadium' / (size + '.webp')).read_bytes()
        assert 'data:image/webp;base64,' + base64.b64encode(cover).decode() in intro
    logo = (root / 'docs/brand/sheep-games.png').read_bytes()
    assert 'data:image/png;base64,' + base64.b64encode(logo).decode() in html
    audio = json.loads(html.split('<script id="audioBank" type="application/json">')[1].split('</script>')[0])
    assert set(audio) == {'stadium.mp3', 'contact.wav'}
    for name, encoded in audio.items():
        assert base64.b64decode(encoded, validate=True) == (root / 'assets/audio' / name).read_bytes()
    assert (game / 'controls.txt').read_bytes() == (root / 'docs/controls.txt').read_bytes()
    models = json.loads((assets / 'manifest.json').read_text(encoding='utf-8'))
    embedded = json.loads(html.split('<script id="models" type="application/json">')[1].split('</script>')[0])
    assert len(embedded) == len(models) == len(set(models.values())) == 50
    assert {p['key'] for p in embedded} == set(models)
    assert len({p['name'] for p in embedded}) == len(embedded)
    for p in embedded:
        src = assets / models[p['key']]
        raw = src.read_bytes()
        assert gzip.decompress(base64.b64decode(p['gzip'])) == raw, src
        assert raw[:4] == b'glTF' and int.from_bytes(raw[8:12], 'little') == len(raw)
        meta = json.loads(raw[20:20 + int.from_bytes(raw[12:16], 'little')])
        assert len(meta['skins']) == 1 and len(meta['animations']) == 33, src
        assert p['special'] in {a['name'] for a in meta['animations']}, src
        assert not any(r.get('uri') for r in meta['buffers'] + meta.get('images', []))
    print('PASS embedded title, stadium views, music, contact sounds and 50 local GLBs with 33 animations each')


def pack():
    staging = output.with_suffix('.zip.tmp')
    files = [game / 'index.html', game / 'controls.txt']
    entries = {src.relative_to(game.parent).as_posix(): src for src in files}
    with ZipFile(staging, 'w', ZIP_DEFLATED, compresslevel=6) as archive:
        for name, src in entries.items():
            assert name.isascii() and src.stat().st_size, name
            archive.write(src, name)
    with ZipFile(staging) as archive:
        assert archive.namelist() == list(entries) and archive.testzip() is None
        for name, src in entries.items():
            assert archive.read(name) == src.read_bytes(), name
    staging.replace(output)
    print('PASS', output.name, output.stat().st_size, 'bytes', sha256(output.read_bytes()).hexdigest())


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run Python without -O to enable release checks')
    verify_game()
    pack()
