# SPDX-License-Identifier: GPL-3.0-only
"""Use disposable contexts, synthetic WAV silence and the file picker. No network."""
import os, io, wave, json
from playwright.sync_api import sync_playwright
from build import build, ROOT

def check(browser):
    errors=[];requests=[]
    def window():
        ctx=browser.new_context(locale="en-US",viewport={"width":375,"height":812})
        page=ctx.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror",lambda err:errors.append(str(err)))
        page.on("request",lambda r:requests.append(r.url) if r.url.startswith("http") else None)
        page.goto((ROOT/'build/index.html').as_uri())
        page.wait_for_selector('#begin')
        return page
    def studio(page):
        page.evaluate('go(21)')
        assert page.locator('#rec').count()==0
        page.click("#grown")
        page.fill("#checkValue",page.evaluate('''()=>String($("parentCheck").querySelector("bdi").textContent.match(/\\d+/g).map(Number).reduce((a,b)=>a*b))'''))
        page.click('#parentCheck button')
        page.wait_for_selector('#rec')
    p=window(); js=p.evaluate
    for i in range(3):
        js('i=>go(17,i)',i)
        assert js('cardsFor(currentTrack).every(ids=>ids.every(id=>formFor(nile[currentTrack],id)?.form))')
        js('studyUnit(0);quizUnit(0,0,0)')
        for id in (19,75,77):
            p.click('[data-id="%d"]'%id)
            p.click('#result button')
    assert js("courseState.done.length===3 && journey.stars===9 && dueKeys().length===0")
    js("recordAnswer('xnz',75,false);go(18)")
    assert js("dueKeys().length===1")
    p.click('#extra button.wide');p.click('#knew')
    assert js("dueKeys().length===0")
    p.reload();p.wait_for_selector('#begin')
    assert js('courseState.done.length===3')
    for w in [320,390,980]:
        p.set_viewport_size({'width':w,'height':846})
        bad=js('''()=>{let bad=[];for(const code in D.ui){setUI(code);for(const n of [16,17,18,19,20,21,22,23,24]){
        go(n);if(document.documentElement.scrollWidth>innerWidth+1||document.body.innerText.includes("undefined"))bad.push([code,n,document.documentElement.scrollWidth])}}return bad}''')
        assert not bad, (w,bad)
    p.set_viewport_size({"width":390,"height":844});js("setUI('en')")
    studio(p)
    p.fill('#entryform','<i>test</i>')
    p.fill('#entrymeaning','example')
    with io.BytesIO() as buf:
        with wave.open(buf,'wb') as wav:
            wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(16000);wav.writeframes(bytes(32000))
        data=buf.getvalue()
    p.check("#consent")
    p.set_input_files('#voiceFile',dict(name="example.wav",mimeType="audio/wav",buffer=data))
    p.wait_for_selector('#myAudio audio')
    p.click('#saveLocal');p.click('#shelf summary')
    assert p.locator('#shelf i').count()==0
    p.check('#shelf input')
    with p.expect_download() as download:p.click('#shelf button:first-child')
    payload=download.value.path().read_bytes()
    assert len(payload)>42000
    q=window();studio(q)
    def receive(raw):
        q.set_input_files('#receive',dict(name='Sankh.json',mimeType='application/json',buffer=raw))
    receive(payload);q.click('#shelf summary')
    q.wait_for_selector('#shelf audio')
    assert q.evaluate('''async()=> (await localOp("get",(await localOp("getAllKeys"))[0])).status''')=='pending'
    receive(payload)
    q.wait_for_function('$("toast").textContent===m().duplicate')
    broken=json.loads(payload);broken["item"]["audio"]="ABCD"
    receive(json.dumps(broken).encode())
    q.wait_for_function('$("toast").textContent===m().invalid')
    assert q.evaluate('(async()=> (await localOp("getAllKeys")).length)()')==1
    q.check('#shelf input');q.click('#shelf button:first-child')
    q.wait_for_function('$("shelf").textContent.includes(m().reviewed)')
    q.click('#shelf summary')
    q.click('#shelf button:last-child');q.click('#shelf button:last-child')
    q.wait_for_function('$("shelf").textContent.includes(m().empty)')
    js('go(23)');assert not js('adult')
    assert not errors,errors[:6]
    assert not requests,requests[:3]
    print("Three paths, spaced reviews, 945 new layout checks, gated audio, two offline contexts, pending review, rejection, deletion OK")
if __name__=="__main__":
    build()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        check(browser)
        browser.close()
