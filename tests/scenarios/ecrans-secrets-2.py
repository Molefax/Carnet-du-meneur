import re,time
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();e=[];g=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True).new_page();g.on('pageerror',lambda q:e.append(str(q)[:300]));g.set_default_timeout(4000)
    g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click()
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c('neuve')
    for k in ['loup','loup','voyante','colosse','villageois','villageois','chasseur']:
        if g.locator(f'[data-a=more][data-v={k}]:visible').count()==0:g.evaluate("document.querySelector('[data-p=lx]').open=true")
        g.locator(f'[data-a=more][data-v={k}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus');g.press('#na','Enter');c('toPret');c('toRoles');c('toNuit0')
    M={'loup':['Ana','Bob'],'voyante':['Cleo'],'colosse':['Dan'],'chasseur':['Eva']}
    while st()['phase']=='nuit0':
        z=st()['z']
        for q in M.get(z,[]):nx('set0',q)
        c('next0')
    P=[x for x in st()['players'] if x['name']=='Dan'][0];print('role Dan',P.get('role'))
    c('nuit1')
    for _ in range(9):
        s=st()
        if s['phase']!='nuit':break
        k=s['step'];print(k)
        if k=='voyante':
            g.locator('.cercle button',has_text='Dan').click()
            if g.locator('[data-a=open]:visible',has_text='Noter').count():print('  carte à noter')
        if k=='loups':g.locator('.cercle button',has_text='Dan').click()
        if k=='colosse':
            print('  ',g.locator('[data-a=vis]').all_inner_texts());time.sleep(.3);g.screenshot(path='c1.png')
            g.locator('[data-a=vis]').first.click();time.sleep(.6);g.screenshot(path='c2.png');print('  ',g.locator('dialog[open]').inner_text().replace('\n',' | '));g.locator('dialog [data-a=close]').click()
            g.locator('.cercle button,[data-a=pick]',has_text='Ana').first.click()
        g.locator('footer .main:visible').click()
    print(st()['phase'],st().get('dawn',{}).get('d'),'erreurs',e);b.close()
