# SPDX-License-Identifier: GPL-3.0-only
"""Offline integration tests for the static channel and portable packs."""
import copy
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright
from build import build, payload, ROOT
from pack import recordings, wrap, words


def suite(page):
    page.set_default_timeout(7000)
    requests, errors = [], []
    index = json.loads((ROOT/'sankh-index.json').read_text())
    current = index['words']['version']
    dictionary = words(payload())
    baseline, entry = wrap('words', current, dictionary)
    assert baseline == (ROOT/'sankh-words.json').read_bytes() and entry == index['words']
    v = current + 1
    # The fixture is never written to the published dictionary.
    extra = copy.deepcopy(dictionary['terms'][0])
    extra.update(id=99001, en='fixture', ar='كلمة للاختبار', aliases='test-entry')
    extra['forms'] = [dict(extra['forms'][0], id=99001, concept=99001, form='testform')]
    dictionary['terms'].append(extra)
    newer, new_info = wrap('words', v, dictionary)
    test_index = dict(index, words=new_info, audio=None)
    fixture = {'sankh-index.json': json.dumps(test_index).encode(), 'sankh-words.json': newer}
    url = 'https://raw.githubusercontent.com/amreos/Open-Nubia/main/'
    origin = 'https://appassets.androidplatform.net/sankh/index.html'

    def intercept(route):
        r = route.request
        if r.url == origin:
            route.fulfill(content_type='text/html; charset=utf-8', body=(ROOT/'build/index.html').read_bytes())
        elif r.url.startswith(('blob:', 'data:')):
            route.continue_()
        else:
            requests.append(r.url)
            assert r.url.startswith(url) and r.method == 'GET' and not r.post_data
            name = r.url[len(url):]
            if name not in fixture:
                route.abort()
            else:
                route.fulfill(content_type='application/json', headers={'Access-Control-Allow-Origin': '*'},
                              body=fixture[name])

    page.route('**/*', intercept)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(origin)
    js, click = page.evaluate, page.click
    wait = lambda: page.wait_for_function("!!$('checkPacks') && !$('checkPacks').disabled")

    def select(blob):
        page.set_input_files('#packFile', {'name': 'bundle.json', 'mimeType': 'application/json', 'buffer': blob})
        wait()

    def install():
        click('#applyPack')
        wait()
        assert js('$("packState").textContent===D.packLabels.en.installed')

    def rejected(blob):
        select(blob)
        assert not page.locator('#applyPack').count()
        assert js('$("packState").textContent===D.packLabels.en.invalid')

    page.wait_for_selector('#begin')
    assert not requests
    click('#menu')
    click('#packsLink')
    rejected(b'{"format":')
    rejected(baseline.replace(b'ASJP',b'BAD!',1))
    malformed=copy.deepcopy(dictionary)
    malformed['terms'][0]['forms'][0]['language']='zzz'
    rejected(wrap('words',v,malformed)[0])
    select(baseline)
    assert not js('vocab(99001) !== undefined')
    install()
    select(baseline)
    assert js('$("packState").textContent===D.packLabels.en.old')
    click('#checkPacks')
    wait()
    assert requests == [url+'sankh-index.json']
    # Truncated delivery and a matching-length wrong pack must both leave v1 intact.
    for bad in (newer[:-12], newer.replace(b'ASJP', b'BAD!',1)):
        fixture['sankh-words.json'] = bad
        click('#get-words')
        wait()
        assert not js('!!$("applyPack") || !!vocab(99001)')
    fixture['sankh-words.json'] = newer
    click('#get-words')
    wait()
    install()
    click('[data-tab="0"]')
    page.fill('#q','test-entry')
    click('[data-save="99001"]')
    assert js('!!vocab(99001) && journey.saved.includes(99001)')
    page.reload()
    page.wait_for_selector('#begin')
    assert js('!!vocab(99001) && journey.saved.includes(99001)')
    js('go(14)')
    click('#prev-words')
    wait()
    assert not js('!!vocab(99001)')
    click('#bookmarks')
    assert not page.locator('article').count()
    js('go(14)')
    click('#prev-words')
    wait()
    assert js('!!vocab(99001) && journey.saved.includes(99001)')
    if shutil.which('ffmpeg'):
        # Generate local silence solely to exercise the media path. No external audio.
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            f = dictionary['terms'][0]['forms'][0]
            spec = dict(formId=f['id'], language=f['language'], form=f['form'], credit='Fixture',
                        source='https://example.org/test', consent=True, license='CC0-1.0')
            (root/'recordings.json').write_text(json.dumps([spec]))
            subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','anullsrc=r=24000:cl=mono',
                            '-t','0.40',str(root/f"form-{f['id']}.mp3")], check=True)
            rows=recordings(dictionary,root)
        rejected(wrap('audio',1,[dict(rows[0],voice='A'*800)])[0])
        bad=[dict(rows[0],form='wrong target')]
        select(wrap('audio',1,bad)[0])
        assert js('$("packState").textContent===D.packLabels.en.needsWords')
        audio, info=wrap('audio',1,rows)
        fixture['sankh-index.json']=json.dumps(dict(test_index,audio=info)).encode()
        fixture['sankh-audio.json']=audio
        click('#checkPacks')
        wait()
        click('#get-audio')
        wait()
        install()
        assert js('!!vocab(99001)')
        js('lookup(1)')
        js('window.started=0;const Original=window.Audio;window.Audio=class extends Original{constructor(){super();this.onplaying=()=>window.started++}};true')
        page.locator('.chip .sample').first.click()
        page.wait_for_function('window.started===1 && !stopCurrent')
        js('go(14)')
        page.reload()
        page.wait_for_selector('#begin')
        assert js('updates.hasForm(vocab(1).forms[0])')
        js('go(14)')
        click('#reset-audio')
        wait()
        assert js('!updates.hasForm(vocab(1).forms[0]) && !!vocab(99001)')
    fixture.clear()
    click('#checkPacks')
    wait()
    assert js('!!vocab(99001) && $("packState").textContent===D.packLabels.en.network')
    page.check('#dailyCheck')
    before=len(requests)
    js("localStorage.removeItem('sankh:lastCheck')")
    fixture['sankh-index.json']=json.dumps(test_index).encode()
    page.reload()
    page.wait_for_function("!!localStorage.getItem('sankh:lastCheck')")
    assert len(requests)==before+1 and requests[-1]==url+'sankh-index.json'
    page.reload()
    page.wait_for_selector('#begin')
    assert len(requests)==before+1 and not errors, errors
    print("Portable packs, channel, interrupted delivery, rollback, audio targets and opt-in checks passed")


if __name__ == '__main__':
    build()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        suite(browser.new_page(locale='en-US',viewport={'width':390,'height':840}))
        browser.close()
