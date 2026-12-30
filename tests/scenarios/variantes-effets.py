# effets de chaque variante, vérifiés un par un
import os,time
from playwright.sync_api import sync_playwright as sp
D=APPLI;NB=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo']
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':760},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=m).last.click()
    txt=lambda n=400:g.inner_text('#m').replace('\n',' | ')[:n]
    act=lambda a='pick':[x for x in g.locator(f'.cercle [data-a={a}]:not([disabled]), .grid [data-a={a}]:not([disabled])').evaluate_all('l=>l.map(x=>x.childNodes[0].textContent)')]
    def jeu(v,r,ph='jour',n=1,step='',av=''):
        ev("""(()=>{S=fresh({va:'%s'});S.gid=1;H=[];const r=%s;S.comp={};r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:%s[i],role:x}));S.n=%d;S.phase='%s';S.step='%s'||null;S.voted=false;S.a={};%s;home=false;tab='partie';sel=null;draw()})()"""%(v,r,NB,n,ph,step,av))
    R=['loup','villageois','voyante','villageois','loup','salvateur','chasseur','bouc','fille','sorciere']
    print('== MOISSON');jeu('moisson',R,'nuit',2,'loups');print('loups Ana, Eva ->',act());jeu('moisson',R,'nuit',2,'salvateur');print('salvateur Fred ->',act())
    jeu('moisson',R,'nuit',2,'voyante');nx('pick','Dan');print('voyante sur Dan ->',g.locator('[data-a=trois]').inner_text().replace('\n',' '));c('trois');time.sleep(.3);g.screenshot(path='t44_a.png');g.locator('dialog button').click()
    jeu('moisson',R,'nuit',2,'sorciere',"S.a.loups=2");print('sorcière ->',txt(700));
    for r_,q in(('Guéri','villageois visé'),('Guéri, et simple villageois',''),('Guéri, et loup',''),('Éliminé','')):
        jeu('moisson',R,'nuit',2,'sorciere',"S.a.loups=2");g.locator('[data-a=pick][data-v="sorcM|2"]').click();g.locator('[data-a=sorcR]').nth(['Guéri','Guéri, et simple villageois','Guéri, et loup','Éliminé'].index(r_)).click()
        if 'loup' in r_:g.screenshot(path='t44_b.png')
        ev("mut(dawn)");print('   ',r_,'-> morts',ev("S.dawn.d.map(x=>nm(x.id)+' '+x.c).join()"),'| infos',ev("S.dawn.info.map(x=>x.n+' '+x.t).join(' / ')"),'| Bob',ev("P(2).role+(P(2).turned?' LOUP':'')"),'| potions',ev("spent('sorciere')"))
    jeu('moisson',R,'jour',1,'',"S.cap=2");nx('vsel','Gus');print('vote Gus, voisin du Bouc Hal ->',g.locator('.n-m').all_inner_texts()[-1].replace('\n',' '));g.screenshot(path='t44_c.png');c('vote');print('  morts',ev("S.players.filter(p=>p.dead).map(p=>p.name+' : '+p.dead).join()"),'| écran',txt(80));print('  égalité absente',g.locator('[data-a=egal]').count()==0)
    jeu('moisson',R,'jour',1,'',"kill(7,'vote')");print('chasseur Gus ->',act('tir'))
    jeu('moisson',R,'jour',1,'',"S.lovers=[2,3];S.tri={a:2,c:4}");print('rappel vote',g.locator('.n-m').first.inner_text().replace('\n',' '))
    for i,t in((3,'trompé'),(2,'trompeur'),(4,'amant')):jeu('moisson',R,'jour',1,'',"S.lovers=[2,3];S.tri={a:2,c:4};kill(%d,'vote')"%i);print('   mort du',t,'->',ev("S.players.filter(p=>p.dead).map(p=>p.name).join()"))
    print('== MOISSON nuit 0');ev("(()=>{S=fresh({va:'moisson'});S.comp={loup:2,cupidon:1,voleur:1,voyante:1,villageois:4};S.players=%s.slice(0,7).map((n,i)=>({id:i+1,name:n}));home=false;tab='partie';zero();draw()})()"%NB)
    ordre=[]
    while ev("S.phase")=='nuit0':
        z=ev("S.z");ordre.append(z)
        for n in {'voleur':['Ana'],'cupidon':['Bob'],'voyante':['Cleo'],'loup':['Dan','Eva']}.get(z,[]):nx('set0',n)
        if z=='voleur':
            g.locator('[data-a=vol]',has_text='Voleur').click();nx('vm','Dan')
        if z=='lovers':nx('lover','Fred');nx('lover','Gus');g.locator('[data-a=tri]',has_text='Fred').click();nx('tri','Cleo');g.screenshot(path='t44_d.png',full_page=True)
        c('next0')
    print(ordre,ev("S.players.map(p=>p.name+' '+p.role).join(', ')"),ev("JSON.stringify(S.tri)"),'|',txt(300))
    print('== DOUBLE JE');Q=['voyante','chasseur','sorciere','cupidon','salvateur','ancien','bouc','villageois'];ev("(()=>{S=fresh({va:'doubleje'});S.comp={};%s.forEach(k=>S.comp[k]=1);S.players=%s.slice(0,8).map((n,i)=>({id:i+1,name:n}));home=false;zero();draw()})()"%(Q,NB))
    print(ev("S.z"),txt(170));nx('dj','Ana');nx('dj','Cleo');g.screenshot(path='t44_e.png')
    m=dict(zip(Q,NB));i=0
    while ev("S.phase")=='nuit0':
        z=ev("S.z")
        if z in m:nx('set0',m[z])
        if z=='lovers':nx('lover','Dan');nx('lover','Eva')
        c('next0')
    c('nuit1');o=[]
    while ev("S.phase")=='nuit':
        z=ev("S.step");o.append(z)
        if z=='voyante':nx('pick','Cleo');print('voyante ->',g.locator('[data-a=show]').inner_text().replace('\n',' '))
        if z=='loups':print('meute',ev("meute().map(p=>p.name).join()"),'cibles',act());nx('pick','Hal')
        c('next')
    print(o,txt(200));c('apply');nx('vsel','Cleo');c('vote');print(txt(120));print('annonce',ev("statut(P(3))"),'victoire',ev("winner()"));ev("mut(()=>kill(1,'Chasseur'))");print('victoire',ev("winner()"))
    print('== FASCINATION');F=['loup','loup','voyante','chasseur','ancien','villageois','villageois','sorciere'];jeu('fascin',F,'nuit',1,'loups');nx('pick','Cleo');print(g.locator('.n-m').all_inner_texts());c('next');print('chez la sorcière',g.locator('.n-m').all_inner_texts());c('next');print(txt(330));g.screenshot(path='t44_f.png');c('apply');print('J1',ev("live().length"),ev("annonces().join()"))
    c('novote');c('night');print('étapes',ev("steps().join()"),'| voyante:',ev("inactif('voyante')"));ev("mut(()=>{S.a.loups=4;dawn()})");c('apply');nx('vsel','Dan');c('vote');print('Dan voté, fasciné après Cleo ->',ev("S.players.filter(p=>p.dead).map(p=>p.name+' : '+p.dead).join()"),'file',ev("S.q.length"),'victoire',ev("winner()"))
    jeu('fascin',F,'jour',4,'',"[3,4,5,6,7].forEach((i,j)=>{P(i).fasc=j+1;P(i).nul=true})");print('5 fascinés sur 6 ->',ev("winner()"))
    print('== PESTE');ev("(()=>{S=fresh({va:'peste'});S.comp={loup:2,voyante:1,villageois:5};S.players=%s.slice(0,8).map((n,i)=>({id:i+1,name:n}));home=false;zero();draw()})()"%NB)
    while ev("S.phase")=='nuit0':
        z=ev("S.z")
        if z=='loup':print(txt(230))
        if z=='voyante':nx('set0','Ana')
        c('next0')
    c('nuit1');print(ev("steps().join()"));c('next');print(txt(420));nx('pick','Bob');c('next');c('apply');print(txt(520));g.screenshot(path='t44_g.png');c('novote');c('night');c('next');print(g.locator('.n-m').first.inner_text());print('victoire',ev("winner()"),'| rôles',ev("S.players.map(p=>p.role).join()"));ev("mut(()=>S.players.forEach(p=>p.dead||kill(p.id,'loups')))");print(ev("(()=>{S.phase='jour';S.dawn=null;S.q=[];return winner()})()"))
    print('== LUNE');jeu('lune',F,'jour',1);print('jour 1',ev("luneBloc()")=='');jeu('lune',F,'jour',2);g.screenshot(path='t44_h.png');c('evh');time.sleep(.2);print(g.inner_text('dialog').replace('\n',' ')[:120]);c('evn');print('encore proposé',ev("luneBloc()")!='')
    print('== RAPPELS')
    for v in('paslui','bougies','murs','hameaux'):
        jeu(v,F,'jour',2,'',"kill(6,'loups');S.players[5].quand='Nuit 2'");o=g.locator('.n-m').all_inner_texts();c('novote');print(v,[x.replace('\n',' ') for x in o],'| soir',[x.replace('\n',' ') for x in g.locator('.n-m').all_inner_texts()])
    print(e);b.close()
