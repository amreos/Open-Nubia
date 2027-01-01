# SPDX-License-Identifier: GPL-3.0-only
from build import data, payload, read


def main():
    db = payload()
    forms = [f for t in db['terms'] for f in t['forms']]
    assert len(db['terms']) == 158 and len(forms) == 866
    assert len({f['id'] for f in forms}) == len(forms)
    assert len({f['source'] for f in forms}) == 23
    assert set(db['labels']) == set(db['languages'])
    assert len(db['labels']) == 12
    expected = dict(fia=91, xnz=54, dgl=138, mei=75, dil=61, ghl=77,
                    kdu=60, kko=40, wll=38, drb=16, brk=31, onw=32)
    for code, count in expected.items():
        assert len({f['concept'] for f in forms if f['language'] == code}) == count
    assert len(db['cues']) == 72
    assert len({c['media'] for c in db['cues']}) == 16
    assert len({q['id'] for q in db['cues']}) == len(db['cues'])
    assert sum(m['kind'] == 'WAV' for m in db['media']) == 16
    assert sum(m['kind'] == 'YouTube' for m in db['media']) == 14
    assert [p['number'] for p in db['proverbs']] == list(range(1, 501))
    assert all(line in read('README.md') for line in read('DEDICATION.txt').splitlines())
    listing = data("store-listing")
    assert set(listing) == set(db["ui"])
    for text in listing.values():
        assert len(text["title"]) <= 30 and len(text["short"]) <= 80
        assert len(text["description"]) <= 4000
    print("Release checks passed")


if __name__ == "__main__":
    main()
