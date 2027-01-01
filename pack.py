# SPDX-License-Identifier: GPL-3.0-only
"""Build reproducible, data-only Sankh updates. Nothing is uploaded."""
import argparse
import base64
from hashlib import sha256
import json
from pathlib import Path
from build import ROOT, payload, speech_pack

INDEX = 'sankh-index.json'
LIMIT = {'words': 6 * 1024**2, 'audio': 24 * 1024**2}


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False)


def wrap(kind, version, content):
    if not 1 <= version <= 2147483647:
        raise ValueError('Use a positive version number')
    body = compact(content)
    checksum = sha256(f'sankh/1:{kind}:{version}\n{body}'.encode()).hexdigest()
    packed = (compact(dict(format='sankh/1', kind=kind, version=version,
                           digest=checksum, body=body)) + '\n').encode()
    if len(packed) > LIMIT[kind]:
        raise ValueError('Pack too large')
    return packed, dict(version=version, digest=checksum, bytes=len(packed))


def words(db):
    # The existing CC BY pack remains compatible with 0.4.x. Keep the separately
    # attributed classroom supplement out of the shared v1 interchange format.
    db = dict(db, terms=[dict(t, forms=[f for f in t['forms'] if f['source'] not in ('sai', 'matt')])
                         for t in db['terms'] if not 2001 <= t['id'] <= 2020])
    sources = {f['source'] for t in db['terms'] for f in t['forms']}
    by_id = {str(t['id']): t for t in db['terms']}
    for key, aliases in json.loads((ROOT/'search-aliases.json').read_text('utf-8')).items():
        t = by_id[key]
        t['aliases'] = ' '.join(dict.fromkeys((t['aliases']+' '+aliases).split()))
    return dict(terms=db['terms'], sources={k: db['sources'][k] for k in sorted(sources)})


def mp3(file):
    raw = file.read_bytes()
    if not 512 <= len(raw) <= 1_500_000:
        raise ValueError('Invalid audio size')
    return base64.b64encode(raw).decode('ascii')


def study(db, folder):
    # Validate the existing personal MP3 index, timestamps and file checksums.
    speech_pack(db, folder, None)
    media = {m['id']: m for m in db['media']}
    return [dict(cue=q['id'], fingerprint=q['clip_sha256'],
                 credit='ALMA · '+(q.get('credit') or media[q['media']]['credit']),
                 license='private', voice=mp3(folder/f"voice-{q['id']:03}.mp3"),
                 context=mp3(folder/f"context-{q['id']:03}.mp3")) for q in db['cues']]


def recordings(db, folder):
    forms = {f['id']: f for t in db['terms'] for f in t['forms']}
    rows = json.loads((folder/'recordings.json').read_text('utf-8'))
    output, used = [], set()
    for r in rows:
        n = r['formId']
        f = forms[n]
        if n in used or r['consent'] is not True or r['license'] not in ('CC0-1.0','CC-BY-4.0'):
            raise ValueError('Each recording needs a unique ID, permission and supported rights')
        if not r['credit'].strip() or not r['source'].startswith('https://'):
            raise ValueError('Supply approved attribution and public provenance')
        if (r['language'], r['form']) != (f['language'], f['form']):
            raise ValueError('Incorrect recording target')
        used.add(n)
        output.append(dict(formId=n, language=f['language'], form=f['form'], concept=f['concept'],
                           credit=r['credit'], license=r['license'], source=r['source'],
                           voice=mp3(folder/f"form-{n}.mp3")))
    if not 1 <= len(output) <= 1500:
        raise ValueError('Supply 1–1500 recordings')
    return output


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('kind', choices=['words','audio','study'])
    p.add_argument('version', type=int)
    p.add_argument('--folder', type=Path)
    p.add_argument('--out', type=Path, default=ROOT)
    args = p.parse_args()
    local = args.kind == 'study'
    out = args.out.resolve()
    if args.kind != 'words' and not args.folder:
        p.error('Audio requires a local --folder')
    if local and (out == ROOT or ROOT in out.parents):
        p.error('Personal study packs must be written outside the repository')
    db = payload()
    content = {'study': lambda: study(db, args.folder),
               'words': lambda: words(db),
               'audio': lambda: recordings(db, args.folder)}[args.kind]()
    kind = 'audio' if local else args.kind
    packed, entry = wrap(kind, args.version, content)
    out.mkdir(exist_ok=True, parents=True)
    if local:
        dest = out/'Sankh_Nobiin_72_Private.json'
        dest.write_bytes(packed)
    else:
        dest = out/f'sankh-{kind}.json'
        path = out/INDEX
        catalog = json.loads(path.read_text('utf-8')) if path.exists() else dict(
            format='sankh/1', words=None, audio=None)
        prev = catalog[kind]
        if prev and prev != entry and prev['version'] >= args.version:
            p.error('Increment the version when changing content')
        catalog[kind] = entry
        dest.write_bytes(packed)
        path.write_text(json.dumps(catalog, indent=2)+'\n', encoding='utf-8')
    print(dest.name, entry)


if __name__ == '__main__':
    main()
