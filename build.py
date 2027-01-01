# SPDX-License-Identifier: GPL-3.0-only
"""Build the offline, single-file web app using only Python's standard library."""
from pathlib import Path
import argparse
import base64
import hashlib
import html
import json

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


def data(name):
    return json.loads(read(name + '.json'))


def payload():
    db = {**data("dictionary"), **data("listening"), **data("references"),
          "proverbs": data("proverbs"), "ui": data("locales")}
    db["more"] = data("more-labels")
    assert db["more"].keys() == db["ui"].keys()
    assert all(v.keys() == db["more"]["en"].keys() and all(v.values()) for v in db["more"].values())
    db["privacy"] = read("PRIVACY.md").strip()
    db["packLabels"] = data("pack-labels")
    assert db["packLabels"].keys() == db["ui"].keys()
    assert all(v.keys() == db["packLabels"]["en"].keys() and all(v.values()) for v in db["packLabels"].values())
    assert len(db["ui"]) == 35
    for loc in db["ui"].values():
        assert set(loc) == set(db["ui"]["en"]) and all(loc.values())
        assert len(loc["topics"]) == 13 and len(loc["tabs"]) == 7
        assert len(loc["chapters"]) == 8
    ids = {t['id'] for t in db['terms']}
    assert len(ids) == len(db['terms'])
    for term in db["terms"]:
        assert term["forms"] and term["category"] in db['ui']['ar']['topics']
        for form in term["forms"]:
            assert form["concept"] == term["id"]
            assert form["language"] in db["languages"]
            assert db['sources'][form['source']]['rights'] == db['meta']['license'] or form['source'] in ('sai','matt')
    audio = {m["id"]: m for m in db["media"] if m["kind"] == "WAV"}
    for c in db['cues']:
        assert c["concept"] is None or c["concept"] in ids
        assert 0 <= c['start_s'] < c['end_s'] <= audio[c['media']]['duration']
    assert all(x["url"].startswith("https://") for x in [*db['sources'].values(), *db['media']])
    return db


def clip_table(db):
    # Timed remote ranges are only used when there is no built-in audio pack.
    sources = {m['id']: m for m in db['media'] if m['kind'] == 'WAV'}
    for q in db['cues']:
        m = sources[q['media']]
        fmt = m['pcm']
        start, end = q['clip']
        assert q['start_s'] <= start < end <= q['end_s']
        assert 0.35 <= end-start <= 8 and len(q['clip_sha256']) == 64
        assert fmt['channels'] in (1, 2) and fmt['rate'] == 44100
        assert m['url'].startswith('https://alma.nyc3.cdn.digitaloceanspaces.com/assets/uploads/')
        a, b = [fmt['offset'] + round(t * fmt['rate']) * fmt['channels'] * 2 for t in (start, end)]
        assert 0 < a < b <= m['bytes']
        yield f"{q['id']}\t{a}\t{b-1}\t{m['bytes']}\t{m['url']}\n"


def speech_pack(db, folder, assets):
    """Optional externally supplied speech. Never fetch audio in a build."""
    rows = json.loads((folder/'index.json').read_text(encoding='utf-8'))
    cues = {q['id']: q for q in db['cues']}
    if len(rows) != len(cues) or {r['id'] for r in rows} != set(cues):
        raise ValueError('The pack must cover every cue exactly once')
    db['speech'] = 'assets' if assets else 'inline'
    if assets:
        (assets/'nobiin').mkdir(parents=True, exist_ok=True)
    embedded = []
    for row in rows:
        cue = cues[row['id']]
        if row['pcm_sha256'] != cue['clip_sha256'] or (
                row['from'], row['to'], row['context_from'], row['context_to']) != (
                *cue['clip'], cue['start_s'], cue['end_s']):
            raise ValueError(f"Audio index mismatch for cue {cue['id']}")
        for kind in ('voice', 'context'):
            tag = f"{kind}-{cue['id']:03d}"
            raw = (folder/(tag+'.mp3')).read_bytes()
            if not (1024 < len(raw) <= 1_500_000) or (
                    hashlib.sha256(raw).hexdigest() != row[kind+'_sha256']):
                raise ValueError(f'Invalid file for {tag}')
            if assets:
                (assets/'nobiin'/(tag+'.mp3')).write_bytes(raw)
            else:
                content = base64.b64encode(raw).decode('ascii')
                embedded.append(f'<script type="audio/mpeg" id="{tag}">{content}</script>')
    return '\n'.join(embedded)


def build(audio=None, assets=None):
    db = payload()
    speech = speech_pack(db, audio, assets) if audio else ''
    page = read('template.html')
    logo = base64.b64encode((ROOT/'logo.png').read_bytes()).decode()
    css = read("style.css") + "\n" + read("journey.css") + "\n" + read("more.css")
    for asset in ("coptic.woff2", "river.webp", "NotoKufiArabic-Bold.woff2", "NotoSansArabic-Regular.woff2",
                  "NotoSansArabic-Bold.woff2", "NotoSans-Regular.woff2"):
        mime = "image/webp" if asset.endswith(".webp") else "font/woff2"
        encoded = base64.b64encode((ROOT/asset).read_bytes()).decode()
        assert asset in css
        css = css.replace(asset, "data:" + mime + ";base64," + encoded)
    blocks = {
        "__LOGO__": "data:image/png;base64," + logo,
        "<!--STYLE-->": "<style>" + css + "</style>",
        "<!--DEDICATION-->": html.escape(read("DEDICATION.txt").strip()),
        "<!--SCRIPTS-->": speech + "<script>" + read("app.js") + "\n" + read("updates.js") + "\n" + read("journey.js") + "\n" + read("more.js") + "\n" + read("studio.js") + "</script>",
        "__DATA__": json.dumps(db, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    }
    for marker, value in blocks.items():
        assert marker in page, marker
        page = page.replace(marker, value)
    dest = assets or ROOT/'build'
    dest.mkdir(parents=True, exist_ok=True)
    if not audio:
        (dest/'clips.tsv').write_text(''.join(clip_table(db)), encoding='utf-8')
    filename = 'offline.html' if audio and not assets else 'index.html'
    (dest/filename).write_text(page, encoding='utf-8')
    print('Audio:', db.get('speech', 'external'))
    print("Sankh", len(db['terms']), "concepts,", sum(len(t['forms']) for t in db['terms']), "attestations")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--audio', type=Path, help='Local MP3 directory and verified index.json')
    parser.add_argument('--assets', type=Path, help='Write a fresh Android assets directory')
    args = parser.parse_args()
    build(args.audio, args.assets)
