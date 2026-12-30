import time,sys
from playwright.sync_api import sync_playwright as sp
F='file://'+APPLI+'/index.html'
with sp() as p:
    b=p.chromium.launch();e=[];g=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2).new_page();g.on('pageerror',lambda q:e.append(str(q)[:300]))
    vus={}
    def trio(): return tuple(g.evaluate("[...document.querySelectorAll('.trio svg')].map(x=>x.getAttribute('aria-label')||x.querySelector('title')?.textContent||x.innerHTML.slice(0,90))"))
    for n in range(12):
        g.goto(F,wait_until='domcontentloaded');t=trio();assert len(set(t))==3,t
        for x in t: vus[x]=vus.get(x,0)+1
    print('ouvertures:',vus)
    prec=t
    for n in range(10):
        g.locator('[data-a=tousr]').click();assert g.locator('.trio').count()==0;g.locator('[data-a=menu]:visible').first.click();t=trio();assert not set(t)&set(prec),(t,prec);prec=t
    a=trio();g.locator('[data-a=neuve]').click();print('nouvelle partie ouverte',g.locator('.trio').count())
    g.goto(F,wait_until='load');time.sleep(1);g.screenshot(path='acc1.png')
    print('erreurs',e);b.close()
