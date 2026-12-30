import re,sys
from playwright.sync_api import sync_playwright as sp
F=APPLI+'/index.html'
with sp() as p:
    b=p.chromium.launch();e=[];g=b.new_context(viewport={'width':380,'height':800}).new_page();g.on('pageerror',lambda q:e.append(str(q)[:300]));s=open(F).read();k='else start(hot?.data);';assert s.count(k)==1;s=s.replace(k,k+'window.__e=s=>eval(s);')
    T=APPLI+'/_t.html';open(T,'w').write(s);g.goto('file://'+T,wait_until='domcontentloaded')
    print(g.evaluate('s=>window.__e(s)','''(()=>{
const out=[];const noms='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const jeu=(k,n)=>{const r=['loup','loup',k,...(k==='soeurs'?['soeurs']:k==='freres'?['freres','freres']:[]),'chasseur','villageois','villageois','villageois','villageois'];
  S=fresh();S.gid=1;S.comp={};r.forEach(x=>S.comp[x]=(S.comp[x]||0)+1);S.players=r.map((x,i)=>({id:i+1,name:noms[i],role:x}));S.n=n;S.phase='nuit';S.a={};home=false;tab='partie'};
const nuitDe={soeurs:3,freres:3,lgb:2,artificier:2,mere:1};
const ks=ORDER.filter(k=>k[0]!=='@'&&!['loups','boulanger'].includes(k));
const voir=(k,cas)=>{const st=steps(),ok=st.includes(k);let t='',c=0;if(ok){S.step=k;draw();t=document.querySelector('#m').innerText;c=document.querySelectorAll('#m .cercle button, #m [data-a=pick], #m [data-a=com]').length}
  const note=/Appelle-le quand même/.test(t);out.push([k,cas,ok?'appelé':'PAS APPELÉ',note?'note':'SANS NOTE',c?c+' choix':'',muet(k)?'':'compté comme oubli'].filter(Boolean).join(' | '))};
for(const k of ks){const n=nuitDe[k]||3,v=!wolfCard(k);
  if(v){jeu(k,n);S.players.forEach(p=>{if(p.role===k)p.nul=true});voir(k,'Mère des Loups')}
  if(role(k).camp==='v'){jeu(k,n);S.noPow=true;voir(k,'mort de l’Ancien')}}
for(const [k,u] of [['renard',{renard:1}],['sorciere',{soin:1,poison:1}],['singe',{singe:1}],['pyromane',{pyro:1}]]){jeu(k,3);S.used=u;voir(k,'déjà utilisé')}
jeu('comedien',3);S.com3=['voyante','corbeau','renard'];S.comU=['voyante','corbeau','renard'];voir('comedien','déjà utilisé');
jeu('flute',3);S.players[2].turned=true;voir('flute','infecté');
jeu('gml',3);S.wolfDead=true;S.players[4].dead='vote';S.players[4].role='enfant';S.players[4].turned=true;out.push('gml, Enfant Sauvage transformé mort : '+(steps().includes('gml')?'appelé':'plus appelé'));
jeu('gml',3);S.wolfDead=true;S.players[4].dead='vote';S.players[4].role='chienloup';S.players[4].choice='loup';out.push('gml, Chien-Loup (loup) mort : '+(steps().includes('gml')?'appelé':'plus appelé'));S.wolfDead=false;S.players[4].choice='chien';out.push('gml, Chien-Loup (chien) mort : '+(steps().includes('gml')&&!inactif('gml')?'appelé, actif':'plus appelé'));for(const[c,t,i,x]of[['loup'],['chien'],['chien',1,1],['chien',1,'t'],[null],[null,1,1],['loup',0,0,3]])out.push('  Chien-Loup '+[c,t?'changé':'',x?'carte prise':''].filter(Boolean).join(' ')+' → '+(statut({dead:'vote',role:'chienloup',choice:c,turned:!!t,inf:i,pris:x})||'(rien)'));
{const t=(m,d)=>{S=fresh();S.gid=1;S.comp={loup:1,enfant:1,sorciere:1,villageois:4};S.players=['loup','enfant','sorciere','villageois','villageois','villageois','villageois'].map((r,i)=>({id:i+1,name:noms[i],role:r}));P(2).model=4;S.n=2;S.phase='nuit';S.a={};home=false;m();if(d){S.step='loups';dawn();draw();out.push('  réveil : '+document.querySelector('#m section').innerText.replace(/\\n+/g,' '));lever(S.dawn.d);S.dawn=null;S.phase='jour';S.q=[];}draw();out.push('  jour : '+document.querySelector('#m .note').innerText.replace(/\\n+/g,' '))};
out.push('Enfant dévoré, pas transformé');t(()=>{S.a={loups:2}},1);out.push('Modèle dévoré et Enfant empoisonné la même nuit');t(()=>{S.a={loups:4,poison:2}},1);out.push('Enfant transformé, éliminé au vote');t(()=>{S.phase='jour';P(2).turned=true;kill(2,'vote');S.voted=true;S.q=[]});out.push('Enfant pas transformé, éliminé au vote');t(()=>{S.phase='jour';kill(2,'vote');S.voted=true;S.q=[]})}
jeu('gml',3);S.wolfDead=true;S.players[4].dead='vote';S.players[4].turned=true;out.push('gml, infecté mort (annoncé) : '+(steps().includes('gml')?'appelé':'plus appelé'));
for(const k of ks){jeu(k,nuitDe[k]||3);S.comp.voleur=1;S.players.forEach(p=>{if(p.role===k)p.role='villageois'});voir(k,'au centre')}
jeu('gml',3);S.wolfDead=true;S.players[0].dead='vote';out.push('gml, loup connu mort : '+(steps().includes('gml')?'appelé':'plus appelé'));
// roles encore actifs : aucun faux message
for(const k of ks){jeu(k,nuitDe[k]||3);if(!steps().includes(k)){out.push(k+' actif PAS APPELÉ');continue}S.step=k;draw();if(/quand même/.test(document.querySelector('#m').innerText))out.push(k+' actif FAUX MESSAGE')}
jeu('sorciere',3);S.players[2].dead='vote';S.players[2].quand='Jour 1';out.push('sorcière morte : '+(steps().includes('sorciere')?'APPELÉE':'plus appelée'));
// le matin, l'ours
jeu('ours',3);S.players[2].nul=true;S.step=steps()[0];dawn();draw();out.push('ours sans pouvoir : '+[...document.querySelectorAll('#m .note')].map(x=>x.innerText.replace(/\\n+/g,' ')).join(' || '));
return out.join('\\n')})()'''));print('erreurs',e)
    b.close()
