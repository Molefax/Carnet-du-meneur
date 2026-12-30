import re,time,sys
from playwright.sync_api import sync_playwright as sp
F='file://'+APPLI+'/index.html'
with sp() as p:
    b=p.chromium.launch();e=[];g=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True).new_page();g.on('pageerror',lambda q:e.append(str(q)[:300]));g.set_default_timeout(4000)
    g.goto(F,wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click()
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c('neuve')
    for k in ['loup','loup','voyante','singe','villageois','villageois','chasseur']:
        if g.locator(f'[data-a=more][data-v={k}]:visible').count()==0:g.evaluate("document.querySelector('[data-p=lx]').open=true")
        g.locator(f'[data-a=more][data-v={k}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus');g.press('#na','Enter');c('toPret');c('toRoles');c('toNuit0')
    M={'loup':['Ana','Bob'],'voyante':['Cleo'],'singe':['Dan'],'chasseur':['Eva']}
    while st()['phase']=='nuit0':
        z=st()['z']
        for q in M.get(z,[]):nx('set0',q)
        c('next0')
    c('nuit1')
    for _ in range(8):
        k=st().get('step')
        if k=='singe':
            print('avant',g.locator('[data-a=vis]').count())
            g.locator('.cercle button',has_text='Eva').click();print('villageois',g.locator('[data-a=vis]').count())
            g.locator('.cercle button',has_text='Ana').click();print('loup',g.locator('[data-a=vis]').all_inner_texts(),g.locator('main .res, main .note').all_inner_texts()[-2:])
            g.locator('[data-a=vis]').first.scroll_into_view_if_needed();time.sleep(.3);g.screenshot(path='s1.png')
            g.locator('[data-a=vis]').first.click();time.sleep(.6);g.screenshot(path='s2.png');print(g.locator('dialog[open]').inner_text());g.locator('dialog [data-a=close]').click();break
        g.locator('footer .main:visible').click()
    for _ in range(8):
        if st()['phase']!='nuit':break
        if st()['step'] and st()['step'].startswith('loups'): g.locator('.cercle button',has_text='Fred').click()
        g.locator('footer .main:visible').click()
    print(st()['phase'],[(x['name'],x.get('why') or '') for x in st()['players'] if x.get('dead')],st().get('dawn'))
    print('erreurs',[x for x in e if 'ServiceWorker' not in x]);b.close()
