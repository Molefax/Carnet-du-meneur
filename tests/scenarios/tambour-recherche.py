from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':380,'height':800});e=[];g.set_default_timeout(4000);g.on('pageerror',lambda x:e.append(str(x)));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    c('neuve')
    for k in ['loup','voyante']+['villageois']*6:g.locator(f'[data-a=more][data-v={k}]').click()
    c('toJoueurs');g.fill('#na','A,B,C,D,E,F,G,H');g.press('#na','Enter');c('toPret');c('toNuit0')
    while g.locator('[data-a=set0]').count(): g.locator('[data-a=set0]:not([disabled])').first.click();c('next0')
    g.locator('[data-a=elec]:visible').first.click();c('tambo');g.locator('[data-a=tamb]:visible:not([disabled])').first.click();c('evl');g.screenshot(path='q1.png')
    for q in ('eclipse','ÉCLIPSE','mira','ni moi','vote','xyz','jour fous',''):
        g.fill('#evq',q);print(repr(q),g.locator('#evr h3').all_inner_texts()[:4],[x.split('\n')[0] for x in g.locator('[data-a=evp]').all_inner_texts()][:9],g.locator('#evr p').all_inner_texts())
        if q=='vote':g.screenshot(path='q2.png')
    g.fill('#evq','eclip');g.press('#evq','Enter');print(g.locator('#dlg h2').inner_text());g.click('#dlg [data-a=evl]');print(repr(g.input_value('#evq')));print(e);b.close()
