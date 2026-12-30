from playwright.sync_api import sync_playwright as sp
import base64,io,time
from PIL import Image
def ph(c):
    b=io.BytesIO();Image.new('RGB',(300,420),c).save(b,'jpeg');return b.getvalue()
with sp() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':380,'height':800},device_scale_factor=2).new_page();e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    g.locator('[data-a=regl]:visible').click();g.locator('[data-a=photos]:visible').click()
    g.set_input_files('#ph2',[{'name':f'{i}.jpg','mimeType':'image/jpeg','buffer':ph(c)} for i,c in enumerate(['#844','#484','#448'])]);g.wait_for_selector('[data-a=phok]')
    n=[x.split('\n')[0] for x in g.locator('[data-a=phok]').all_inner_texts()];print(len(n),n);g.screenshot(path='t37a.png')
    for r in('Voyante','Ancien','Loup-Garou'):
        g.locator('[data-a=phok]:visible').filter(has_text=__import__('re').compile('^'+r+'$')).click();time.sleep(.4)
    print(g.locator('[data-a=phvoir] b').all_inner_texts(),e);b.close()
