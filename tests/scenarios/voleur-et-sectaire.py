import re,time
from playwright.sync_api import sync_playwright as sp
F='file://'+APPLI+'/index.html'
with sp() as p:
    b=p.chromium.launch()
    def partie(nom,R,noms,mids,choix=None,shot=0):
        e=[];g=b.new_context(viewport={'width':380,'height':800},device_scale_factor=2).new_page();g.set_default_timeout(3000);g.on('pageerror',lambda q:e.append(str(q)[:300]));g.goto(F,wait_until='domcontentloaded')
        c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=re.compile('^'+m)).last.click()
        st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S");dc=lambda:g.evaluate("getComputedStyle(document.getElementById('hd')).backgroundImage.split('/').pop().replace('\")','')")
        print('=====',nom);c('neuve')
        for r,q in R:
            if g.locator(f'[data-a=more][data-v={r}]:visible').count()==0:g.evaluate("document.querySelector('[data-p=lx]').open=true")
            for _ in range(q):g.locator(f'[data-a=more][data-v={r}]').click()
        c('toJoueurs');g.fill('#na',noms);g.press('#na','Enter');c('toPret');c('toNuit0');print('phase',st()['phase'],dc())
        if st()['phase']=='centre':
            print(' bouton vide:',g.inner_text('footer').replace('\n',' | '))
            for i,m in enumerate(mids):
                nx('mid',m)
                if i==0:print(' bouton 1:',g.inner_text('footer').replace('\n',' | '),g.locator('footer .main').is_disabled())
            print(' notes:',[x.replace('\n',' ') for x in g.locator('.note:visible').all_inner_texts()],st().get('mid'))
            if shot:time.sleep(.6);g.screenshot(path='t35_centre.png',full_page=True)
            c('midok')
        return g,c,nx,st,dc,e
    # 1. Voyante et Villageois au centre, le Voleur prend la Voyante, avec Sectaire
    g,c,nx,st,dc,e=partie('Voleur prend la Voyante + Sectaire',[('loup',2),('voyante',1),('sorciere',1),('voleur',1),('sectaire',1),('chasseur',1),('villageois',4)],'Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian',['Voyante','Villageois'],shot=1)
    M={'loup':['Ana','Bob'],'sorciere':['Dan'],'sectaire':['Fred'],'chasseur':['Eva'],'voleur':['Hal']}
    while st()['phase']=='nuit0':
        z=st()['z']
        for q in M.get(z,[]):nx('set0',q)
        if z=='voleur':
            time.sleep(.5);g.screenshot(path='t35_voleur.png',full_page=True);nx('vol','Voyante');print(' centre',st()['center'],'Hal',[p['role'] for p in st()['players'] if p['name']=='Hal']);nx('vol','Villageois');print(' centre',st()['center']);nx('vol','Il garde');print(' centre',st()['center']);nx('vol','Voyante');print(' centre',st()['center'])
        if z=='sectaire':
            g.fill('#sectT','Ceux qui portent des lunettes');
            for q in('Ana','Dan','Gus'):nx('sect',q)
            print(' sectaire:',st().get('sectT'),st()['sect'],'| champ',g.input_value('#sectT'));time.sleep(.5);g.screenshot(path='t35_sectaire.png',full_page=True)
        print('  ',z,dc(),[x.replace('\n',' ')[:110] for x in g.locator('.note:visible').all_inner_texts()],'choisi:',g.locator('.cercle [aria-pressed=true]').all_inner_texts());c('next0')
    print([(p['name'],p.get('role')) for p in st()['players']]);print(' tête:',g.inner_text('#su'))
    g.locator('nav button',has_text='Village').click();print(' village:',g.inner_text('#m')[-260:].replace('\n',' | '),g.input_value('#sectT'));g.locator('nav button',has_text='Partie').click();c('nuit1')
    while st()['phase']=='nuit':
        k=st()['step'];print('  nuit',k,[x.replace('\n',' ')[:120] for x in g.locator('.note:visible').all_inner_texts()])
        if k=='loups':nx('pick','Eva')
        c('next')
    c('apply');print(' file:',st()['q'],dc());g.screenshot(path='t35_chasseur.png');nx('tir','Gus')
    while st()['q']:c('qdone')
    print(' après',dc(),[x['t'] for x in st()['log'] if x['w']=='Début'],e)
    # 2. deux loups au centre
    g,c,nx,st,dc,e=partie('Deux loups au centre',[('loup',3),('voleur',1),('renard',1),('villageois',4)],'Ana,Bob,Cleo,Dan,Eva,Fred,Gus',['Loup-Garou','Loup-Garou'])
    M={'loup':['Ana'],'renard':['Bob'],'voleur':['Cleo']}
    while st()['phase']=='nuit0':
        z=st()['z']
        for q in M.get(z,[]):nx('set0',q)
        if z=='voleur':print(' choix:',g.locator('[data-a=vol]').all_inner_texts(),[x.replace('\n',' ') for x in g.locator('.note:visible').all_inner_texts()]);nx('vol','Loup');print(st()['center'])
        print('  ',z,g.inner_text('#m')[:140].replace('\n',' | '));c('next0')
    print([(p['name'],p.get('role')) for p in st()['players']],g.inner_text('#su'),e)
    # 3. Voleur et Cupidon au centre, puis correction
    g,c,nx,st,dc,e=partie('Voleur et Cupidon au centre',[('loup',1),('ipl',1),('voleur',1),('cupidon',1),('chasseur',1),('villageois',4)],'Ana,Bob,Cleo,Dan,Eva,Fred,Gus',['Voleur','Cupidon'])
    while st()['phase']=='nuit0':
        z=st()['z'];print('  ',z,[x.replace('\n',' ')[:130] for x in g.locator('.note:visible').all_inner_texts()],'cercle',g.locator('.cercle').count())
        for q in {'loup':['Ana','Bob'],'chasseur':['Cleo']}.get(z,[]):nx('set0',q)
        c('next0')
    print([(p['name'],p.get('role')) for p in st()['players']],g.inner_text('#su'),e)
    # 4. Infect Père et Chasseur au centre : pas d'infection possible
    g,c,nx,st,dc,e=partie('Infect Père au centre, sans échange',[('loup',1),('ipl',1),('voleur',1),('chasseur',1),('voyante',1),('villageois',4)],'Ana,Bob,Cleo,Dan,Eva,Fred,Gus',['Infect','Chasseur'])
    seen=[]
    while st()['phase']=='nuit0':
        z=st()['z'];seen.append(z)
        for q in {'loup':['Ana'],'voyante':['Bob'],'voleur':['Cleo']}.get(z,[]):nx('set0',q)
        if z=='loup':print('  loup:',g.inner_text('#m')[:160].replace('\n',' | '))
        c('next0')
    print(seen,[(p['name'],p.get('role')) for p in st()['players']],g.inner_text('#su'));c('nuit1')
    while st()['phase']=='nuit':
        if st()['step']=='loups':nx('pick','Gus');print('  infecter proposé:',g.locator('[data-a=infect]').count())
        c('next')
    print(e)
    # 5. sans noter les cartes
    g,c,nx,st,dc,e=partie('Sans noter',[('loup',1),('voleur',1),('voyante',1),('villageois',4)],'Ana,Bob,Cleo,Dan,Eva',[]);print(st()['z'],st().get('center'))
    nx('set0','Eva');print(g.locator('[data-a=vol]').count(),'choix');c('toMid');print(st()['phase']);nx('mid','Voyante');nx('mid','Villageois');nx('mid','Voyante');print(st()['mid']);nx('mid','Villageois');print(st()['mid']);nx('mid','Villageois');nx('mid','Villageois');print(st()['mid']);nx('mid','Voyante');c('midok');print(st()['z'],st()['center'],[(p['name'],p.get('role')) for p in st()['players']],e)
    b.close()
