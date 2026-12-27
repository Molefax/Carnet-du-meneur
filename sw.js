// garde l'appli sur le téléphone : réseau d'abord pour avoir les mises à jour, copie locale sinon
const C='carnet-ee7d93a0',F=['./','index.html','manifest.webmanifest','icone-192.png','icone-512.png'],I=["img/ancien.webp", "img/ancien1.webp", "img/ange.webp", "img/artificier.webp", "img/autre.webp", "img/bouc.webp", "img/chasseur.webp", "img/chevalier.webp", "img/chienloup.webp", "img/colosse.webp", "img/comedien.webp", "img/corbeau.webp", "img/cupidon.webp", "img/enfant.webp", "img/fille.webp", "img/flute.webp", "img/freres.webp", "img/gitane.webp", "img/gml.webp", "img/idiot.webp", "img/infecte.webp", "img/ipl.webp", "img/juge.webp", "img/lgb.webp", "img/loup.webp", "img/loupne.webp", "img/marion1.webp", "img/marionnettiste.webp", "img/mere.webp", "img/ours.webp", "img/pyromane.webp", "img/renard.webp", "img/salvateur.webp", "img/sectaire.webp", "img/servante.webp", "img/singe.webp", "img/soeurs.webp", "img/sorciere.webp", "img/villageois.webp", "img/voleur.webp", "img/voyante.webp", "img/vv.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F).then(()=>Promise.all(I.map(u=>c.add(u).catch(()=>{}))))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // les illustrations ne changent pas : copie du téléphone d'abord
  if(e.request.url.includes('/img/')){e.respondWith(caches.open(C).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))));return}
  const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  const lent=new Promise((_,no)=>setTimeout(no,2500));
  e.respondWith(Promise.race([net,lent]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||net)))});
