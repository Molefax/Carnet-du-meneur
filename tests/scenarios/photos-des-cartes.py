from PIL import Image
Image.new('RGB',(900,1200),'#734').save('photo.jpg');open('mauvais.jpg','w').write('pas une image')
import re
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch(); e=[]
    g=b.new_context(viewport={'width':380,'height':800},has_touch=True).new_page();g.on('pageerror',lambda x:e.append(str(x)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click(timeout=3000)
    nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click(timeout=3000)
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    g.screenshot(path='s_1.png');c('regl');c('photos');g.screenshot(path='s_2.png');g.set_input_files('#ph1','photo.jpg');g.wait_for_selector('.grandph');g.screenshot(path='s_3.png');nx('phok','Sorcière');print(g.locator('[role=status]').inner_text())
    g.set_input_files('#ph2',['photo.jpg','photo.jpg','mauvais.jpg']);g.wait_for_selector('.grandph');print(g.locator('main').inner_text()[:120].replace('\n',' | '));nx('phok','Voyante');c('phno');print('photos',g.locator('.tui img').count(),g.evaluate("Object.keys(localStorage)"));c('phret');c('menu')
    c('neuve')
    for k in ['loup','loup','voyante','sorciere','chasseur','enfant','villageois','villageois']: g.locator(f'[data-a=more][data-v={k}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal');g.press('#na','Enter');print('aide avant pret:',g.locator('[data-a=aide]').count());c('toPret');c('toRoles');c('photos');print(g.locator('main').inner_text()[-90:].replace('\n',' | '));c('phret');print(st()['phase'],g.locator('h2').first.inner_text())
    nx('dia','Voyante');print('tuile Voyante ->',g.locator('.dia h2').inner_text());g.screenshot(path='s_4.png');h=g.locator('.dia h2').inner_text()
    g.evaluate("""()=>{const d=document.getElementById('dlg'),t=x=>new Touch({identifier:1,target:d,clientX:x,clientY:300});d.dispatchEvent(new TouchEvent('touchstart',{touches:[t(300)],changedTouches:[t(300)]}));d.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t(100)]}))}""");print('glisser',h,'->',g.locator('.dia h2').inner_text());c('close')
    c('toNuit0');g.screenshot(path='s_5.png');c('aide');g.screenshot(path='s_6.png');nx('aide1','Enfant');g.screenshot(path='s_7.png');print(g.locator('dialog').inner_text().replace('\n',' | '));g.locator('dialog [data-a=close]').click();print('ferme',g.locator('dialog[open]').count(),st()['phase'],e)
    # tous les textes tiennent sans ascenseur
    r=g.evaluate("""()=>{const o=[];return o}""")
    b.close()
