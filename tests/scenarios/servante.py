import re
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch(); e=[]
    def jeu(cartes,m,lov=None):
        g=b.new_context(viewport={'width':380,'height':800}).new_page();g.on('pageerror',lambda x:e.append(str(x)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
        g.c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click(timeout=3000)
        g.nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click(timeout=3000)
        g.st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
        g.J=lambda n:next(x for x in g.st()['players'] if x['name']==n)
        g.c('neuve')
        for k in cartes: g.locator(f'[data-a=more][data-v={k}]').click()
        g.c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian,Jo');g.press('#na','Enter');g.c('toPret');g.c('toNuit0')
        while g.st()['phase']=='nuit0':
            for n in m.get(g.st()['z'],[]): g.nx('set0',n)
            g.c('next0')
        g.c('nuit1');return g
    def nuit(g,v=None):
        o=[]
        while g.st()['phase']=='nuit':
            o.append(g.st()['step'])
            if g.st()['step']=='loups':
                if v: g.nx('pick',v)
                o.append([t.replace('\n',' | ') for t in g.locator('.n-f').all_inner_texts()])
            g.c('next')
        g.c('apply');return o
    B=['loup','loup','servante','chasseur','sorciere']+['villageois']*5;M={'loup':['Ana','Bob'],'servante':['Cleo'],'chasseur':['Dan'],'sorciere':['Eva']}
    g=jeu(B,M);nuit(g);g.nx('vsel','Dan');g.c('vote');g.screenshot(path='r1.png');g.locator('[data-c=serv]').check();g.screenshot(path='r2.png');g.c('servok')
    print('chasseur repris:',g.J('Cleo')['role'],g.J('Dan')['dead'],'file',g.st()['q'],g.st()['voted']);g.c('night');nuit(g,'Cleo');print('puis Cleo devoree:',[q['t'] for q in g.st()['q']])
    g=jeu(B,M);nuit(g);g.nx('vsel','Dan');g.c('vote');g.c('servok');print('non coche:',[q['t'] for q in g.st()['q']],g.J('Cleo')['role'])
    g=jeu(B,M);nuit(g);g.nx('vsel','Ana');g.c('vote');g.locator('[data-c=serv]').check();g.c('servok');print('loup repris:',g.J('Cleo')['role'],g.locator('#su').inner_text());g.c('night');print(nuit(g,'Fred'))
    M2={k:v for k,v in M.items() if k!='servante'}
    B3=[x for x in B if x!='villageois']+['villageois']*4+['corbeau'];g=jeu(B3,M2);nuit(g);g.nx('vsel','Dan');g.c('vote');g.locator('[data-c=serv]').check();print('non notee, bouton bloque:',g.locator('[data-a=servok]').is_disabled());g.nx('servq','Hal');g.c('servok');print(g.J('Hal')['role'])
    g=jeu(B,M);nuit(g,'Cleo');g.nx('vsel','Dan');g.c('vote');print('servante morte:',[q['t'] for q in g.st()['q']])
    print(e);b.close()
