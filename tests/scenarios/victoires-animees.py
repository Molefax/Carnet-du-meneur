# victoires animées dans l'appli
import os,sys,time
from playwright.sync_api import sync_playwright as sp
D=APPLI
with sp() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);e=[]
    def page(**k):
        g=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,**k).new_page();g.set_default_timeout(5000);g.on('pageerror',lambda q:e.append(str(q)[:300]));g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded');return g
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    J="""(()=>{S=fresh();S.gid=1;H=[];const r=['loup','loup','voyante','ange','lgb','flute','sectaire','cupidon'];r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal'].map((n,i)=>({id:i+1,name:n,role:r[i]}));S.lovers=[3,8];S.n=3;S.phase='fin';S.win='%s';home=false;tab='partie';sel=null;draw();victoire()})()"""
    g=page();ev=lambda x:g.evaluate('s=>window.__e(s)',x)
    g.evaluate("()=>{const f=CanvasRenderingContext2D.prototype.setTransform;window.n=0;const r=requestAnimationFrame;window.requestAnimationFrame=c=>r(t=>{window.n++;c(t)})}")
    for w in ev("Object.keys(GAGNE)"):
        ev(J%w.replace("'","\\'"));time.sleep(3.6);n=g.evaluate('window.n');g.screenshot(path=f'/tmp/v55_{ev("GAGNE[S.win]")}.png');print('  ',w,'| animé',g.locator('#dlg.anim').count(),'| assez fluide',(round(n/3.6))>4,'| toile',g.evaluate("(()=>{const c=document.querySelector('#dlg canvas');return c.width+'x'+c.height})()"),'|',g.locator('#dlg').inner_text().replace('\n',' '));g.locator('#dlg button').click();time.sleep(.3);g.evaluate('window.n=0');time.sleep(.4);print('     fermé, boucle arrêtée :',g.evaluate('window.n')<=1,g.evaluate("document.getElementById('dlg').open"));g.evaluate('window.n=0')
    g=page(reduced_motion='reduce');ev=lambda x:g.evaluate('s=>window.__e(s)',x);ev(J%'Le village');time.sleep(.6);print('   animations réduites -> image fixe :',g.locator('#dlg.anim').count()==0,g.evaluate("getComputedStyle(document.querySelector('#dlg button')).backgroundImage.slice(0,60)"));g.screenshot(path='/tmp/v55_fixe.png')
    print('erreurs',e);b.close()
