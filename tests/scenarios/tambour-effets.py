import re,sys
from playwright.sync_api import sync_playwright as sp
N='Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian,Jo,Kim,Lou'.split(',')
with sp() as p:
    b=p.chromium.launch(); e=[]
    def jeu(cartes,m):
        g=b.new_context(viewport={'width':380,'height':800}).new_page();g.set_default_timeout(3000);g.on('pageerror',lambda x:(e.append(str(x)[:300]),print('ERR',x)));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
        g.c=lambda a:((a=='evl' and g.locator('[data-a=evl]:visible').count()==0 and g.locator('#f-tamb .pli').click()),g.locator(f'[data-a="{a}"]:visible').first.click())
        g.nx=lambda a,n:g.locator(f'[data-a={a}]:visible',has_text=re.compile('^'+n)).last.click()
        g.st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
        g.J=lambda n:next(x for x in g.st()['players'] if x['name']==n)
        g.t=lambda s:[x.replace('\n',' | ') for x in g.locator(s).all_inner_texts()]
        g.L=lambda a:g.t(f'[data-a={a}]:visible')
        g.c('neuve')
        if 'fille' in cartes: g.evaluate("document.querySelector('[data-p=lx]').open=true")
        for k in cartes+['villageois']*(12-len(cartes)): g.locator(f'[data-a=more][data-v={k}]').click()
        g.c('toJoueurs');g.fill('#na',','.join(N));g.press('#na','Enter');g.c('toPret');g.c('toNuit0')
        while g.st()['phase']=='nuit0':
            for n in m.get(g.st()['z'],[]): g.nx('lover' if g.st()['z']=='lovers' else 'set0',n)
            g.c('next0')
        g.nx('elec','Lou');g.c('tambo');g.nx('tamb','Kim');g.c('nuit1');return g
    def nuit(g,d,ap=True):
        o=[]
        while g.st()['phase']=='nuit':
            k=g.st()['step'];o.append(k)
            for a,v in d.get(k,[]):
                if a=='?': print('   ',k,'choix:',g.L(v),'| notes:',g.t('.n-s'),g.t('.n-m'))
                elif a=='shot': g.screenshot(path=v,full_page=True)
                elif v: g.nx(a,v)
                else: g.c(a)
            g.c('next')
        x=g.st()['dawn'];print('  tours',o,'morts',[(N[y['id']-1],y['c']) for y in x['d']],[y['n']+' '+y['t'] for y in x['info']])
        if ap: g.c('apply')
    def carte(g,nom,qui=[],fin=None,shot=None):
        g.c('evl');g.locator('[data-a=evp]',has_text=nom).first.click();g.c('evn')
        for n in qui: g.nx('evw',n)
        if shot: g.screenshot(path=shot,full_page=True)
        if fin: g.c(fin)
    def m(t): print('\n#',t)
    B=['loup','loup','voyante','sorciere','chasseur','salvateur'];M={'loup':['Ana','Bob'],'voyante':['Cleo'],'sorciere':['Dan'],'chasseur':['Eva'],'salvateur':['Fred']}
    m('chasse');g=jeu(B,M);nuit(g,{'loups':[('pick','Gus')]});carte(g,'Qui va',['Ana','Hal','Ian'],shot='z1.png');print(g.L('vsel'));g.screenshot(path='z2.png',full_page=True);g.c('novote');g.c('night');nuit(g,{'loups':[('?','pick'),('pick','Jo')]})
    m('cueillette, prefill');carte(g,'Cueillette',[],None);print([x for x in g.t('[data-a=evw][aria-pressed=true]')]);g.nx('vsel','Ana');g.c('vote');g.c('night');nuit(g,{'sorciere':[('?','potion'),('potion','Potion de mort'),('pick','Hal')]});print(g.st()['used'],g.st().get('plus'))
    m('flamme villageois');g=jeu(B,M);nuit(g,{});carte(g,'Retour de fl');g.c('novote');g.c('night');nuit(g,{'loups':[('pick','Gus'),('?','vis'),('shot','z3.png')],'sorciere':[('?','pick')]});print('Gus loup',g.J('Gus').get('turned'))
    m('flamme autre');g=jeu(B,M);nuit(g,{});carte(g,'Retour de fl');g.c('novote');g.c('night');nuit(g,{'loups':[('pick','Cleo'),('?','vis')]})
    m('spectre');g=jeu(B,M);nuit(g,{});carte(g,'Le Spectre');g.c('novote');g.c('night');nuit(g,{'loups':[('pick','Cleo'),('pick','Bob'),('?','vis')]})
    m('nuit des fous');g=jeu(B,M);nuit(g,{});carte(g,'Nuit des fous');g.c('novote');g.c('night');nuit(g,{'voyante':[('espion','Gus'),('espion','Cleo'),('?','show')],'loups':[('?','pick'),('pick','Ana')]})
    m('toucher');g=jeu(B,M);nuit(g,{});carte(g,'Toucher');g.c('novote');g.c('night');nuit(g,{'loups':[('pick','Gus'),('nt',None),('?','nt')]})
    m('jour des fous');g=jeu(['loup','loup','voyante','sorciere','chasseur','fille','cupidon'],{'loup':['Ana','Bob'],'voyante':['Cleo'],'sorciere':['Dan'],'chasseur':['Eva'],'fille':['Fred'],'cupidon':['Gus'],'lovers':['Fred','Hal']});nuit(g,{});carte(g,'Jour des fous',shot='z4.png');g.nx('vsel','Fred');g.c('vote');print('q',g.st()['q'],g.t('main h2'),'Hal mort',g.J('Hal').get('dead'));g.nx('tir','Ian');g.c('night');nuit(g,{'voyante':[('?','pick')],'sorciere':[('?','pick')]})
    m('deluge');g=jeu(B,M);nuit(g,{});carte(g,'Déluge',['Ana','Cleo','Gus','Jo']);g.screenshot(path='z5.png',full_page=True);g.c('novote');g.c('night');nuit(g,{'loups':[('?','pick'),('pick','Gus'),('?','pick'),('pick','Hal')]})
    m('cauchemar egalite');g=jeu(B,M);nuit(g,{});carte(g,'Cauchemar');g.c('acc');g.nx('aca','Eva');g.nx('aca','Gus');g.c('acc');[g.locator('[data-a=acp]').nth(i).click() for i in(0,1)];g.screenshot(path='z6.png',full_page=True);print(g.L('tous'));g.c('tous');print('q',g.st()['q'],[x['name'] for x in g.st()['players'] if x.get('dead')])
    m('mefiance');g=jeu(B,M);nuit(g,{});carte(g,'Grande m');g.nx('evw','Gus');g.nx('evw','Hal');print(g.L('tous'));g.c('tous');print([x['name'] for x in g.st()['players'] if x.get('dead')],g.st()['voted'])
    m('pile');g=jeu(B,M);nuit(g,{});carte(g,'Pile');g.nx('vsel','Gus');g.c('lance');g.screenshot(path='z7.png',full_page=True);g.nx('grace','Pile');print(g.st()['voted'],g.J('Gus').get('dead'))
    m('pacte');g=jeu(B,M);nuit(g,{});carte(g,'Pacte');g.nx('vsel','Gus');g.nx('grace','Il signe');print(g.J('Gus'))
    m('miracle');g=jeu(B,M);nuit(g,{'loups':[('pick','Cleo')]});carte(g,'Miracul',[],None,'z8.png');g.nx('mira','Cleo');print(g.J('Cleo'),g.st()['q']);g.c('novote');g.c('night');nuit(g,{})
    m('chatiment');carte(g,'Châtiment',['Eva'],None,'z9.png');g.nx('chat','Pas');print(g.st()['q'],g.J('Eva').get('dead'));g.nx('tir','Ana')
    m('philippe');carte(g,'Saint Ph',[],None);g.nx('cap','Kim');print(g.st()['q'],g.st()['cap']);print(g.t('main h2'));g.nx('stamb','Jo');g.c('evoff')
    m('spirit');carte(g,'Spirit',[],None);print(g.t('.n-f'));g.c('evoff')
    m('bourreau');carte(g,'Bourreau',['Ian']);m('petiot');carte(g,'Le Petiot',['Hal']);print(g.L('vsel'));g.nx('vsel','Ian');g.c('vote');print(g.t('main h2'));g.nx('bours','Jo');print(g.L('show'));g.c('night');nuit(g,{'loups':[('?','pick')]});print(g.t('.n-m'))
    m('nimoi+infl');carte(g,'Ni moi',['Hal']);carte(g,'Influences',['Jo']);print(g.t('.n-m'));g.screenshot(path='z10.png',full_page=True)
    m('mecont');g=jeu(B,M);nuit(g,{});carte(g,'Mécont');carte(g,'Enthou');g.nx('vsel','Gus');g.c('vote');print(g.t('.n-m'));g.c('revote');g.nx('vsel','Ana');g.c('vote');print(g.t('.n-m'),g.L('revote'))
    m('bredin');g=jeu(['loup']+['villageois']*0,{'loup':['Ana']});nuit(g,{'loups':[('pick','Gus')]});carte(g,'Méchant',['Hal'],shot='z11.png');g.c('novote');g.c('night');nuit(g,{'loups':[('?','vis')]});print(e);b.close()
