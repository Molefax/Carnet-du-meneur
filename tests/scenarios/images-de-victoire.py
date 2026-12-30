import json,time,os,sys
from playwright.sync_api import sync_playwright as sp
D=APPLI
with sp() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':380,'height':800},device_scale_factor=2).new_page();e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded');ev=lambda x:g.evaluate('s=>window.__e(s)',x)
    J="S=fresh();S.gid=Date.now();S.t0=Date.now()-3e6;{const r=['loup','loup','voyante','sorciere','lgb','flute','sectaire','ange','cupidon','villageois'];S.comp={};r.forEach(x=>S.comp[x]=1);S.comp.loup=2;S.players=r.map((x,i)=>({id:i+1,name:['Ana','Bob','Cléo','Dan','Eva','Fred','Gus','Hal','Ian','Jo'][i],role:x}));S.lovers=[2,3];home=false;tab='partie';S.n=2;S.cap=4}"
    u="getComputedStyle($('hd')).backgroundImage.split('/').pop().replace('\")','')"
    ev("{"+J+"S.n=0;S.cap=null;S.phase='election';draw()}");time.sleep(.5);g.screenshot(path='v_election.png');o=[ev(u)]
    ev("{"+J+"S.phase='nuit';S.a={loups:10};S.step=steps().at(-1);dawn();draw()}");time.sleep(.5);g.screenshot(path='v_aube.png');o.append(ev(u))
    ev("{"+J+"P(10).dead='loups';P(10).nuit=2;P(10).quand='Nuit 2';S.phase='jour';draw()}");time.sleep(.5);g.screenshot(path='v_vote.png');o.append(ev(u))
    ev("{"+J+"S.phase='jour';S.q=[{t:'cap',id:4}];draw()}");o.append(ev(u))
    for w,n in [('Le village','village'),('Les loups-garous','loups'),('Les amoureux','amoureux'),('Le Loup-Garou Blanc','lgb'),('Le Joueur de Flûte','flute'),('L’Abominable Sectaire','sectaire'),('L’Ange','ange')]:
        ev("{"+J+"S.win=%s;S.phase='fin';draw();scrollTo(0,0)}"%json.dumps(w));time.sleep(.3)
        g.screenshot(path=f'v_h_{n}.png',clip={'x':0,'y':0,'width':380,'height':168})
        if n=='village':g.screenshot(path='v_fin.png');o.append(ev(u))
        g.locator('[data-a=victoire]').click();time.sleep(.4);g.screenshot(path=f'v_{n}.png');g.locator('#dlg button').click()
    ev("{"+J+"S.win='';S.phase='fin';draw()}");o.append(ev(u)+' '+str(g.locator('[data-a=victoire]').count()));print(o,e);b.close()
