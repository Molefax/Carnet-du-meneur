import re,sys
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch(); errs=[]
    g=b.new_page(viewport={'width':380,'height':780}); g.on('pageerror',lambda e:errs.append(str(e)[:300])); g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]').first.click(timeout=3000)
    nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click(timeout=3000)
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    ft=lambda:g.locator('footer .main').inner_text()
    sh=lambda n:g.screenshot(path=f'v{n}.png')
    def big(n=None):
        assert g.locator('dialog.plein[open]').count(); t=g.locator('dialog').inner_text().replace('\n',' / '); 
        if n: sh(n)
        g.locator('dialog [data-a=close]').click(); print('  écran:',t)
    c('neuve'); print(st()['phase'],ft()); sh(1)
    for k in ['loup','ipl','mere','sorciere','cupidon','ancien','renard','enfant','marionnettiste','villageois','villageois']: g.locator(f'[data-a=more][data-v={k}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian,Jo,Kim,Lou');g.press('#na','Enter');print(ft());sh(2);c('fill');print(ft());c('toPret');c('toNuit0')
    m={'loup':['Ana'],'ipl':['Bob'],'mere':['Cleo'],'sorciere':['Dan'],'cupidon':['Eva'],'lovers':['Eva','Gus'],'ancien':['Fred'],'renard':['Gus'],'enfant':['Hal'],'marionnettiste':['Ian']}
    while st()['phase']=='nuit0':
        k=st()['z']
        for n in m[k]: nx('lover' if k=='lovers' else 'set0',n)
        if k=='enfant': nx('model','Kim')
        if k=='lovers': c('vis');big()
        c('next0')
    print(st()['phase'],ft());nx('elec','Lou');sh(3);print(ft());c('nuit1')
    def night(d,shot={}):
        while st()['phase']=='nuit':
            k=st()['step']
            for a,v in d.get(k,[]):
                (nx(a,v) if v else c(a))
                if g.locator('dialog[open]').count(): big(shot.get(k+'!'))
            e=g.locator('.ecran');print(k,'|',[e.nth(i).inner_text().replace('\n',' / ') for i in range(e.count())])
            if k in shot and '?' not in k: g.set_viewport_size({'width':380,'height':1250});sh(shot[k]);g.set_viewport_size({'width':380,'height':780})
            if e.count() and k+'?' in shot: e.last.locator('button').click();big(shot[k+'?'])
            c('next')
        print(st()['phase'],st()['dawn']['info'])
    night({'loups':[('pick','Fred')],'mere':[('pick','Jo')],'renard':[('renard','Dan'),('renard','Eva'),('renard','Bob')]},{'sorciere':1,'sorciere?':2,'renard':3})
    c('apply');c('novote');c('night')
    night({'loups':[('pick','Dan'),('infect',None)],'sorciere':[('pick','Kim')],'mere':[('pick','Gus')]},{'loups':4,'loups?':5,'mere':6,'mere?':9});c('apply');c('novote');c('night')
    night({'loups':[('pick','Ian')]},{'loups':7,'loups?':8});print(errs);b.close()
