import re,time,sys
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();e=[];g=b.new_context(viewport={'width':380,'height':800}).new_page();g.set_default_timeout(4000);g.on('pageerror',lambda q:e.append(str(q)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=re.compile('^'+m)).last.click()
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c('neuve')
    R={'loup':['Ana'],'mere':['Bob'],'voyante':['Cleo'],'sorciere':['Dan'],'chasseur':['Eva'],'renard':['Fred']}
    g.evaluate("document.querySelector('[data-p=lx]').open=true") if g.locator('[data-a=more][data-v=mere]:visible').count()==0 else 0
    for r in list(R)+['villageois']*4: g.locator(f'[data-a=more][data-v={r}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian,Jo');g.press('#na','Enter');c('toPret');c('toNuit0')
    while st()['phase']=='nuit0':
        for q in R.get(st()['z'],[]): nx('set0',q)
        c('next0')
    c('nuit1')
    for nuit,qui in((1,'Dan'),(2,'Gus')):
        while st()['phase']=='nuit':
            k=st()['step']
            if k=='mere':
                nx('pick',qui);t=g.inner_text('#m');print('nuit',nuit,'mère ->',qui,'| boutons:',[x.replace('\n',' / ') for x in g.locator('[data-a=vis]:visible').all_inner_texts()],'| notes:',g.locator('.note:visible').all_inner_texts());g.screenshot(path=f'mere{nuit}.png',full_page=True)
                if g.locator('[data-a=vis]:visible').count(): c('vis');time.sleep(.3);print('  écran:',g.inner_text('#dlg'));g.screenshot(path=f'mere{nuit}v.png');g.keyboard.press('Escape')
            elif k=='sorciere': print('  sorcière nuit',nuit,g.locator('.note:visible').all_inner_texts())
            c('next')
        print('  aube:',g.inner_text('#m')[:300].replace('\n',' | '),[x.replace('\n',' / ') for x in g.locator('[data-a=vis]:visible').all_inner_texts()]);c('apply')
        while st()['q']: c('qdone')
        g.locator('[data-a=novote]:visible').first.click();c('night')
    print(e);b.close()
