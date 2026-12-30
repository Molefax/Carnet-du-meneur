import re
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch(); e=[]
    g=b.new_page(viewport={'width':380,'height':800});g.on('pageerror',lambda x:e.append(str(x)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:((a=='evl' and g.locator('[data-a=evl]:visible').count()==0 and g.locator('#f-tamb .pli').click()),g.locator(f'[data-a="{a}"]:visible').first.click(timeout=3000))
    nx=lambda a,n:g.locator(f'[data-a={a}]',has_text=re.compile('^'+n)).last.click(timeout=3000)
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c('neuve')
    for k in ['loup','loup','chasseur','sorciere']+['villageois']*8: g.locator(f'[data-a=more][data-v={k}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian,Jo,Kim,Lou');g.press('#na','Enter');c('toPret');c('toNuit0')
    m={'loup':['Ana','Bob'],'chasseur':['Cleo'],'sorciere':['Dan']}
    while st()['phase']=='nuit0':
        for n in m[st()['z']]: nx('set0',n)
        c('next0')
    nx('elec','Lou');c('tambo');nx('tamb','Kim');c('nuit1')
    def nuit(v):
        while st()['phase']=='nuit':
            if st()['step']=='loups':
                nx('pick',v);print('   loups:',[t.replace('\n',' | ') for t in g.locator('.n-m').all_inner_texts()])
            c('next')
    nuit('Eva');c('apply');c('evl');nx('evp','Bal');c('evt');c('evl');nx('evp','Somnamb');c('evt');c('novote');c('night');nuit('Cleo')
    print(g.locator('.n-e').inner_text().replace('\n',' | '));c('apply');o=[]
    while st()['q']:
        q=st()['q'][0];o.append(q['t'])
        if q['t']=='chasseur': nx('tir','Lou')
        elif q['t']=='carte':
            if len(o)<4: g.screenshot(path='q1.png')
            c('qdone') if o.count('carte')==1 else c('evoff')
        else: g.locator('main [data-a]').first.click()
    print('ordre',o);print(g.locator('.n-t').inner_text().replace('\n',' | ')[:300]);print([t.replace('\n',' | ') for t in g.locator('.n-m').all_inner_texts()])
    c('novote');c('night');nuit('Fred');c('apply')
    while st()['q']: print('q',st()['q'][0]['t']);g.locator('main [data-a]').first.click()
    print('lendemain:',[t.replace('\n',' | ') for t in g.locator('.n-m').all_inner_texts()],g.locator('.n-t').inner_text().replace('\n',' | '));c('evl');print('bal grisé',g.locator('[data-v=bal]').is_disabled(),e);b.close()
