# Servante sur Enfant Sauvage, Chien-Loup, Juge, Sectaire ; Ange amoureux
import os,time
from playwright.sync_api import sync_playwright as sp
D=APPLI
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':380,'height':800});e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=m).last.click()
    st=lambda n:ev(f"(()=>{{const p=S.players.find(x=>x.name==='{n}');return [p.role,'modèle '+(p.model?nm(p.model):'-'),'camp '+(p.choice||'-'),isWolf(p)?'LOUP':'pas loup',p.dead||'en vie']}})()")
    def jeu(r,av=''):
        ev("""(()=>{S=fresh();S.gid=1;H=[];const r=%s;S.comp={};r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:['Ana','Bob','Serv','Dan','Eva','Fred','Gus','Hal','Ian','Jo'][i],role:x}));S.n=1;S.phase='jour';S.voted=false;S.a={};%s;home=false;tab='partie';draw()})()"""%(r,av))
    def prend(n):
        nx('vsel',n);c('vote');g.locator('[data-c=serv]').check();t=g.inner_text('#m').replace('\n',' | ');c('servok');return t
    def nuit(stop=None):
        c('night');o=[]
        while ev("S.phase")=='nuit':
            k=ev("S.step");o.append(k);stop and stop(k);c('next')
        print('   appels',o);c('apply')
    base=['loup','loup','servante','voyante','%s','villageois','villageois','villageois','villageois']
    print('== Enfant Sauvage transformé');jeu([x%'enfant' if '%' in x else x for x in base],"P(5).model=6;P(5).turned=true")
    print(prend('Eva')[:330]);print('  ',st('Serv'),st('Eva'))
    def f(k):
        if k=='enfant':g.screenshot(path='t42_a.png');print('   ',g.inner_text('#m')[:190].replace('\n',' | '));nx('model','Fred')
        if k=='loups':print('    fil:',[x.replace('\n',' ') for x in g.locator('.fil button').all_inner_texts()][:4])
    nuit(f);print('  ',st('Serv'));ev("mut(()=>kill(6,'loups'))");print('   modèle mort',st('Serv'));
    if ev("S.phase")=='jour':
        c('novote');nuit(lambda k:print('    loups:',ev("meute().map(p=>p.name).join()"),g.locator('.n-f').first.inner_text().replace('\n',' ')) if k=='loups' else None)
    print('== Chien-Loup côté loup');jeu([x%'chienloup' if '%' in x else x for x in base],"P(5).choice='loup'")
    prend('Eva');print('  ',st('Serv'),'victoire:',ev("winner()"))
    def f(k):
        if k=='chienloup':g.screenshot(path='t42_b.png');nx('choice','Loup');print('   ',st('Serv'))
        if k=='loups':print('    meute:',ev("meute().map(p=>p.name).join()"),'|',g.locator('.n-f').first.inner_text().replace('\n',' '))
    nuit(f);print('   journal',[x for x in ev("S.log.map(l=>l.t)") if 'Chien' in x])
    print('== Chien-Loup, dernier loup');jeu(['chienloup','villageois','servante','voyante','villageois','villageois'],"P(1).choice='loup'")
    prend('Ana');print('   victoire avant son choix:',ev("winner()"));nuit(lambda k:nx('choice','Chien') if k=='chienloup' else None);print('   après chien:',ev("winner()"))
    print('== Juge');jeu([x%'juge' if '%' in x else x for x in base],"S.used.juge=1")
    prend('Eva');nuit(lambda k:print('   ',g.locator('.n-f').first.inner_text().replace('\n',' ')) if k=='juge' else None);print('   juge utilisable:',not ev("!!S.used.juge"))
    print('== Sectaire');jeu([x%'sectaire' if '%' in x else x for x in base],"S.sect=[3,4,6];S.sectT='les lunettes'")
    prend('Eva');print('   opposés',ev("S.sect.map(nm).join()"),'|',ev("S.sectT"))
    print('== Ange');A=['loup','loup','ange','voyante','villageois','villageois','villageois']
    for nom,av in(('seul',''),('amoureux','S.lovers=[3,4]')):
        jeu(A,av);nx('vsel','Serv');c('vote');print('  ',nom,'éliminé au vote du jour 1 :',ev("S.win||winner()||'la partie continue'"),st('Dan')[-1])
    print(e);b.close()
