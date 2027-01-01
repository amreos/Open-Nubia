# SPDX-License-Identifier: GPL-3.0-only
"""Optional browser tests. No archive access or Android device required."""
from os import getenv
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import build, read


def test(page):
    page.set_default_timeout(4000)
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: requests.append(req.url) if req.url.startswith("http") else None)
    page.goto((Path(__file__).resolve().parent/'build/index.html').as_uri())
    page.wait_for_selector("#begin")
    js = page.evaluate
    click = page.click
    assert js('ui==="ar" && tab===7 && document.dir==="rtl"')
    click('#menu')
    click('#privacyLink')
    assert page.locator('#privacyPolicy article').count() == 2
    assert 'amreozw@gmail.com' in page.locator('#privacyPolicy').inner_text()
    click('.backlink')
    click('#menu')
    click('#ded')
    assert page.locator('#letter').text_content().strip() == read('DEDICATION.txt').strip()
    click('#dismiss')
    click('#begin')
    click('.flash .pin')
    click('.classroom .textlink')
    assert js('tab===0 && document.querySelector("article h3").innerText.includes("سمكة")')
    click('.backlink')
    assert js('tab===10 && document.querySelector(".pin").getAttribute("aria-pressed")==="true"')
    click('#advance')
    page.reload()
    click('#begin')
    assert js('journey.step===1 && document.querySelector(".lessonword").textContent==="aman"')
    click('#advance')
    click('#advance')
    click('[data-answer="19"]')
    page.reload()
    click('#begin')
    assert js('journey.stars===1 && document.querySelectorAll(".pick:disabled").length===3')
    click('#advance')
    click('[data-answer="19"]')
    click('#advance')
    click('[data-answer="77"]')
    click('#advance')
    assert js('journey.stars===2 && journey.errors[0]==="fia:75" && journey.done.length===1')
    click('.finished > .textlink')
    click('#reviewBody [data-id="75"]')
    click('#continueReview')
    assert js('!journey.errors.length && journey.stars===3')
    for i in range(1, 8):
        click('#home')
        click('#begin')
        assert js('journey.index') == i
        js('''() => {
          for (const id of lessons[journey.index]) {
            if(document.querySelector(".lessonword").textContent!==formOf(id).form) throw Error("wrong card");
            $("advance").click();
          }
          for (const id of lessons[journey.index]) {
            document.querySelector('[data-answer="'+id+'"]').click();
            $("advance").click();
          }
        }''')
        assert js('document.querySelectorAll(".won").length===3')
    page.reload()
    page.wait_for_selector('#begin')
    assert js('journey.done.length===8 && journey.stars===24 && journey.saved.length===1')
    click('#bookmarks')
    click('#extra article .pin')
    assert js('journey.saved.length===0 && !document.querySelector("article")')
    click('#home')
    click('.homeSearch')
    page.fill('#q', 'aman')
    assert 'ماء' in page.locator('#list h3').first.inner_text()
    click('#clear')
    assert js('$("q").value===""')
    click('[data-tab="8"]')
    assert js('document.querySelectorAll(".sample").length===2')
    js('go(8,71)')
    click('.instructor .between .textlink:last-child')
    assert js('journey.teacher===0')
    click('[data-tab="5"]')
    click('#start')
    click('.option:first-of-type')
    click('#next')
    click('#stop')
    click('.lane[onclick="go(9)"]')
    for code in js('Object.keys(langs)'):
        page.select_option('#matchLang', code)
        js('''() => {
          const cards=[...document.querySelectorAll('[data-side="0"]')];
          if(cards.length!==4)throw Error("four pairs required");
          for(const card of cards) {
            card.click();
            document.querySelector('[data-side="1"][data-match="'+card.dataset.match+'"]').click()
          }
          if(!$("another"))throw Error("board does not finish");
        }''')
    click('#menu')
    page.select_option('#ui', 'en')
    page.reload()
    page.wait_for_selector('#begin')
    assert js('document.dir==="ltr" && ui==="en" && journey.stars>=72')
    js('localStorage.clear()')
    page.reload()
    page.wait_for_selector('#begin')
    js('document.fonts.ready')
    for width in (320, 390, 1024):
        page.set_viewport_size({"width":width, "height":824})
        failures = js('''() => {
          const errors=[];
          for(const code of Object.keys(D.ui)){
            go(7);setUI(code);
            for(const n of [7,0,8,5,1,2,3,4,6,9,10,11,12,13,14,15]){
              go(n);
              if(document.documentElement.scrollWidth>innerWidth+1 || document.body.innerText.includes("undefined"))
                errors.push([code,n,document.documentElement.scrollWidth]);
            }
          }
          return errors
        }''')
        assert not failures, (width, failures)
    assert not requests, requests
    assert not errors, errors
    print("8 lessons, 12 matching boards, save/resume/review, 1680 layout checks passed offline")


if __name__ == "__main__":
    build()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=getenv("CHROMIUM_PATH"))
        test(browser.new_page(locale="ar-EG", viewport={"width":390, "height":844}))
        browser.close()
