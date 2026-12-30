# page du jour : fenêtres repliables, cartes du Tambour sur la même page que le mémo
import os,time
from playwright.sync_api import sync_playwright as sp
D=APPLI
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=m).last.click();pl=lambda k:g.locator(f'#f-{k} .pli').click()
    F=lambda:[x.replace('\n',' ') for x in g.locator('.fen .pli').all_inner_texts()]
    def jeu(av=''):
        ev("""(()=>{S=fresh();S.gid=1;H=[];plis={};const r=['loup','loup','voyante','idiot','villageois','villageois','sorciere','chasseur','salvateur','renard'];r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo'].map((n,i)=>({id:i+1,name:n,role:r[i]}));S.n=2;S.phase='jour';S.cap=3;S.tamb=8;P(5).dead='loups';P(5).nuit=2;P(5).quand='Nuit 2';S.acc=[];S.cond=[];home=false;tab='partie';sel=null;%s;draw()})()"""%av)
    def carte(n):
        if not g.locator('[data-a=evl]').count():pl('tamb')
        c('evl');nx('evp',n);c('evn')
    print('1. ni moi ni loup');jeu();print('  ',F());carte('Ni moi');time.sleep(.3);print('  ',F(),'défilé',g.evaluate('scrollY>50'));g.screenshot(path='t53_a.png')
    nx('evw','Ana');nx('evw','Gus');print('  ',g.locator('#f-acc').inner_text().replace('\n',' '));pl('ev0');print('  ',F());pl('recap');c('acc');nx('aca','Bob');nx('aca','Fred');c('acc');g.locator('[data-a=acp]').first.click();g.locator('[data-a=acp]').first.click();g.evaluate('scrollTo(0,0)');time.sleep(.2);print('  ',F());g.screenshot(path='t53_b.png');g.screenshot(path='t53_c.png',full_page=True)
    pl('acc');nx('vsel','Bob');pl('vote');print('  ',F());g.evaluate('scrollTo(0,0)');g.screenshot(path='t53_d.png');pl('vote');c('vote');print('   voté',F(),g.locator('h2').first.inner_text())
    print('2. toutes les cartes')
    for (i,n) in enumerate(ev("EV.map(x=>x.id)")):
        jeu("P(6).dead='Vote';S.last=6");ev(f"evAdd('{n}',0)");t=g.locator('#f-ev0').inner_text().replace('\n',' ');print('  ',n,'|',t[:230])
    print('3. saint philippe, châtiment, miraculée');jeu();carte('Saint Phil');g.locator('#f-ev0 [data-a=cap]',has_text='Ana').click();print('  cap',ev('nm(S.cap)'));c('evoff');print('  ',F())
    jeu();carte('Châtiment');nx('evw','Hal');g.locator('[data-a=chat]').last.click();print('  ',ev("P(8).dead"),ev("S.q.map(q=>q.t)"),g.locator('h2').first.inner_text());c('qdone');print('  ',F())
    jeu();carte('Miracul');g.locator('[data-a=mira]:not([disabled])').first.click();print('  ',ev("P(5).dead"),F())
    print('4. prévue demain puis utilisée');jeu();c('evl');nx('evp','Éclipse');c('evt');print('  ',F());c('evu');print('  ',F())
    print('5. permanente le lendemain');jeu("S.ev=[{id:'bourreau',s:1,who:[8]}]");print('  ',F(),g.locator('.n-m').all_inner_texts());pl('ev0');print('  ',F(),g.locator('.n-m').all_inner_texts())
    print('6. élection');jeu("S.phase='election';S.n=0;P(5).dead=null");carte('Somnam');print('  ',F())
    print('7. ancienne partie avec carte en attente');ev("(()=>{const x=JSON.parse(JSON.stringify(S));x.phase='jour';x.n=2;x.ev=[{id:'nimoi',s:2}];x.q=[{t:'carte',i:0}];load({S:x,H:[]});plis={};draw()})()");print('  ',ev('S.q.length'),F())
    print('8. déluge, cauchemar, méfiance')
    for n in('Déluge','Cauchemar','Grande méf'):jeu();carte(n);print('  ',F(),[x for x in g.locator('main .main').all_inner_texts()])
    print('erreurs',e);b.close()
