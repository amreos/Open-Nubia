# SPDX-License-Identifier: GPL-3.0-only
"""Build the offline, single-file web app using only Python's standard library."""
from pathlib import Path
import base64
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
    assert len(db["ui"]) == 12
    for loc in db["ui"].values():
        assert set(loc) == set(db["ui"]["en"]) and all(loc.values())
        assert len(loc["topics"]) == 10 and len(loc["tabs"]) == 7
        assert len(loc["chapters"]) == 8
    ids = {t['id'] for t in db['terms']}
    assert len(ids) == len(db['terms'])
    for term in db["terms"]:
        assert term["forms"] and term["category"] in db['ui']['ar']['topics']
        for form in term["forms"]:
            assert form["concept"] == term["id"]
            assert form["language"] in db["languages"]
            assert db['sources'][form['source']]['rights'] == db['meta']['license']
    audio = {m["id"]: m for m in db["media"] if m["kind"] == "WAV"}
    for c in db['cues']:
        assert c["concept"] is None or c["concept"] in ids
        assert 0 <= c['start_s'] < c['end_s'] <= audio[c['media']]['duration']
    assert all(x["url"].startswith("https://") for x in [*db['sources'].values(), *db['media']])
    return db


def clip_table(db):
    # Only the locations and byte offsets are bundled, never the voice data.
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


def build():
    db = payload()
    page = read('template.html')
    logo = base64.b64encode((ROOT/'logo.png').read_bytes()).decode()
    css = read("style.css") + "\n" + read("journey.css")
    for asset in ("river.webp", "NotoKufiArabic-Bold.woff2", "NotoSansArabic-Regular.woff2",
                  "NotoSansArabic-Bold.woff2", "NotoSans-Regular.woff2"):
        mime = "image/webp" if asset.endswith(".webp") else "font/woff2"
        encoded = base64.b64encode((ROOT/asset).read_bytes()).decode()
        assert asset in css
        css = css.replace(asset, "data:" + mime + ";base64," + encoded)
    blocks = {
        "__LOGO__": "data:image/png;base64," + logo,
        "<!--STYLE-->": "<style>" + css + "</style>",
        "<!--DEDICATION-->": html.escape(read("DEDICATION.txt").strip()),
        "<!--SCRIPTS-->": "<script>" + read("app.js") + "\n" + read("journey.js") + "</script>",
        "__DATA__": json.dumps(db, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    }
    for marker, value in blocks.items():
        assert marker in page, marker
        page = page.replace(marker, value)
    (ROOT/'build').mkdir(exist_ok=True)
    (ROOT/'build/clips.tsv').write_text(''.join(clip_table(db)), encoding='utf-8')
    (ROOT/'build/index.html').write_text(page, encoding='utf-8')
    print("Sankh", len(db['terms']), "concepts,", sum(len(t['forms']) for t in db['terms']), "attestations")


if __name__ == "__main__":
    build()
