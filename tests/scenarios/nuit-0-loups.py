# nuit 0 : loups spéciaux d'abord, puis la meute ensemble
import os,time
from playwright.sync_api import sync_playwright as sp
D=APPLI;NB=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo','Kim','Lou']
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=m).last.click()
    def jeu(r,av='',va=''):
        ev("(()=>{S=fresh({va:'%s'||undefined});S.gid=1;H=[];const r=%s;S.comp={};r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=%s.slice(0,r.length-(S.comp.voleur?2:0)).map((n,i)=>({id:i+1,name:n}));S.phase='nuit0';S.a={};%s;S.z=rows0()[0];home=false;tab='partie';sel=null;draw()})()"%(va,r,NB,av))
    def va(z,ch=(),shot=None):
        while ev('S.z')!=z:c('next0')
        for x in ch:nx('set0',x)
        t=g.inner_text('#m').split('\n');print('  ',z,'|',' / '.join(x for x in t[2:5] if x),'| milieu:',g.locator('.mil').all_inner_texts(),'| pressés:',[x.replace('\n','=') for x in g.locator('.cercle button[aria-pressed=true]').all_inner_texts()],'| actifs:',g.locator('.cercle button:not([disabled])').count())
        if shot:g.evaluate('scrollTo(0,0)');time.sleep(.4);g.screenshot(path=shot)
    V=['villageois']*3
    print('1. tout');jeu(['loup','loup','ipl','gml','lgb','mere','chienloup','voyante','sorciere']+V);print('  ',ev('rows0().join()'))
    va('chienloup',['Ana']);print('   choix',g.locator('[data-a=choice]').all_inner_texts())
    if g.locator('[data-a=choice]').count():nx('choice','oup')
    va('lgb',['Bob']);va('ipl',['Ian'],'t52_a.png');va('gml',['Cleo']);va('mere');va('loup',[],'t52_b.png');va('loup',['Eva','Fred'],'t52_c.png');print('   rôles',ev("S.players.map(p=>p.name+':'+p.role).join()"))
    print('2. un seul loup simple');jeu(['loup','voyante']+V);print('  ',ev('rows0().join()'));va('loup',['Ana'])
    print('3. que des spéciaux');jeu(['gml','lgb','voyante']+V);print('  ',ev('rows0().join()'));va('lgb',['Ana']);va('gml',['Bob']);va('loup',[],'t52_d.png');c('next0');print('  ',ev('S.phase+S.z'))
    print('4. un spécial seul');jeu(['gml','voyante']+V);print('  ',ev('rows0().join()'))
    print('5. loups simples');jeu(['loup','loup','voyante']+V);print('  ',ev('rows0().join()'));va('loup',['Ana','Bob'])
    print('6. voleur : loup au centre');jeu(['loup','loup','gml','voleur','voyante']+V,"S.mid=['loup','villageois'];S.center=['loup','villageois']");print('  ',ev('rows0().join()'));va('voleur',['Dan']);va('gml',['Ana']);va('loup',['Bob'])
    print('7. voleur : seul loup simple au centre');jeu(['loup','gml','lgb','voleur','voyante']+V,"S.mid=['loup','villageois'];S.center=['loup','villageois']");va('lgb',['Bob']);va('gml',['Ana']);va('loup')
    print('8. gml au centre');jeu(['loup','loup','gml','voleur','voyante']+V,"S.mid=['gml','villageois'];S.center=['gml','villageois']");va('gml');va('loup',['Ana','Bob'])
    print('9. rôle perso loup');jeu(['loup','gml','voyante']+V,"S.custom=[{id:'c1',nom:'Loup Ombre',camp:'l',d:'x',when:'fin'}];S.comp.c1=1;S.players.push({id:9,name:'Zoe'})");print('  ',ev('rows0().join()'));va('gml',['Ana']);va('c1',['Bob']);va('loup',['Cleo'])
    print('10. variantes');
    for v in('peste','doubleje'):
        jeu(['loup','loup','gml','voyante']+V,'',v);print('  ',v,ev('rows0().join()'))
        if 'loup' in ev('rows0()'):va('loup')
    print('11. suite');jeu(['loup','loup','gml','lgb','voyante','sorciere']+V);va('lgb',['Ana']);va('gml',['Bob']);va('loup',['Cleo','Dan']);
    while ev('S.phase')=='nuit0':c('next0')
    c('nuit1');print('  ',ev('steps().join()'),ev('known()'),ev("S.players.map(p=>p.role).join()"))
    print('12. Infect pas noté puis retrouvé');jeu(['loup','loup','ipl','voyante']+V);va('ipl');va('loup',['Ana','Bob','Cleo']);c('prev0');va('ipl',['Bob']);va('loup');print('  ',ev("S.players.map(p=>p.role||'').join()"))
    print('13. Infect seul / au centre');jeu(['ipl','voyante']+V);print('  ',ev('rows0().join()'));va('ipl',['Ana']);jeu(['ipl','gml','voleur','voyante']+V,"S.mid=['ipl','villageois'];S.center=['ipl','villageois']");va('ipl');va('gml',['Ana']);va('loup')
    print('14. nuit avec Infect connu');jeu(['loup','ipl','voyante','sorciere','salvateur']+V);va('ipl',['Ana'],'t52_e.png');va('loup',['Bob'])
    while ev('S.phase')=='nuit0':c('next0')
    c('nuit1')
    while ev('S.step')!='loups':c('next')
    nx('pick','Cleo');print('  ',g.locator('#m h3').all_inner_texts());c('infect');g.screenshot(path='t52_f.png',full_page=True);print('  ',ev('infecte()&&nm(S.a.loups)'),'doute',ev('doute()'));ev("P(1).dead='Vote';S.a={};draw()");nx('pick','Cleo');print('   Infect mort :',g.locator('#m h3').all_inner_texts())
    print('erreurs',e);b.close()
