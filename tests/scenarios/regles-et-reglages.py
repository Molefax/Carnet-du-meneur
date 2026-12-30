import time
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':760},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();h=lambda:g.locator('#m h2').first.inner_text()
    print('menu',[x.split('\n')[0] for x in g.locator('.menu button').all_inner_texts()]);g.screenshot(path='t47_a.png')
    c('regl');g.locator('[data-a=photos]').scroll_into_view_if_needed();g.screenshot(path='t47_b.png');print([x for x in g.locator('#m h2').all_inner_texts()])
    c('photos');print(h(),'|',g.locator('[data-a=phret]').inner_text());c('phret');print('->',h());c('menu');print('->',g.locator('.menu button').count(),'boutons')
    c('neuve');g.locator('[data-a=auto]').first.click();c('toJoueurs');c('demo');c('toPret');c('toRoles');c('photos');print(h(),'|',g.locator('[data-a=phret]').inner_text());c('phret');print('->',h());print(e);b.close()
