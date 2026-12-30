import re,time
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();e=[];g=b.new_context(viewport={'width':380,'height':800}).new_page();g.set_default_timeout(4000);g.on('pageerror',lambda q:e.append(str(q)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click();nx=lambda a,m:g.locator(f'[data-a={a}]:visible',has_text=re.compile('^'+m)).last.click()
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c('neuve')
    R={'loup':['Ana'],'ipl':['Bob'],'sorciere':['Dan'],'renard':['Jo'],'voyante':[],'voleur':['Hal'],'chasseur':['Eva']}
    g.evaluate("document.querySelector('[data-p=lx]').open=true") if g.locator('[data-a=more][data-v=voleur]:visible').count()==0 else 0
    for r in list(R)+['villageois']*5: g.locator(f'[data-a=more][data-v={r}]').click()
    c('toJoueurs');g.fill('#na','Ana,Bob,Cleo,Dan,Eva,Fred,Gus,Hal,Ian,Jo');g.press('#na','Enter');c('toPret');c('toNuit0')
    if st()['phase']=='centre': nx('mid','Voyante');nx('mid','Villageois');c('midok')
    while st()['phase']=='nuit0':
        z=st()['z']
        for q in R.get(z,[]): nx('set0',q)
        if z=='voleur': nx('vol','Villageois')
        c('next0')
    print([(p['name'],p.get('role')) for p in st()['players']],st().get('center'));c('nuit1')
    n=0
    while n<2 and not st().get('win'):
        n+=1;print('--- nuit',st()['n'])
        while st()['phase']=='nuit':
            k=st()['step'];t=g.locator('.note:visible').all_inner_texts();print('  ',k,'|',[x.replace('\n',' ') for x in t])
            if k=='loups':
                nx('pick','Gus' if n==1 else 'Fred')
                if n==1:c('infect')
            c('next')
        print('  aube:',g.inner_text('#m')[:400].replace('\n',' | '));g.screenshot(path=f't32_{n}.png');c('apply')
        while st()['q']: c('qdone')
        if n==1:
            nx('vsel','Gus');c('vote')
            while st()['q']: c('qdone')
            print('  vote:',g.inner_text('#m')[:300].replace('\n',' | '));g.screenshot(path='t32_v.png')
        else:
            print('  jour:',g.inner_text('#m')[:200].replace('\n',' | '));g.locator('[data-a=novote]:visible').first.click()
        if not st().get('win'):c('night')
    print([x['t'] for x in st()['log'] if 'infect' in x['t']],e);b.close()
