# SPDX-License-Identifier: GPL-3.0-only
"""Create a portable, crawlable edition of the Open Nubia application."""
import argparse
from html import escape as esc
from pathlib import Path
import re
from shutil import copyfile
from urllib.parse import urlparse
from build import ROOT, build, payload

def make(base=None):
    if base:
        u=urlparse(base)
        if u.scheme!='https' or not u.hostname or u.query or u.fragment or u.username or u.password:
            raise ValueError("Expected a public HTTPS site root")
        base=base.rstrip('/')+'/'
    build()
    db=payload()
    dest=ROOT/'build/site'
    dest.mkdir(parents=True,exist_ok=True)
    for name in ['logo.png','river.webp','PRIVACY.md','COPTIC-LICENSE.txt','FONT-LICENSE.txt','LICENSE','README.md','references.json']:
        copyfile(ROOT/name,dest/name)
    copyfile(ROOT/'build/index.html',dest/'learn.html')
    pages=[]
    def href(url,title):
        return '<a href="'+esc(url)+'">'+esc(str(title))+'</a>'
    def write(name,title,summary,main):
        canonical='<link rel="canonical" href="'+esc(base+name)+'">' if base else ''
        pages.append(name)
        (dest/name).write_text('''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<link rel="icon" href="logo.png"><link rel="stylesheet" href="sankh.css">'''+canonical+
          '<title>'+esc(title)+'</title><meta name="description" content="'+esc(summary)+'"></head><body>'+
          '<header><a href="index.html"><img width="38" height="38" src="logo.png" alt=""> سانخ · Sankh</a>'+
          '<a href="learn.html">ابدأ التعلّم · Learn</a></header><main>'+main+
          '</main><footer>Open Nubia · '+href("PRIVACY.md","الخصوصية · Privacy")+' · '+href("https://github.com/amreos/Open-Nubia","GitHub")+
          ' · '+href("references.json","المصادر · Credits")+'</footer></body></html>',encoding="utf-8")
    (dest/'sankh.css').write_text('''*{box-sizing:border-box}body{color:#12413e;background:#faf8f1;font:17px/1.7 system-ui,sans-serif;max-width:1050px;margin:auto;padding:0 16px;overflow-wrap:anywhere}header,footer,nav{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:18px 0}a{color:#08695d;font-weight:650;text-underline-offset:4px}header a{display:flex;align-items:center;gap:10px;text-decoration:none}header a+a{background:#0d665d;color:white;padding:10px 18px;border-radius:16px}h1{line-height:1.35}h2{font-size:20px;margin:0}section,article,input{display:block;background:white;padding:18px;margin:12px 0;border-radius:18px;border:1px solid #d7e3db}section{padding:22px;background:#114544;color:#fff}section a{color:#ffdc95}section h1{margin:0 0 12px 0}.mast{background:linear-gradient(270deg,#0b383dfc 5%,#103e41da 48%,#183c3722 100%),url(river.webp) center/cover;min-height:200px;display:grid;align-content:center}.mast p{max-width:65%}input{width:100%;font:inherit;padding:14px}#grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(232px,100%),1fr));gap:12px}#grid a{background:white;border:1px solid #d7e3db;border-radius:15px;padding:14px 18px;text-decoration:none}#grid a:hover{background:#e3f4ee}#grid small,bdi{display:block;font-weight:400}article b{font-size:1.24em}article div{padding:12px 0;border-bottom:1px solid #e3eae6}article small{display:block}''',encoding='utf-8')
    rows=[];terms=db["terms"]
    def filename(t):
        return "word-"+str(t["id"])+"-"+re.sub('[^a-z0-9]+','-',t["en"].lower()).strip('-')+".html"
    for i,t in enumerate(terms):
        forms=t['forms']
        langs=list(dict.fromkeys(f['language'] for f in forms))
        excerpt=" · ".join(dict.fromkeys(f['form'] for f in forms))[:92]
        title=t['ar']+' · '+t['en']
        rows.append('<a href="'+filename(t)+'" data-alias="'+esc(t['aliases']+' '+' '.join(f['form'] for f in forms))+'">'+esc(title)+'<small dir="auto">'+esc(excerpt)+'</small></a>')
        content='<section><h1>'+esc(title)+'</h1><p>'+esc(t['category'])+' · '+str(len(forms))+' صيغة ومصدرًا</p>'+href('learn.html#word-'+str(t['id']),"تدرّب على الكلمة · Open in Sankh")+'</section>'
        for k in langs:
            content+='<article><h2>'+esc(db["languages"][k])+' · '+esc(db['labels'][k])+'</h2>'
            for f in forms:
                if f["language"]!=k:continue
                s=db['sources'][f['source']]
                content+='<div dir="auto"><b>'+esc(f["form"])+'</b> · '+esc(f["system"])+' '+esc(f['note'])+('<small>لفظ مقتبس · Loan</small>' if f['loan'] else '')+'<small>'+href(s['url'],s['title'])+' · '+esc(str(f['locator']))+' · '+esc(s['credit'])+' · '+(href(s['rights'],'CC BY 4.0') if s['rights']==db["meta"]["license"] else 'See source')+'</small></div>'
            content+='</article>'
        content+='<p>اختلاف الكتابة بين المصادر وارد. بعض الرموز تمثّل أصواتًا بنظام ASJP. راجع المصدر لكل صيغة.</p><nav>'+href(filename(terms[i-1]),'→ '+terms[i-1]['ar'])+href("index.html","كل الكلمات")+href(filename(terms[(i+1)%len(terms)]),terms[(i+1)%len(terms)]['ar']+' ←')+'</nav>'
        write(filename(t),title+' | قاموس سانخ النوبي · Open Nubia',title+' · '+excerpt+' · '+', '.join(db["labels"][k] for k in langs),content)
    write('index.html','قاموس سانخ للغات النوبية | Sankh Nubian Dictionary','معاني الكلمات النوبية بالعربية والإنجليزية، مع صيغ من مصادر موثقة ومسارات للنوبيين والكنزية والدنقلاوية.',
          '''<section class="mast"><h1>قاموس اللغات النوبية</h1><p>ابحث بالعربي أو الإنجليزي أو بإحدى صيغ الكلمة النوبية. افتح الكلمة لمقارنة الصيغ ومعرفة مصادرها.</p><bdi lang="en">Nobiin · Kenzi · Dongolawi</bdi></section>
<label for="q">بحث في القاموس · Search the dictionary</label><input type="search" id="q" dir="auto" placeholder="ماء · water · aman"><div id="grid">'''+''.join(rows)+'''</div><p id="none" hidden>لم نجد الكلمة · No matches</p>
<script>const q=document.getElementById("q"),items=Array.from(document.querySelectorAll("#grid a"));function norm(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f\\u064b-\\u065f]/g,'').toLowerCase().trim()}q.oninput=()=>{let n=0;for(const el of items){const show=norm(el.textContent+" "+el.dataset.alias).includes(norm(q.value));el.style.display=show?"":"none";if(show)n++}document.getElementById("none").hidden=n>0};</script>''')
    sitemap=dest/'sitemap.xml'
    if base:
        sitemap.write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+esc(base+p)+'</loc></url>' for p in pages+['learn.html'])+'</urlset>',encoding='utf-8')
    elif sitemap.exists():sitemap.unlink()
    print(len(pages),'indexable HTML pages + interactive app')
if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument('--base')
    make(parser.parse_args().base)
