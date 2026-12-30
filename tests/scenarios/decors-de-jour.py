from playwright.sync_api import sync_playwright as sp
import os
with sp() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':380,'height':800});e=[];g.on('pageerror',lambda q:e.append(str(q)[:200]))
    s=open(APPLI+'/index.html').read();k='else start(hot?.data);';open(APPLI+'/_t.html','w').write(s.replace(k,k+'window.__e=s=>eval(s);'))
    g.goto('file://'+APPLI+'/_t.html',wait_until='domcontentloaded')
    print(g.evaluate('s=>window.__e(s)',"""(()=>{const o=[],u=()=>getComputedStyle($('hd')).backgroundImage.split('/').pop().replace('")','');
const jeu=()=>{S=fresh();S.gid=1;const r=['loup','idiot','bouc','colosse','servante','chasseur','villageois','villageois'];S.comp={};r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:'ABCDEFGH'[i],role:x}));S.n=1;S.phase='jour';home=false;tab='partie';S.voted=false;sel=null};
jeu();draw();o.push('jour '+u());vote(2);draw();o.push('idiot gracié '+u()+' '+P(2).graced+P(2).noVote);
S.n=2;S.voted=true;draw();o.push('jour suivant '+u());
for(const[t,x]of[['chasseur',6],['colosse',4],['bouc',3],['serv',7],['cap',7]]){jeu();S.q=[{t,id:x}];draw();o.push(t+' '+u())}
return o.join(' | ')})()"""),e);b.close()
