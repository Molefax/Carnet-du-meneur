import re
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch(); errs=[]
    def go(cartes,noms):
        g=b.new_context(viewport={'width':380,'height':800}).new_page();g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
        g.c=lambda a:((a=='evl' and g.locator('[data-a=evl]:visible').count()==0 and g.locator('#f-tamb .pli').click()),g.locator(f'[data-a="{a}"]:visible').first.click(timeout=3000))
        g.nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click(timeout=3000)
        g.st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
        g.c('neuve')
        for k in cartes: g.locator(f'[data-a=more][data-v={k}]').click()
        g.c('toJoueurs');g.fill('#na',','.join(noms));g.press('#na','Enter');g.c('toPret');return g
    def zero(g,m):
        g.c('toNuit0')
        while g.st()['phase']=='nuit0':
            for n in m.get(g.st()['z'],[]): g.nx('set0',n)
            g.c('next0')
        g.nx('elec','Lou')
    N=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo','Kim','Lou']
    # presentation + photo
    g=go(['loup','loup','voyante','sorciere','ancien','salvateur','enfant','ipl','villageois','villageois','villageois','villageois'],N)
    g.screenshot(path='p1.png');g.c('toRoles');g.screenshot(path='p2.png',full_page=True);g.c('dia');g.screenshot(path='p3.png')
    g.screenshot(path='p4.png');pass
    g.locator('.dia [data-a=dia]').first.click();print('dernier:',g.locator('.dia h2').inner_text(),g.locator('.dia .me').inner_text());g.c('close')
    zero(g,{'loup':['Ana','Bob','Cleo'],'voyante':['Dan'],'sorciere':['Eva'],'ancien':['Fred'],'salvateur':['Gus'],'enfant':['Hal']})
    def carte(n,q): g.c('evl');g.nx('evp',n);g.c(q)
    g.c('tambo');g.nx('tamb','Kim');carte('Somnambulisme','evn');carte('Toucher','evn');carte('Déluge','evn');g.c('nuit1')
    def nuit(d,shot={}):
        while g.st()['phase']=='nuit':
            k=g.st()['step']
            for a,v in d.get(k,[]): g.nx(a,v) if v else g.c(a)
            print(' ',k,[x.replace('\n',' | ') for x in g.locator('.n-m,.n-s,.ecran').all_inner_texts()])
            if k in shot: g.screenshot(path=shot[k],full_page=True)
            g.c('next')
    print('photo hors presentation:',g.locator('img').count())
    nuit({'voyante':[('pick','Eva')],'loups':[('pick','Fred'),('infect',None),('pick','XX')][:2]},{'voyante':'p5.png','loups':'p6.png'})
    d=g.st()['dawn'];print(d['d'],d['info'],g.st()['used'],[x.get('turned') for x in g.st()['players']][5]);g.c('apply')
    carte('Mécontentement','evn');carte('Ensevelissement','evn');print([x.replace('\n',' | ') for x in g.locator('.n-m').all_inner_texts()])
    g.nx('vsel','Jo');g.c('vote');print('apres:',g.locator('.n-m').inner_text().replace('\n',' | '));g.c('revote');print('vote rouvert',g.st()['voted']);g.c('novote');g.c('night')
    nuit({'loups':[('pick','Ian')]});print(g.locator('.n-a').inner_text().replace('\n',' | '),g.locator('.n-m').all_inner_texts())
    # salvateur n'arrete pas l'infection
    g=go(['loup','ipl','salvateur','enfant','gml']+['villageois']*7,N);zero(g,{'loup':['Ana','Bob'],'gml':['Cleo'],'salvateur':['Gus'],'enfant':['Hal']});g.c('nuit1')
    nuit({'salvateur':[('pick','Jo')],'loups':[('pick','Jo'),('infect',None)]});print('protege+infecte:',g.st()['players'][9].get('turned'),g.st()['dawn']['info'],g.st()['dawn']['d'])
    g.c('apply');g.nx('vsel','Hal');g.c('vote');g.c('night');s=[]
    while g.st()['phase']=='nuit': s.append(g.st()['step']);g.c('next')
    print('apres Enfant Sauvage mort:',s,errs);b.close()
