# ancienne partie en cours, compo gardée avec variante, historique, recommencer
import json,time
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();x=b.new_context(viewport={'width':360,'height':760});g=x.new_page();g.set_default_timeout(4000);e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]))
    old={'S':{'phase':'nuit','players':[{'id':i+1,'name':n,'role':r} for i,(n,r) in enumerate(zip('Ana Bob Cleo Dan Eva'.split(),['loup','villageois','voyante','villageois','sorciere']))],'comp':{'loup':1,'villageois':2,'voyante':1,'sorciere':1},'custom':[],'n':2,'step':'voyante','a':{},'used':{},'q':[],'log':[],'votes':1,'uid':6},'H':[]}
    g.add_init_script("if(!localStorage.getItem('carnet-meneur-1'))localStorage.setItem('carnet-meneur-1',%s)"%json.dumps(json.dumps(old)))
    g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded');c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
    st=lambda:g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S")
    c('reprendre');print('ancienne partie',g.locator('#m h2').first.inner_text());c('menu');c('neuve');c('zero')
    g.select_option('#va','fascin');g.locator('[data-a=auto][data-v=hab]').click();c('cpn');g.fill('#cpnom','Fascinante');g.locator('#fcp .main').click();time.sleep(.2)
    print('gardée',g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1-perso')).compos.map(c=>c.n+' '+c.v)"));g.select_option('#va','');print(st().get('va'));g.locator('[data-a=cpo]').click();print('reprise',st().get('va'),g.locator('[data-a=cpo]').inner_text()[:60].replace('\n',' '))
    c('toJoueurs');c('demo');c('toPret');print(g.inner_text('#m')[:70].replace('\n',' '));c('toNuit0')
    while st()['phase']=='nuit0':c('next0')
    c('nuit1');c('menu');c('hist');print('histo',g.inner_text('#m')[-260:].replace('\n',' ')[:200]);print(e);b.close()
