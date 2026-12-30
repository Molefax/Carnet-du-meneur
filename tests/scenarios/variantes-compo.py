# variantes : compo, puis hasard dans chaque variante
import random,re,sys
from playwright.sync_api import sync_playwright as sp
IDS='moisson doubleje fascin peste lune paslui bougies murs hameaux doublure sansegal menace crocs'.split()
with sp() as p:
    b=p.chromium.launch(args=["--js-flags=--no-maglev --no-turbofan"]); errs=[]
    def page():
        g=b.new_context(viewport={'width':360,'height':760},device_scale_factor=2).new_page(); g.set_default_timeout(4000);g.on('pageerror',lambda e:errs.append(str(e)[:300])); g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded'); return g
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    g=page();c('neuve')
    print('options',g.locator('#va option').count())
    for i in IDS:   # vide
        g.select_option('#va',i);s=st();print(f'{i:10} vide  ->',s['comp'],'|',s.get('vaT'),'|',g.locator('.n-f').first.inner_text().replace('\n',' ')[:90] if g.locator('.n-f').count() else '')
    g.select_option('#va','');print('aucune ->',st()['comp'])
    g.locator('[data-a=auto][data-v=hab]').click();base=st()['comp'];print('base',base,sum(base.values()))
    for i in IDS:
        g.select_option('#va',i);s=st();print(f'{i:10} plein ->',sum(s['comp'].values()),s.get('vaT'),'|',g.locator('.n-f').first.inner_text().replace('\n',' ')[:90] if g.locator('.n-f').count() else '')
    g.select_option('#va','');print('retour identique',st()['comp']==base)
    for i in IDS:
        g.select_option('#va',i)
        for v in('hab','var','sur'):
            g.locator(f'[data-a=auto][data-v={v}]').click();s=st();k=g.locator('.n-f').count();w=g.locator('footer .main').is_enabled()
            if k or not w:print('KO',i,v,s['comp'],k,w)
    N=1
    for i in IDS:
        for seed in range(N):
            g=page();c('neuve');g.select_option('#va',i);g.locator(f"[data-a=auto][data-v={['hab','var','sur'][seed%3]}]").click()
            c('toJoueurs');c('demo');c('toPret');c('toNuit0')
            g.evaluate("""seed=>{let r=seed*7919+13;const R=()=>(r=(r*16807)%2147483647)/2147483647;
              for(let i=0;i<1300;i++){const d=document.querySelector('dialog');if(d.open){const ec=[...d.querySelectorAll('[data-a=evp]:not([disabled]),[data-a=evn],[data-a=evt]')];if(ec.length){ec[Math.floor(R()*ec.length)].click();continue}R()<.5&&d.querySelector('[data-a=close]')?d.querySelector('[data-a=close]').click():(d.querySelector('form')?d.querySelector('form').requestSubmit():d.close());continue}
              if(document.querySelector('header h1').textContent==='Fin de partie')break;
              const b=[...document.querySelectorAll('main [data-a],footer [data-a]')].filter(b=>!b.disabled&&!['undo','stop','again','menu','memes','zero','cacher'].includes(b.dataset.a)&&!(['end','open','tab','goto','prev0'].includes(b.dataset.a)&&R()<.9));
              const m=document.querySelector('footer .main');(m&&!m.disabled&&R()<.35?m:b[Math.floor(R()*b.length)])?.click()}}""",seed+sum(map(ord,i))%50)
            s=st();print(f"{i:10}",seed,s['phase'],s['n'],s.get('win'),sum(1 for x in s['players'] if x.get('dead')),'/',len(s['players']),g.evaluate('document.documentElement.scrollWidth'));g.context.close()
    print('ERR',set(errs));b.close()
