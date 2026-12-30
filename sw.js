// Garde l'appli sur le téléphone, pour jouer hors ligne.
//   la page     : le réseau d'abord, pour avoir les mises à jour ; après 2,5 s ou hors ligne, la copie du téléphone
//   les images  : la copie du téléphone d'abord. Chacune est rangée avec son empreinte : après une mise à jour,
//                 seules celles qui ont changé sont retéléchargées
//   les polices : la copie du téléphone d'abord, rafraîchie sans attendre
const FICHIERS = {"img/ancien.webp": "f6c16861", "img/ancien1.webp": "5ab665ed", "img/ange.webp": "72bc5980", "img/artificier.webp": "18877121", "img/autre.webp": "4c4dce21", "img/bouc.webp": "2c4404bc", "img/c-ancien.webp": "f7d9a7fb", "img/c-ange.webp": "282619b1", "img/c-artificier.webp": "6ef2c4b5", "img/c-aube.webp": "7b6d3c53", "img/c-bouc.webp": "023cf814", "img/c-boulanger.webp": "e0b03cb0", "img/c-chasseur.webp": "5c87a4e6", "img/c-chevalier.webp": "3f1720d0", "img/c-chienloup.webp": "9c389e10", "img/c-colosse.webp": "d83b1dc7", "img/c-comedien.webp": "8b9acbe5", "img/c-corbeau.webp": "f3140ba3", "img/c-cupidon.webp": "2ba2166b", "img/c-election.webp": "7622345e", "img/c-enfant.webp": "8c46e6dd", "img/c-fille.webp": "4aa77587", "img/c-flute.webp": "d5e1cd2b", "img/c-freres.webp": "c74acb98", "img/c-gitane.webp": "ba927dc0", "img/c-gml.webp": "7f08587d", "img/c-idiot.webp": "9764d2c5", "img/c-ipl.webp": "012b61ef", "img/c-juge.webp": "d1ede01d", "img/c-lgb.webp": "4c5469f2", "img/c-loups.webp": "0a264375", "img/c-lovers.webp": "6d30544b", "img/c-marionnettiste.webp": "f49ee1f5", "img/c-mere.webp": "30505326", "img/c-ours.webp": "f8dc7424", "img/c-pyromane.webp": "92eb79e0", "img/c-renard.webp": "f4737aa4", "img/c-salvateur.webp": "fdf5a73e", "img/c-sectaire.webp": "2ad65ad4", "img/c-servante.webp": "dfb1a76f", "img/c-singe.webp": "0143a90c", "img/c-soeurs.webp": "acc2c1f8", "img/c-sorciere.webp": "a256d6c1", "img/c-voleur.webp": "08d83789", "img/c-vote.webp": "f6fd26d6", "img/c-voyante.webp": "8daf99e7", "img/c-vv.webp": "425d2c49", "img/chasseur.webp": "bd857d5d", "img/chevalier.webp": "ff7d7beb", "img/chienloup.webp": "ae1075c7", "img/colosse.webp": "4cf622bc", "img/colosse1.webp": "6bd40382", "img/comedien.webp": "bbf25647", "img/corbeau.webp": "23c74af3", "img/cupidon.webp": "adafe2d2", "img/enfant.webp": "c4548f04", "img/fille.webp": "b1778a69", "img/flute.webp": "f0834391", "img/fond.webp": "9362b80b", "img/fond-jour.webp": "6c084dd6", "img/fond-nuit.webp": "51ed89eb", "img/freres.webp": "7be2f7f4", "img/gitane.webp": "877ecfdf", "img/gml.webp": "f497519e", "img/idiot.webp": "c4a19f04", "img/infecte.webp": "8eb68be3", "img/ipl.webp": "0313f00b", "img/juge.webp": "d3a54e2f", "img/lgb.webp": "913f4cce", "img/loup.webp": "7502c2fd", "img/loupne.webp": "99db9968", "img/marion1.webp": "f25c172c", "img/marionnettiste.webp": "12d2aa5a", "img/mere.webp": "756c481d", "img/ours.webp": "376af34e", "img/pyromane.webp": "5a905674", "img/renard.webp": "0a5455bb", "img/salvateur.webp": "b18c86e0", "img/sectaire.webp": "61bf8c6a", "img/servante.webp": "b62c8a72", "img/singe.webp": "2454a894", "img/singe1.webp": "b2793839", "img/soeurs.webp": "82914933", "img/sorciere.webp": "87bd7ebe", "img/t-ancien.webp": "464120f1", "img/t-ange.webp": "c05e5282", "img/t-artificier.webp": "6ddc8504", "img/t-aube.webp": "fd808f50", "img/t-bouc.webp": "63316f16", "img/t-boulanger.webp": "56ae4442", "img/t-chasseur.webp": "25ef65e8", "img/t-chevalier.webp": "62a290a2", "img/t-chienloup.webp": "71ecd57e", "img/t-colosse.webp": "9f43a07f", "img/t-comedien.webp": "82faa8be", "img/t-corbeau.webp": "b24e332c", "img/t-cupidon.webp": "cf69a1b7", "img/t-election.webp": "083f5b0b", "img/t-enfant.webp": "00810347", "img/t-fille.webp": "2099930b", "img/t-flute.webp": "ec6f6761", "img/t-freres.webp": "ded9db5b", "img/t-gitane.webp": "f20fb27d", "img/t-gml.webp": "6fe88550", "img/t-idiot.webp": "1ea28446", "img/t-ipl.webp": "b487ca36", "img/t-juge.webp": "6b517b16", "img/t-lgb.webp": "9c10e9a6", "img/t-loups.webp": "a6c484a7", "img/t-lovers.webp": "18b34354", "img/t-marionnettiste.webp": "0dd7a8c4", "img/t-mere.webp": "51c17f37", "img/t-ours.webp": "91e6d1ed", "img/t-pyromane.webp": "bcc282e8", "img/t-renard.webp": "b488b804", "img/t-salvateur.webp": "58521805", "img/t-sectaire.webp": "a451d459", "img/t-servante.webp": "9a66eecf", "img/t-singe.webp": "ded39cdd", "img/t-soeurs.webp": "f6e29959", "img/t-sorciere.webp": "e27f9a53", "img/t-voleur.webp": "38e0b294", "img/t-vote.webp": "4e58eed7", "img/t-voyante.webp": "8ad52aaa", "img/t-vv.webp": "0bd9df28", "img/v-amoureux.webp": "75013122", "img/v-ange.webp": "cdc19ded", "img/v-flute.webp": "a4f358cf", "img/v-lgb.webp": "536e9b00", "img/v-loups.webp": "d1bd6d12", "img/v-sectaire.webp": "fd13c48d", "img/v-village.webp": "3598f64c", "img/villageois.webp": "95f13b05", "img/voleur.webp": "c4a7c8d4", "img/voyante.webp": "c3c03e64", "img/vv.webp": "06630b28", "img/xa_ange.webp": "85a13c9f", "img/xb_amoureux.webp": "f63578c1", "img/xb_ange.webp": "b60d5de2", "img/xb_flute.webp": "f6f04a1c", "img/xb_lgb.webp": "d1237465", "img/xb_loups.webp": "a283d50f", "img/xb_sectaire.webp": "bf8bb15b", "img/xb_village.webp": "79516218", "img/xc_ange.webp": "5489537e", "img/xc_flute.webp": "67e0415e", "img/xf_lgb.webp": "3f3a08e2", "img/xf_loups.webp": "91456080", "img/xl_lgb.webp": "a312b523", "img/xl_loups.webp": "16969ba1", "img/xm_amoureux.webp": "40430b9b", "img/xm_ange.webp": "aa345bde", "img/xm_flute.webp": "c9a1a785", "img/xm_lgb.webp": "fce75e74", "img/xm_loups.webp": "9b335675", "img/xm_village.webp": "3d392302", "img/xn_ange.webp": "4133756a", "img/xp_lgb.webp": "3ec95f12", "img/xx_brume.webp": "2ff48b48", "icone-192.png": "5702a301", "icone-512.png": "f6f4eaf3", "icone-ronde-192.png": "099b8fb0", "icone-ronde-512.png": "1d4a48fd"}; // { 'img/loup.webp': 'empreinte', … }, rempli par outils/construire.py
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
