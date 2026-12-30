from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();e=[]
    for n,W in((6,360),(12,380),(18,360),(24,360)):
        g=b.new_context(viewport={'width':W,'height':800}).new_page();g.set_default_timeout(3000);g.on('pageerror',lambda x:e.append(str(x)[:300]));g.goto('file://'+APPLI+'/index.html',wait_until='domcontentloaded')
        c=lambda a:g.locator(f'[data-a="{a}"]:visible').first.click()
        ov=lambda:g.evaluate("(()=>{const o=[];document.querySelectorAll('.cercle').forEach(c=>{const l=[...c.children].map(x=>[x.textContent,x.getBoundingClientRect(),x.className]).filter(x=>x[2]!='mil');l.forEach((a,i)=>l.forEach((b,j)=>{if(j>i&&a[1].left<b[1].right-1&&b[1].left<a[1].right-1&&a[1].top<b[1].bottom-1&&b[1].top<a[1].bottom-1)o.push(a[0]+'/'+b[0])}))});return [o,[...document.querySelectorAll('.cercle')].map(x=>x.offsetHeight),document.documentElement.scrollWidth]})()")
        c('neuve')
        for k in ['loup','loup','voyante','sorciere']+['villageois']*(n-4): g.locator(f'[data-a=more][data-v={k}]').click()
        c('toJoueurs');g.fill('#na',','.join(['Ana','Jean-Baptiste','Maximilien','Dan']+['Joueur %d'%i for i in range(5,n+1)]));g.press('#na','Enter')
        print(n,ov());g.screenshot(path=f'c{n}a.png',full_page=True)
        if n==12:
            g.locator('[data-a=place]').nth(0).click();g.locator('[data-a=place]').nth(2).click();c('tourne');print(g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S.players.map(p=>p.name).slice(0,4)"))
        c('toPret');c('toNuit0')
        while g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S.phase")=='nuit0':
            for _ in range(g.evaluate("JSON.parse(localStorage.getItem('carnet-meneur-1')).S.z")=='loup' and 2 or 1): g.locator('[data-a=set0]:not([disabled])[aria-pressed=false]').first.click()
            c('next0')
            if n in(12,24) and g.locator('[data-a=set0]').count(): g.screenshot(path=f'c{n}b.png',full_page=True)
        c('nuit1');c('next');g.locator('[data-a=pick]:not([disabled])').nth(2).click();g.screenshot(path=f'c{n}c.png',full_page=True);print(ov());c('next');c('next');c('apply');g.screenshot(path=f'c{n}d.png',full_page=True)
        g.locator('[data-a=tab][data-v=village]').click();g.screenshot(path=f'c{n}e.png');print(ov())
    print(e);b.close()
