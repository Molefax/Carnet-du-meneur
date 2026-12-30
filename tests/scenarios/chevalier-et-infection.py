import re
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch(); e=[]
    N=['Ana','Bob','Cleo','Dan','Eva','Fred','Gus','Hal','Ian','Jo','Kim','Lou']
    def jeu(cartes,m,shot=False):
        g=b.new_context(viewport={'width':380,'height':800}).new_page();g.on('pageerror',lambda x:e.append(str(x)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
        g.c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click(timeout=3000)
        g.nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click(timeout=3000)
        g.st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
        g.J=lambda n:next(x for x in g.st()['players'] if x['name']==n)
        g.c('neuve')
        if shot:
            g.nx('bas','Joueurs');g.fill('#na',','.join(N));g.press('#na','Enter');g.nx('bas','Compo');print('nb propose',g.locator('.row b').first.inner_text())
        for k in cartes: g.locator(f'[data-a=more][data-v={k}]').click()
        if shot: print(g.locator('main p').first.inner_text().replace('\n',' | '));g.screenshot(path='y_1.png');g.nx('bas','Joueurs');g.screenshot(path='y_2.png')
        else: g.c('toJoueurs');g.fill('#na',','.join(N));g.press('#na','Enter')
        g.c('toPret');g.c('toNuit0')
        while g.st()['phase']=='nuit0':
            for n in m.get(g.st()['z'],[]): g.nx('set0',n)
            if g.st()['z']=='enfant': g.nx('model','Lou')
            g.c('next0')
        g.c('nuit1');return g
    def nuit(g,d):
        o=[]
        while g.st()['phase']=='nuit':
            k=g.st()['step'];o.append(k)
            for a,v in d.get(k,[]):
                if a=='faux': g.locator('[data-c=faux]').check()
                else: g.nx(a,v) if v else g.c(a)
            t=[x.replace('\n',' | ') for x in g.locator('.n-s').all_inner_texts()]
            if t: print('   ',k,t)
            g.c('next')
        d=g.st()['dawn'];print('  morts',[(N[x['id']-1],x['c']) for x in d['d']],[x['n']+' '+x['t'] for x in d['info']]);return o
    V=['villageois']
    print('A. chevalier devore, puis loup contamine = Infect Pere suppose; voisin gauche de Dan = Eva');g=jeu(['loup','ipl','gml','chevalier','enfant']+V*7,{'loup':['Eva','Fred'],'gml':['Gus'],'chevalier':['Dan'],'enfant':['Hal']},True)
    nuit(g,{'loups':[('pick','Dan')]});g.c('apply');print('rouille:',N[g.st()['rust']-1]);print(g.locator('.n-s').inner_text().replace('\n',' | '))
    g.c('acc');g.nx('aca','Ana');g.nx('aca','Bob');g.c('acc')
    for i in range(3): g.locator('[data-a=acp]').nth(0).click()
    for i in range(3): g.locator('[data-a=acp]').nth(1).click()
    print(g.locator('.acc + p').inner_text(),'chrono ouvert',g.locator('.big').count());g.screenshot(path='y_3.png',full_page=True);g.nx('vsel','Ana');g.c('vote');g.c('night')
    nuit(g,{'loups':[('pick','Ian'),('infect',None),('faux',None)]})
    print('B. contamine = Grand Mechant Loup');g=jeu(['loup','gml','chevalier','enfant']+V*8,{'loup':['Ana'],'gml':['Eva'],'chevalier':['Dan'],'enfant':['Hal']});nuit(g,{'loups':[('pick','Dan')]});g.c('apply');g.nx('vsel','Hal');g.c('vote');g.c('night');print(nuit(g,{'loups':[('pick','Ian')],'gml':[('pick','Jo')]}))
    print('C. enfant transforme mort -> GML perd');g=jeu(['loup','gml','enfant']+V*9,{'loup':['Ana'],'gml':['Eva'],'enfant':['Hal']});nuit(g,{'loups':[('pick','Lou')]});g.c('apply');g.nx('vsel','Hal');g.c('vote');g.c('night');print(nuit(g,{'loups':[('pick','Ian')]}))
    print('D. singe sur infecte');g=jeu(['loup','ipl','singe']+V*9,{'loup':['Ana','Bob'],'singe':['Cleo']});nuit(g,{'loups':[('pick','Dan'),('infect',None)]});g.c('apply');g.c('novote');g.c('night');nuit(g,{'singe':[('singe','Dan')],'loups':[('pick','Lou')]})
    print('E. corbeau');g=jeu(['loup','corbeau']+V*10,{'loup':['Ana'],'corbeau':['Bob']});nuit(g,{'corbeau':[('pick','Gus')],'loups':[('pick','Lou')]});g.c('apply');print(g.st()['acc'],g.locator('.acc').inner_text().replace('\n',' | '));g.c('chrono');g.c('trun');g.c('chrono');g.wait_for_timeout(1200);print('chrono replie',g.locator('#tm').inner_text(),e);b.close()
