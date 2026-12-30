import re,time,json,random
from playwright.sync_api import sync_playwright as sp
random.seed(4)
R={'loup':('Loup-Garou','l'),'voyante':('Voyante','v'),'sorciere':('Sorcière','v'),'chasseur':('Chasseur','v'),'villageois':('Villageois','v'),'cupidon':('Cupidon','v')}
def partie(i,noms,win):
    rs=['loup','loup','voyante','sorciere','chasseur','cupidon']+['villageois']*9;rs=rs[:len(noms)];random.shuffle(rs);n=random.randint(2,6)
    ps=[]
    for a,r in zip(noms,rs):
        c=R[r][1];g=(c=='l')==(win=='Les loups-garous');d='' if g and random.random()<.6 else random.choice(['loups','vote','poison'])
        ps.append(dict(n=a,r=r,rn=R[r][0],c=c,l=False,a=False,k=False,dead=d,q=(random.choice(['Nuit 1','Jour 1','Nuit 2','Jour 2']) if d else ''),b=False,x=False,g=g))
    return dict(id=1700000000000+i*86400000,f=1700000000000+i*86400000+2700000,t0=1700000000000+i*86400000,win=win,n=n,log=[dict(w='Nuit 1',t='x')],ps=ps)
V=['Ana','Bob','Cléo','Dan','Eva','Fred','Gus','Hal','Ian']
H=[partie(i,random.sample(V,8) if i else ['ana']+V[1:8],random.choice(['Le village','Les loups-garous'])) for i in range(7)]+[partie(8,['Inès','Hugo','Salomé','Karim','Jeanne','Théo','Lina','Paul'],'Le village')]
H.sort(key=lambda g:-g['id'])
with sp() as p:
    b=p.chromium.launch();x=b.new_context(viewport={'width':380,'height':800},device_scale_factor=2);g=x.new_page();g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    g.add_init_script("if(!localStorage.getItem('carnet-meneur-1-hist'))localStorage.setItem('carnet-meneur-1-hist',%s)"%json.dumps(json.dumps(H)))
    g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=re.compile('^'+m)).last.click()
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S");pe=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1-perso'))")
    c('hist');c('stats');print(g.inner_text('#m')[:1500].replace('\n',' | '));time.sleep(.3);g.screenshot(path='t38_stats.png',full_page=True);c('hist');c('menu')
    # compos
    c('neuve')
    for r,q in [('loup',2),('voyante',1),('sorciere',1),('chasseur',1),('villageois',2)]:
        for _ in range(q):g.locator(f'[data-a=more][data-v={r}]').click()
    c('cpn');g.fill('#cpnom','Soirée à sept');g.locator('#fcp .main').click();time.sleep(.2);print('gardée',[(k['n'],k['c']) for k in pe()['compos']],'bouton restant',g.locator('[data-a=cpn]').count())
    g.locator('[data-a=more][data-v=cupidon]').click();c('cpn');g.locator('#fcp .main').click();time.sleep(.2);print([k['n'] for k in pe()['compos']])
    g.evaluate('scrollTo(0,0)');g.screenshot(path='t38_compo.png');nx('cpo','Soirée');print('comp',st()['comp'],st().get('nb'))
    c('toJoueurs');print('habitués',g.locator('[data-a=ami]').all_inner_texts())
    for n in ['Ana','Dan','Eva']:nx('ami',n)
    g.fill('#na','Zelda, Gus');g.press('#na','Enter');nx('ami','Dan');print([q['name'] for q in st()['players']],'actifs',g.locator('[data-a=ami][aria-pressed=true]').all_inner_texts())
    g.evaluate('scrollTo(0,0)');g.screenshot(path='t38_joueurs.png')
    c('gerer');nx('amix','Hal');c('gerer');print('sans Hal',g.locator('[data-a=ami]').all_inner_texts())
    c('demo');print([(q['name'],q.get('f')) for q in st()['players']]);c('toPret');c('toNuit0')
    M={'loup':['Ana','Gus'],'voyante':['Eva'],'sorciere':['Zelda'],'chasseur':['Karim|Théo|Jeanne|Lina']}
    while st()['phase']=='nuit0':
        for q in M.get(st()['z'],[]):nx('set0',q)
        c('next0')
    print('perso',pe()['plus'],pe()['moins']);c('nuit1')
    # égalité : on tue jusqu'à 2 contre 2
    tours=0
    while tours<4 and not st().get('win'):
        while st()['phase']=='nuit':
            if st()['step']=='loups':
                l=[q for q in st()['players'] if not q.get('dead') and q.get('role') not in('loup','chasseur')]
                if l:nx('pick',l[0]['name'])
            c('next')
        c('apply')
        while st()['q']:c('qrole' if st()['q'][0]['t']=='role' else 'qdone')
        viv=[q for q in st()['players'] if not q.get('dead')];print(' jour',st()['n'],len(viv),'égalité:',[t.replace('\n',' ') for t in g.locator('.n-s:visible').all_inner_texts()],g.locator('[data-a=end]').all_inner_texts());tours+=1
        if g.locator('[data-a=end]').count():
            g.screenshot(path='t38_egal.png');c('end');break
        g.locator('[data-a=novote]:visible').first.click();c('night')
    print('fin',st()['phase'],st().get('win'),[(q['name'],q.get('role')) for q in st()['players']]);print(g.inner_text('#m')[:150].replace('\n',' | '),g.locator('[data-a=cpn]').count(),e)
    # sauvegarde puis restauration sur un téléphone vide
    t=g.evaluate("(async()=>{let r;const o=URL.createObjectURL;URL.createObjectURL=f=>{r=f;return o(f)};document.querySelector('[data-a=menu]').click();document.querySelector('[data-a=regl]').click();document.querySelector('[data-a=sv]').click();await new Promise(z=>setTimeout(z,400));return r?await r.text():''})()")
    print('fichier',len(t),list(json.loads(t).keys()) if t else None)
    y=b.new_context(viewport={'width':380,'height':800});g2=y.new_page();g2.on('pageerror',lambda q:e.append(str(q)[:300]));g2.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded');g2.locator('[data-a=regl]').click();g2.set_input_files('#svf',{'name':'s.json','mimeType':'application/json','buffer':t.encode()});g2.wait_for_selector('[data-a=rest]');print(g2.inner_text('#m')[:300].replace('\n',' | '));g2.locator('[data-a=rest]').first.click();time.sleep(.3);print(g2.locator('[role=status]').inner_text());print(g2.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1-perso'))"),e)
    b.close()
