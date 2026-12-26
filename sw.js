// garde l'appli sur le téléphone : réseau d'abord pour avoir les mises à jour, copie locale sinon
const C='carnet-1',F=['./','index.html','manifest.webmanifest','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  const lent=new Promise((_,no)=>setTimeout(no,2500));
  e.respondWith(Promise.race([net,lent]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||net)))});
