# le récit : une partie complète, puis d'anciennes fiches relues
import os,time,json,sys
from playwright.sync_api import sync_playwright as sp
D=APPLI
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t56.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t56.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);J=lambda x:ev("mut(()=>{%s})"%x)
    NOMS=['Ana','Bob','Cléo','Dan','Eva','Fred','Gus','Hal','Ian','Jo','Kim','Léa','Max','Nina','Oli','Paul']
    def jeu(R,av='',va=''):
        ev("""(()=>{S=fresh();H=[];const r=%s;S.va=%s||null;r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:%s[i],role:x}));S.uid=30;S.phase='nuit0';S.a={};S.z=rows0()[0];home=false;tab='partie';%s;go();draw()})()"""%(json.dumps(R),json.dumps(va),json.dumps(NOMS),av))
    def nuit(a,vote=None):
        n=0
        if ev("S.phase")=='election':ev("A.elec('|1');A.nuit1()")
        elif ev("S.phase")=='jour':ev("A.night()")
        ev("Object.assign(S.a,%s)"%a)
        while ev("S.phase")=='nuit' and n<40:ev("A.next()");n+=1
        ev("A.apply()")
    def vide(rep={}):
        for _ in range(12):
            q=ev("S.q[0]?.t")
            if not q:return
            x=rep.get(q)
            if x:ev(x)
            else:ev("A.qdone()" if q!='serv' else "A.servok()")
    txt=lambda:ev("texte(fiche())")
    fini=lambda v:(ev("A.end(%s)"%json.dumps(v)),print(txt()),print('-----'))
    print('== 1. grande partie')
    R=['loup','ipl','voyante','salvateur','sorciere','chasseur','cupidon','ancien','renard','corbeau','enfant','servante','ours','lgb','artificier','chevalier']
    jeu(R,"S.lovers=[8,12];P(11).model=3")
    ev("A.tamb('|3')");nuit("{salvateur:8,voyante:1,loups:8,corbeau:6,renard:[1,2,3]}");vide()
    ev("evAdd('mecont',0)");ev("S.acc=[{id:6,n:5},{id:1,n:3}];sel=1;A.vote()");vide()
    nuit("{salvateur:4,voyante:11,loups:3,infect:true,renard:[8,9,10],lgb:null,artificier:7,poison:16}");vide()
    ev("S.acc=[{id:10,n:4},{id:9,n:4}];A.novote()")
    nuit("{salvateur:7,voyante:3,loups:8,renard:[8,9,10],soin:null,artificier:null}");vide()
    ev("sel=6;S.acc=[{id:6,n:7}];A.vote()");vide({'serv':"S.q[0].on=true;S.q[0].s=S.players.find(p=>p.role==='servante'&&!p.dead)?.id;A.servok()",'chasseur':"A.tir('|2')"})
    nuit("{lgb:3,loups:9}");vide({'chasseur':"A.tir('|3')"});ev("draw()")
    fini('Le Loup-Garou Blanc');print('taille fiche',ev('JSON.stringify(fiche()).length'));time.sleep(.3);g.screenshot(path='t56_a.png',full_page=True)
    print('== 2. autres rôles')
    R=['loup','gml','mere','comedien','singe','flute','gitane','pyromane','idiot','juge','marionnettiste','colosse','soeurs','soeurs','sectaire','chienloup']
    jeu(R,"P(16).choice='loup';S.com3=['voyante','sorciere','corbeau'];S.sect=[1,2,5];S.sectT='ceux qui portent des lunettes'")
    nuit("{comedien:'voyante',voyante:16,singe:[9,1],loups:11,gml:9,mere:5,flute:[1,3],gitane:7}");vide()
    ev("sel=9;S.acc=[{id:9,n:3}];A.vote()");ev("A.juge()");ev("A.egal()")
    nuit("{comedien:'sorciere',loups:11,gml:12,poison:15,mere:10,flute:[4,7],pyromane:2}");vide()
    ev("A.novote()");nuit("{comedien:'corbeau',corbeau:3,loups:10}");vide({'chasseur':"A.tir('|3')"});ev("draw()")
    fini('Les loups-garous')
    print('== 3. Voleur, variante, Bouc')
    R=['loup','voleur','voyante','bouc','sorciere','chasseur','flute','villageois','salvateur','villageois']
    jeu(R,"S.mid=['villageois','loup'];S.center=['voleur','loup'];P(2).role='villageois';S.a.voleur=2",'lune')
    nuit("{loups:4,soin:4,flute:[1,2]}");vide();ev("A.egal()");ev("S.ban=[1,2];A.qdone()")
    nuit("{loups:6,poison:null}");vide({'chasseur':"A.tir('|1')"});ev("draw()");fini('Le village')
    print('== 5. cas rares')
    def court(R,suite,av='',va=''):
        jeu(R,av,va);suite();ev("draw()");print('\n'.join(txt().split('\n\n',2)[2].split('\n')));print('-----')
    B=['loup','ipl','lgb','voyante','sorciere','chasseur','chevalier','servante','villageois','villageois','ancien','artificier']
    def f1():
        nuit("{loups:7}");vide();ev("sel=11;S.acc=[{id:11,n:6}];A.vote()");vide({'serv':"S.q[0].on=true;S.q[0].s=8;A.servok()"});nuit("{artificier:9,loups:6}");vide({'chasseur':"A.tir('|12')"})
    print('Chevalier, Servante, bombe');court(B,f1)
    def f2():
        nuit("{loups:3,infect:true,salvateur:3}");vide();ev("sel=6;A.vote()");vide({'chasseur':"A.tir('|5')"});ev("evAdd('nuitfous',0)");nuit("{espion:[3,4],loups:9}");vide();ev("evAdd('spectre',0)");nuit("{loups:4,spectre:1}");vide()
    print('Infection ratée, chagrin, Nuit des fous, Spectre');court(['loup','ipl','colosse','voyante','sorciere','chasseur','salvateur','cupidon','villageois','villageois','villageois','villageois'],f2,"S.lovers=[5,10]")
    def f3():
        nuit("{loups:3,colosse:1}");vide();ev("evAdd('flamme',0)");nuit("{loups:9}");vide();ev("evAdd('flamme',0)");nuit("{loups:4}");vide()
    print('Colosse, Retour de flamme');court(['loup','loup','colosse','voyante','sorciere','chasseur','loup','cupidon','villageois','villageois','villageois','villageois'],f3)
    def f4():
        nuit("{salvateur:9,voyante:4,loups:2,sorcM:2,sorcR:'l'}");vide();ev("sel=5;A.vote()");vide()
    print('Fête de la moisson');court(['loup','villageois','voyante','villageois','villageois','bouc','salvateur','sorciere','cupidon'],f4,"S.lovers=[2,3];S.tri={a:2,c:4}",'moisson')
    print('Cartes pas encore notées, puis notées');court(['loup','loup','voyante','villageois','chasseur','villageois','sorciere'],lambda:(nuit("{voyante:5,loups:5}"),ev("mut(()=>{S.q.shift();P(5).role='chasseur';log('note')})")),"S.players.forEach(p=>{if(p.id===5||p.id===4)p.role=null})")
    print('Peste');court(['loup','villageois','voyante','villageois','sorciere','villageois'],lambda:(nuit("{voyante:2,loups:4}"),vide()),"P(1).role='villageois'",'peste')
    print('Fascination');court(['loup','villageois','voyante','villageois','sorciere','villageois'],lambda:(nuit("{voyante:1,loups:4}"),vide(),nuit("{loups:2}"),vide(),ev("sel=2;A.vote()"),vide()),"",'fascin')
    print('Double je');court(['voyante','villageois','sorciere','villageois','chasseur','villageois','villageois'],lambda:(nuit("{voyante:4,loups:5}"),vide()),"[4,6].forEach(i=>{P(i).turned=true;P(i).inf='d'})",'doubleje')
    print('== 4. ancienne partie')
    ev("""(()=>{hist=[{id:5,f:Date.now(),t0:Date.now()-4e6,win:'Le village',n:2,log:[{w:'Début',t:'Amoureux : Ana et Bob.'},{w:'Nuit 1',t:'Salvateur : Ana.'},{w:'Nuit 1',t:'Voyante : Bob.'},{w:'Nuit 1',t:'Les loups : Cléo (infecté).'},{w:'Nuit 1',t:'Sorcière : sauve Cléo, tue Gus.'},{w:'Nuit 1',t:'Renard : Ana, Bob, Dan : oui.'},{w:'Nuit 1',t:'Cléo infecté, il est maintenant loup.'},{w:'Nuit 1',t:'Gus (Chasseur) est éliminé : Poison.'},{w:'Jour 1',t:'Dan est élu Capitaine.'},{w:'Jour 1',t:'Voix : Eva 4, Ana 2.'},{w:'Jour 1',t:'Dan (Servante) récupère la carte Voyante de Eva.'},{w:'Jour 1',t:'Eva (Voyante) est éliminé : Vote.'},{w:'Nuit 2',t:'Voyante : Dan.'},{w:'Nuit 2',t:'Les loups : Fred.'},{w:'Nuit 2',t:'Aucun mort au réveil.'},{w:'Jour 2',t:'Victoire : Le village.'}],ps:[['Ana','salvateur'],['Bob','loup'],['Cléo','sorciere'],['Dan','voyante'],['Eva','voyante'],['Fred','renard'],['Gus','chasseur']].map(([n,r])=>({n,r,rn:rn(r),c:role(r).camp,dead:({Gus:'poison',Eva:'vote'})[n]||'',q:({Gus:'Nuit 1',Eva:'Jour 1'})[n]||''}))}];vue=5;home=true;draw()})()""")
    print(ev("texte(hist[0])"));g.screenshot(path='t56_b.png',full_page=True)
    print('invisibles restants à l’écran',ev("/[\\u2062]/.test(document.body.innerText)"),'journal',ev("(()=>{home=false;vue=null;tab='journal';draw();return document.querySelector('main').innerText.slice(0,160)})()"))
    print('erreurs',e);b.close()
