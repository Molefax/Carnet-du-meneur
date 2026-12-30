# la variante est présentée aux joueurs avant la nuit 0, sauf la peste noire
import time
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();e=[]
    for i in ' moisson doubleje fascin peste lune paslui bougies murs hameaux doublure sansegal menace crocs'.split(' '):
        g=b.new_page(viewport={'width':360,'height':760},device_scale_factor=2);g.set_default_timeout(4000);g.on('pageerror',lambda q:e.append(str(q)[:200]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
        c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
        c('neuve')
        if i:g.select_option('#va',i)
        g.locator('[data-a=auto][data-v=hab]').click();c('toJoueurs');c('demo');c('toPret')
        if i in('moisson','peste'):g.screenshot(path=f't46_pret_{i}.png')
        pr=g.inner_text('#m').replace('\n',' ')[:170];c('toRoles');w=g.locator('#m h3').all_inner_texts()
        if i=='moisson':g.screenshot(path='t46_roles.png')
        fuite='peste' in g.inner_text('body').lower();c('dia');time.sleep(.25);h=g.locator('dialog h2').inner_text();n=g.locator('dialog .row .dim').inner_text();fuite|='peste' in g.inner_text('dialog').lower()
        if i in('moisson','doubleje','fascin','murs'):g.screenshot(path=f't46_{i}.png')
        lar=g.evaluate("[dlg.scrollWidth,dlg.clientWidth]");nl=g.locator('.val li').count()
        g.locator('dialog [data-a=dia]').last.click();h2=g.locator('dialog h2').inner_text();g.locator('dialog [data-a=close]').click()
        t=g.locator('.tui button').first;nom=t.locator('b').inner_text();t.click();ok=g.locator('dialog h2').inner_text().startswith(nom);g.close()
        print(f"{i or 'aucune':10}",w,'|',h,'(',nl,'lignes )',n,'puis',h2,'| tuile juste',ok,'| fuite',fuite,lar if lar[0]>lar[1] else '')
        if i=='peste':print('   ',pr)
    print(e);b.close()
