# sections qui se réduisent
import os,time,json
from playwright.sync_api import sync_playwright as sp
D=APPLI
with sp() as p:
    b=p.chromium.launch();x=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);g=x.new_page();g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t57.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    go=lambda:g.goto('file://'+D+'/_t57.html',wait_until='domcontentloaded');go()
    ev=lambda z:g.evaluate('s=>window.__e(s)',z);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    secs=lambda:[(d['k'],d['o'],d['t']) for d in g.evaluate("[...document.querySelectorAll('details[data-p]')].map(d=>({k:d.dataset.p,o:d.open?1:0,t:d.querySelector('summary').innerText.replace(/\\n/g,' ')}))")]
    pli=lambda k:(g.locator(f'details[data-p="{k}"]>summary').click(),time.sleep(.05))
    sh=lambda n:(time.sleep(.25),g.screenshot(path=f't57_{n}.png',full_page=True))
    ev("""(()=>{perso.compos=[{id:1,n:'Samedi à dix',c:{loup:2,ipl:1,voyante:1,sorciere:1,chasseur:1,cupidon:1,villageois:3},t:'Trop fort pour le village',m:[]},{id:2,n:'Noël',c:{loup:3,voyante:1,villageois:4},m:[]}];savePerso();S=fresh();S.nb=12;home=false;A.auto('hab')})()""")
    print('compo',secs());sh('a')
    print('bouton',g.locator('[data-a=tout]').inner_text());c('tout');time.sleep(.1);print('  après',g.locator('[data-a=tout]').inner_text(),sum(o for _,o,_ in secs()));sh('b')
    go();ev("home=false;draw()");print('gardé après rechargement',sum(o for _,o,_ in secs()),ev("localStorage.getItem(KEY+'-plis')"))
    pli('r-l');pli('lx');pli('maison');g.fill('#rn','Barde');pli('va');print('texte gardé',g.input_value('#rn'),[k for k,o,_ in secs() if o]);g.locator('details[data-p=r-l] [data-a=more]').first.click();print('après +',[k for k,o,_ in secs() if o]);sh('c')
    ev("plie={};localStorage.removeItem(KEY+'-plis');draw()")
    ev("S.players=['Ana','Bob','Cléo','Dan','Eva','Fred','Gus','Hal','Ian','Jo','Kim','Léa'].map((n,i)=>({id:i+1,name:n}));S.uid=20;S.phase='joueurs';draw()");print('joueurs',secs());sh('d')
    ev("S.phase='roles';draw()");print('rôles',secs())
    ev("""(()=>{const r=Object.entries(S.comp).flatMap(([k,n])=>Array(n).fill(k));S.players.forEach((p,i)=>p.role=r[i]);S.phase='nuit0';S.a={};S.z=rows0()[0];go();A.elec('|1');A.nuit1()})()""");print('nuit',secs());sh('e')
    n=0
    while ev("S.phase")=='nuit' and n<30:ev("if(S.step==='loups')S.a.loups=live().find(p=>!isWolf(p)).id;A.next()");n+=1
    ev("A.apply()");ev("while(S.q[0])A.qdone()");ev("A.novote()");ev("tab='village';draw()");print('village',secs());ev("tab='journal';draw()");print('journal',secs(),g.locator('[data-a=tout]').is_visible());sh('f')
    ev("tab='partie';A.end('Le village')");print('récap',secs());c('tout');pli('qui');time.sleep(.1);sh('g');c('copie');print('  gardé après redessin',[(k,o) for k,o,_ in secs()]);
    ev("A.menu()");c('hist');print('historique',secs());c('stats');print('stats',secs());sh('h');ev("A.menu()");c('tousr');print('règles',secs());pli('g-Village');g.fill('#toq','voyante');print('  recherche',g.locator('#tor h3').all_inner_texts(),g.locator('#tor .rl:visible').count(),g.locator('[data-a=tout]').is_visible());g.fill('#toq','');print('  retour',secs()[:1]);sh('i')
    g.locator('#tor .rl>button:last-child:visible').nth(3).click();print('fiche',[t for t in secs() if t[0].startswith('v-')]);time.sleep(.3);g.screenshot(path='t57_j.png')
    print('erreurs',e);b.close()
