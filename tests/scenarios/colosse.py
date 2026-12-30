# Colosse : riposte immédiate, loups éveillés, Sorcière impuissante
import os,time
from playwright.sync_api import sync_playwright as sp
D=APPLI;NB=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo']
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':360,'height':760},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=m).last.click()
    def jeu(r,av='',n=2,va=''):
        ev("""(()=>{S=fresh({va:'%s'||undefined});S.gid=1;H=[];const r=%s;S.comp={};r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:%s[i],role:x}));S.n=%d;S.phase='nuit';S.a={};S.step=steps()[0];%s;home=false;tab='partie';sel=null;draw()})()"""%(va,r,NB,n,av))
    def nuit(ch):
        o=[]
        while ev("S.phase")=='nuit':
            k=ev("S.step");o.append(k);x=ch.get(k)
            if callable(x):x()
            elif x:nx('pick',x)
            c('next')
        return o
    notes=lambda cl:[x.replace('\n',' ') for x in g.locator('.note.'+cl).all_inner_texts()]
    morts=lambda:ev("S.dawn.d.map(x=>nm(x.id)+' : '+x.c).join(', ')")
    R=['loup','loup','colosse','voyante','sorciere','villageois','salvateur','gml','mere','lgb']
    print('1. la meute dévore le Colosse');jeu(R)
    def f1():nx('pick','Cleo');print('  loups:',notes('n-f'));g.locator('.n-f').scroll_into_view_if_needed();g.screenshot(path='t48_a.png')
    def f2():print('  colosse:',notes('n-f'),[x for x in g.locator('.cercle button:not([disabled]),.grid [data-a=pick]').all_inner_texts()]);nx('pick','Ana');print('   ',notes('n-s'));g.evaluate('scrollTo(0,150)');g.screenshot(path='t48_b.png')
    def f3():
        print('  sorcière:',notes('n-s'),'| potion de vie proposée',g.locator('[data-a=pick][data-v^=soin]').count(),'| poison possible',[x.split('\n')[0] for x in g.locator('.cercle button:not([disabled])').all_inner_texts()]);g.screenshot(path='t48_c.png')
    print('  appels',nuit({'loups':f1,'colosse':f2,'gml':lambda:print('  gml:',notes('n-s')),'lgb':lambda:print('  lgb cibles:',g.locator('.cercle button:not([disabled]),.grid [data-a=pick]').all_inner_texts()),'sorciere':f3}));print('  morts',morts());c('apply');print('  file',ev("S.q.length"),ev("S.phase"),ev("S.log.slice(-6).map(l=>l.t)"));c('novote');c('night');print('  nuit suivante',ev("steps().join()"))
    print('2. il emporte le GML / la Mère / le LGB')
    for n in('Hal','Ian','Jo'):jeu(R);print('  ',n,nuit({'loups':'Cleo','colosse':n,**{k:(lambda k=k:print('      ',k,notes('n-s'))) for k in('gml','mere','lgb')}}),morts())
    print('3. protégé');jeu(R,"S.a.salvateur=3");print('  ',nuit({'loups':'Cleo'}),morts() or 'aucun')
    print('4. GML l’attaque');jeu(R);print('  ',nuit({'loups':'Fred','gml':lambda:(nx('pick','Cleo'),print('  ',notes('n-f'))),'colosse':lambda:(print('  ',notes('n-f')),nx('pick','Hal')),'sorciere':lambda:print('  ',notes('n-s'),g.locator('[data-a=pick][data-v^=soin]').all_inner_texts())}),morts())
    print('5. infecté');jeu(['ipl','loup','colosse','sorciere','villageois','villageois']);print('  ',nuit({'loups':lambda:(nx('pick','Cleo'),c('infect'),print('  ',notes('n-f')))}),morts() or 'aucun',ev("P(3).turned"))
    print('6. pouvoir perdu');jeu(R,"P(3).nul=true");print('  ',nuit({'loups':'Cleo','sorciere':lambda:(print('   soin',g.locator('[data-a=pick][data-v^=soin]').count()))}),morts())
    print('7. étape passée');jeu(R);print('  ',nuit({'loups':'Cleo','sorciere':lambda:print('  ',notes('n-s'))}),morts());c('apply');print('   au réveil:',g.inner_text('#m')[:80].replace('\n',' '))
    print('8. changement de victime');jeu(R);ev("S.step='loups';draw()");nx('pick','Cleo');c('next');nx('pick','Bob');g.locator('.fil button',has_text='Les loups').click();nx('pick','Fred');print('  ',ev("[S.a.colosse,steps().join()]"))
    print('9. dernier loup');jeu(['loup','colosse','villageois','villageois']);nuit({'loups':'Bob','colosse':'Ana'});print('  ',morts());c('apply');print('  ',ev("winner()"))
    print('10. loups pas notés');ev("(()=>{S=fresh();S.comp={loup:2,colosse:1,villageois:4};S.players=%s.slice(0,7).map((n,i)=>({id:i+1,name:n}));P(3).role='colosse';S.n=2;S.phase='nuit';S.a={};S.step='loups';home=false;draw()})()"%NB);nx('pick','Cleo');c('next');print('  ',ev("S.step"),[x for x in g.locator('.cercle button:not([disabled])').all_inner_texts()])
    print(e);b.close()
