# règles : liste des rôles, bouton, fiche complète pour chaque rôle, recherche, retour en partie
import time,re,sys
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();x=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2);g=x.new_page();g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    h=open(APPLI+'/index.html').read().replace("else start(hot?.data);","else start(hot?.data);window.__e=s=>eval(s);");open(APPLI+'/_t.html','w').write(h)
    g.goto('file://'+APPLI+'/_t.html',wait_until='domcontentloaded')
    ev=lambda s:g.evaluate("s=>window.__e(s)",s);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    print('rôles sans fiche',ev("R0.map(r=>r[0]).filter(k=>!RG[k])"),'fiches en trop',ev("Object.keys(RG).filter(k=>k!=='gen'&&!R0.some(r=>r[0]===k))"))
    print('sans version utilisée',ev("Object.entries(RG).flatMap(([k,x])=>[...(x.d||[]),...(x.f||[])].filter(y=>y[1].filter(z=>z[2]).length!==1).map(y=>k+' '+y[0]))"))
    print('longueur',ev("JSON.stringify(Object.entries(RG).map(([k])=>rgTxt(k).length).sort((a,b)=>b-a).slice(0,3))"))
    c('tousr');time.sleep(.5);g.screenshot(path='t41_a.png')
    print('lignes',g.locator('.rl').count(),'largeur',g.evaluate("[document.documentElement.scrollWidth,innerWidth]"))
    for n in range(g.locator('.rl > button:last-child').count()):
        t=g.locator('.rl > button:last-child').nth(n);v=t.get_attribute('data-v');t.scroll_into_view_if_needed();t.click();w=g.evaluate("[dlg.scrollWidth,dlg.clientWidth,dlg.scrollTop]")
        if w[0]>w[1] or w[2]:print('KO',v,w)
        assert g.locator('#dlg li').count()>1,v
        if v in('gml','ipl','gen','ange','singe'):
            time.sleep(.2);g.evaluate("()=>{dlg.style.height='auto';dlg.style.position='absolute';dlg.style.overflow='visible'}");H=g.evaluate("dlg.scrollHeight");g.set_viewport_size({'width':360,'height':H});g.screenshot(path=f't41_{v}.png');g.set_viewport_size({'width':360,'height':740});g.evaluate("()=>dlg.removeAttribute('style')")
        c('close')
    for q in('infecté','salvateur','égalité','zzz'):
        g.fill('#toq',q);print(q,[t.split('\n')[0] for t in g.locator('#tor h3, #tor .rt').all_inner_texts()][:14])
    g.fill('#toq','renard');time.sleep(.2);g.screenshot(path='t41_q.png');g.locator('.rv').first.click();time.sleep(.3);g.screenshot(path='t41_c.png');g.locator('#dlg [data-a=regle]').click();time.sleep(.2);print('retour',g.locator('#dlg .rh button').inner_text());g.screenshot(path='t41_r.png');g.locator('#dlg .rh button').click();print('carte',g.locator('#dlg h2').inner_text());c('close')
    # rôle maison, puis en pleine partie
    c('menu');c('neuve');g.evaluate("document.querySelector('[data-p=maison]').open=true");g.fill('#rn','Druide');g.locator('#fr button').click();c('menu');c('tousr');g.fill('#toq','druide');g.locator('.rl > button:last-child').first.click();print('maison',g.inner_text('#dlg').replace('\n',' | '));c('close');c('menu');c('reprendre');print('reprise',g.locator('#m h2').first.inner_text());print(e);b.close()

