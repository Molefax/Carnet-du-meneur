# compos : garder depuis l'historique, mémo, modifier après coup
import os,time,json
from playwright.sync_api import sync_playwright as sp
D=APPLI;K='carnet-meneur-1'
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    s=open(D+'/index.html').read();k='else start(hot?.data);';open(D+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+D+'/_t.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=m).last.click()
    pe=lambda:json.loads(g.evaluate(f"localStorage.getItem('{K}-perso')||'{{}}'")).get('compos',[]);sh=lambda n,f=False:(time.sleep(.25),g.screenshot(path=f't54_{n}.png',full_page=f))
    def fin(r,av='',comp=None):
        ev("""(()=>{S=fresh();S.gid=Date.now();S.t0=Date.now()-3e6;H=[];const r=%s;S.comp=%s||{};if(!%s)r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo'][i],role:x}));S.n=3;S.phase='fin';S.win='Le village';S.log=[];%s;home=false;tab='partie';sel=null;save();draw()})()"""%(r,json.dumps(comp),json.dumps(comp),av))
    R=['loup','loup','gml','voyante','sorciere','chasseur','cupidon','salvateur','villageois','renard']
    print('1. fin de partie');fin(R);print('  ',g.locator('[data-a=cpn]').all_inner_texts());sh('a')
    print('2. depuis l’historique');c('menu');print('   menu',g.locator('[data-a=compos]').count());c('hist');c('fiche');sh('b');c('cpn');print('  ',g.input_value('#cpnom'),g.locator('#cpd summary').inner_text(),g.locator('#fcp .dim').count());g.fill('#cpnom','Samedi à dix');g.fill('#cpmemo','Trop fort pour le village.\nEnlever le Renard, <ajouter> un loup.');sh('c');g.locator('#fcp .main').click();time.sleep(.2);print('  ',pe());print('  ',[x.replace('\n',' / ') for x in g.locator('main .cpo').all_inner_texts()],g.locator('[data-a=cpn]').count());sh('d')
    print('3. menu, modifier');c('hist');c('menu');c('compos');sh('e');c('cpe');g.locator('#cpd summary').click();g.locator('[data-a=cpm][data-v=renard]').click();g.locator('[data-a=cpp][data-v=loup]').click();g.select_option('#cpd select','soeurs');print('  ',g.locator('#cpd summary').inner_text(),g.input_value('#cpnom'),repr(g.input_value('#cpmemo'))[:40],'soeurs + désactivé',g.locator('[data-a=cpp][data-v=soeurs]').is_disabled());sh('f');g.locator('[data-a=cpm][data-v=soeurs]').click();g.locator('#fcp .main').click();time.sleep(.2);print('  ',pe()[0]['c'],pe()[0]['n'],repr(pe()[0].get('t')))
    print('   partie intacte',ev("JSON.stringify(S.comp)"))
    print('4. nouvelle partie');c('menu');c('neuve');g.locator('[data-a=zero]:visible').count() and c('zero');sh('g');c('cpo');print('  ',ev("JSON.stringify(S.comp)"),[x.replace('\n',' / ')[:120] for x in g.locator('.cpo').all_inner_texts()]);g.locator('[data-a=more][data-v=vv]:visible').count() or g.evaluate("document.querySelector('[data-p=lx]').open=true");g.locator('[data-a=more][data-v=idiot]').click();print('  ',g.locator('[data-a=cpu]').all_inner_texts(),g.locator('[data-a=cpn]').all_inner_texts());sh('h',True);c('cpu');print('  ',pe()[0]['c'].get('idiot'),repr(pe()[0].get('t'))[:30],g.locator('[data-a=cpu]').count(),g.locator('[data-a=cpn]').count())
    g.locator('[data-a=less][data-v=idiot]').click();c('cpn');print('  ',g.input_value('#cpnom'));g.locator('#fcp .main').click();time.sleep(.2);print('  ',[(x['n'],x.get('t')) for x in pe()])
    print('5. effacer');c('cpe');c('cpx');print('  ',g.locator('[data-a=cpx]').inner_text());c('cpx');print('  ',[x['n'] for x in pe()])
    print('6. ancienne partie sans compo enregistrée')
    ev("""(()=>{hist=[{id:5,f:Date.now(),t0:1,win:'Le village',n:2,log:[{w:'Début',t:'Au centre : Loup-Garou et Villageois.'},{w:'Début',t:'Bob (Voleur) prend Loup-Garou.'},{w:'Jour 1',t:'Eva (Voyante) est éliminé : Vote.'},{w:'Jour 1',t:'Dan (Servante) récupère la carte Voyante de Eva.'},{w:'Nuit 2',t:'Gus (Chasseur) est éliminé : Loups.'},{w:'Jour 2',t:'Gus revient en vie, simple Villageois (Miraculée).'}],ps:[['Ana','loup'],['Bob','loup'],['Cleo','x7'],['Dan','voyante'],['Eva','voyante'],['Fred','villageois'],['Gus','villageois']].map(([n,r])=>({n,r,rn:r==='x7'?'Barde':rn(r),c:r==='loup'?'l':'v'}))}];vue=5;home=true;draw()})()""")
    print('  ',ev("JSON.stringify(compoDe(hist[0]))"));c('cpn');print('  ',g.locator('#fcp .dim').first.inner_text(),'|',g.locator('#cpd summary').inner_text(),g.locator('#cpd li').all_inner_texts());sh('i');g.locator('#fcp .main').click();time.sleep(.2);print('  ',pe()[0])
    print('7. export / import');print('  ',ev("JSON.stringify(okPerso(net(perso)).compos.map(c=>[c.n,c.t]))"))
    print('erreurs',e);b.close()
