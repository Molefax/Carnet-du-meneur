# mémo des accusations : toucher le chiffre ouvre tous les nombres, un appui suffit
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:300]))
    g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    ev=lambda x:g.evaluate('s=>window.__e(s)',x);c=lambda a,i=0:g.locator(f'[data-a="{a}"]:visible').nth(i).click();acc=lambda:ev("S.acc.map(x=>nm(x.id)+' '+x.n).join(', ')")
    nbs=lambda:[x for x in g.locator('.nbs button').all_inner_texts()];choisi=lambda:g.locator('.nbs [aria-pressed=true]').all_inner_texts()
    def jeu(n,av=''):
        ev("(()=>{S=fresh();S.gid=1;H=[];plis={};const r=['loup','loup','voyante','corbeau','villageois','villageois','sorciere','chasseur','salvateur','renard','ancien','cupidon','ours','chevalier','idiot','flute'].slice(0,%d);r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=['Alexandre','Bob','Cléo','Dan','Eva','Fred','Gus','Hal','Ian','Jo','Kim','Léa','Max','Nina','Oli','Paul'].slice(0,r.length).map((n,i)=>({id:i+1,name:n,role:r[i]}));S.uid=20;S.n=2;S.phase='jour';S.acc=[];home=false;tab='partie';%s;draw()})()"%(n,av))
    jeu(10,"S.acc=[{id:1,n:0},{id:2,n:0}]");print('fermé',nbs(),g.locator('[data-a=acn]').first.get_attribute('aria-label'))
    c('acn');print('ouvert pour Alexandre',nbs(),'choisi',choisi());print('visibles au-dessus de la barre du bas',g.evaluate("document.querySelector('.nbs').getBoundingClientRect().bottom<=document.getElementById('ft').getBoundingClientRect().top"));g.screenshot(path='a.png')
    g.locator('[data-a=acv]',has_text='7').click();print('après 7 :',acc(),'refermé',nbs(),'| annulations',ev('H.length'))
    c('acn',1);g.locator('[data-a=acv]',has_text='10').click();print('après 10 :',acc());c('acp',1);print('+ marche encore :',acc());c('acm');print('- aussi :',acc())
    c('acn');print('rouvert',choisi());c('acn');print('refermé par le même chiffre',nbs());c('acn');c('acn',1);print('un seul ouvert',g.locator('.nbs').count(),choisi())
    c('undo');print('annuler',acc(),nbs())
    ev('S.acc[0].n=14;draw()');c('acn');print('nombre déjà plus haut',nbs()[-1],choisi());c('acx');print('accusé retiré',acc(),nbs())
    jeu(16,"S.cap=2;S.corbeau=1;S.acc=[{id:1,n:2},{id:3,n:0}];P(5).dead='vote';P(6).noVote=true");c('acn');print('16 joueurs, Capitaine et Corbeau :',nbs()[-1]);g.screenshot(path='b.png')
    print('largeur',g.evaluate("document.documentElement.scrollWidth"));c('acn',1);print('sans Corbeau',nbs()[-1]);g.locator('[data-a=acv]',has_text='9').click();ev('sel=3;A.vote()');print([x['t'].replace('\u2063','') for x in ev('S.log')][-2:]);print('erreurs',e);b.close()
