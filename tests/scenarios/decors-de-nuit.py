# chaque rôle appelé la nuit a son décor
from playwright.sync_api import sync_playwright as sp
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':380,'height':800});e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]))
    s=open(APPLI+'/index.html').read();k='else start(hot?.data);';open(APPLI+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+APPLI+'/_t.html',wait_until='domcontentloaded')
    print(g.evaluate('s=>window.__e(s)',"""(()=>{const o=[];const u=()=>[getComputedStyle($('hd')).backgroundImage,getComputedStyle(document.body,'::before').backgroundImage].map(x=>x.split('/').pop().replace('")',''));
S=fresh();S.gid=1;S.comp={loup:1,villageois:3};S.players=[1,2,3,4].map(i=>({id:i,name:'J'+i,role:i==1?'loup':'villageois'}));S.n=2;S.phase='nuit';S.a={};home=false;tab='partie';
for(const k of ORDER.filter(k=>k[0]!=='@')){decor(k);const[a,b]=u();if(a!=='t-'+k+'.webp'||b!=='c-'+k+'.webp')o.push(k+' '+a+' '+b)}
S.phase='nuit0';S.comp=Object.fromEntries(roles().map(r=>[r.id,1]));const sans=rows0().filter(k=>!IMAGES.has('t-'+(k==='loup'?'loups':k)));return 'nuit : '+(o.join(', ')||'tous ont leur décor')+' | nuit 0 sans décor : '+sans.length+' '+sans.join(', ')})()"""),e)
    b.close()
import os;os.remove(APPLI+'/_t.html')
