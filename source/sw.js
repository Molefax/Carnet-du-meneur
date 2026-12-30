// Garde l'appli sur le téléphone, pour jouer hors ligne.
//   la page     : le réseau d'abord, pour avoir les mises à jour ; après 2,5 s ou hors ligne, la copie du téléphone
//   les images  : la copie du téléphone d'abord. Chacune est rangée avec son empreinte : après une mise à jour,
//                 seules celles qui ont changé sont retéléchargées
//   les polices : la copie du téléphone d'abord, rafraîchie sans attendre
const FICHIERS = LISTE_FICHIERS; // { 'img/loup.webp': 'empreinte', … }, rempli par outils/construire.py
const PAGES = ['./', 'index.html', 'manifest.webmanifest'];
const [PAGE, IMAGES, POLICES] = ['carnet-page', 'carnet-images', 'carnet-polices'];
const adresse = f => new URL(`${f}?${FICHIERS[f]}`, registration.scope).href;

addEventListener('install', e => {
  skipWaiting();
  e.waitUntil(
    (async () => {
      await (await caches.open(PAGE)).addAll(PAGES.map(u => new Request(u, { cache: 'reload' })));
      const c = await caches.open(IMAGES), deja = new Set((await c.keys()).map(r => r.url));
      // une image qui ne passe pas n'empêche pas l'installation : elle sera demandée au moment de l'afficher
      await Promise.all(Object.keys(FICHIERS).map(adresse).filter(u => !deja.has(u)).map(u => c.add(u).catch(() => {})));
    })(),
  );
});

addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (![PAGE, IMAGES, POLICES].includes(k)) await caches.delete(k);
      const c = await caches.open(IMAGES), utiles = new Set(Object.keys(FICHIERS).map(adresse));
      for (const r of await c.keys()) if (!utiles.has(r.url)) await c.delete(r);
      await clients.claim();
    })(),
  ),
);

// va chercher sur le réseau et range la réponse
const reseau = async (cache, cle, demande) => {
  const r = await fetch(demande);
  if (r.ok) await (await caches.open(cache)).put(cle, r.clone());
  return r;
};

addEventListener('fetch', e => {
  const { request: q } = e, u = new URL(q.url);
  if (q.method !== 'GET') return;
  const f = u.href.startsWith(registration.scope) ? u.pathname.slice(new URL(registration.scope).pathname.length) : '';
  if (FICHIERS[f]) {
    const a = adresse(f);
    e.respondWith(caches.match(a, { cacheName: IMAGES }).then(r => r || reseau(IMAGES, a, a)));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    const neuf = reseau(POLICES, q.url, new Request(q.url, { mode: 'cors', credentials: 'omit' }));
    e.waitUntil(neuf.catch(() => {}));
    e.respondWith(caches.match(q.url, { cacheName: POLICES }).then(r => r || neuf));
  } else if (f || u.href === registration.scope) {
    // no-cache : sans ça, le navigateur peut resservir pendant 10 minutes la version d'avant une mise à jour
    const cle = q.mode === 'navigate' ? registration.scope : q, neuf = reseau(PAGE, cle, new Request(q.url, { cache: 'no-cache' }));
    e.waitUntil(neuf.catch(() => {}));
    const attente = new Promise((_, trop) => setTimeout(trop, 2500));
    e.respondWith(
      Promise.race([neuf, attente]).catch(() => caches.match(cle, { cacheName: PAGE, ignoreSearch: true }).then(r => r || neuf)),
    );
  }
});
