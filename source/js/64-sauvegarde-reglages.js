// Sauvegarde, restauration et réglages

const dateC = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- sauvegarde complète dans un fichier
let recu = null,
  svDit = '';

const PHk = () => {
  try {
    return Object.keys(localStorage).filter(k => k.startsWith(PH));
  } catch {
    return [];
  }
};

const fichier = (type, ext) =>
  new File(
    [
      JSON.stringify({
        carnet: 2,
        date: Date.now(),
        partie: enCours() ? S : null,
        maison: S.custom,
        hist,
        perso,
        photos: Object.fromEntries(PHk().map(k => [k.slice(PH.length), localStorage.getItem(k)])),
      }),
    ],
    `Carnet du meneur ${new Date().toLocaleDateString('sv')}.${ext}`,
    { type },
  );

const saveReg = () => {
  try {
    localStorage.setItem(REG, JSON.stringify(reg));
  } catch {
    stock = false;
  }
};

const sauvee = t => {
  reg.sauve = Date.now();
  saveReg();
  navigator.storage?.persist?.().catch(() => {});
  svDit = t;
  draw();
};

const peutEnvoyer = () => {
  try {
    return !!navigator.canShare?.({ files: [new File(['{}'], 'a.txt', { type: 'text/plain' })] });
  } catch {
    return false;
  }
};

// un fichier reçu peut venir de n'importe où : on ne garde que ce qui a la bonne forme, sans balises
const net = o =>
  typeof o === 'string'
    ? o.replace(/[<>"]/g, '')
    : Array.isArray(o)
      ? o.map(net)
      : o && typeof o === 'object'
        ? Object.fromEntries(Object.entries(o).map(([k, v]) => [net(k), net(v)]))
        : o;

const okHist = g => g && typeof g.id === 'number' && Array.isArray(g.ps) && Array.isArray(g.log);

const ajoute = l => {
  let n = 0;
  l.filter(okHist).forEach(g => {
    if (!hist.some(x => x.id === g.id)) {
      hist.push(net(g));
      n++;
    }
  });
  if (n) saveHist();
  return n;
};

const okPerso = o => {
  const t = l => (Array.isArray(l) ? l : []).filter(x => typeof x === 'string' && x);
  return {
    plus: t(o.plus),
    moins: t(o.moins),
    compos: (Array.isArray(o.compos) ? o.compos : [])
      .filter(
        c =>
          c &&
          typeof c.id === 'number' &&
          typeof c.n === 'string' &&
          c.c &&
          typeof c.c === 'object' &&
          Object.entries(c.c).every(([k, v]) => /^\w+$/.test(k) && Number.isInteger(v) && v > 0 && v < 100),
      )
      .map(c => ({
        id: c.id,
        n: c.n,
        c: c.c,
        ...(VAR.some(x => x.id === c.v) && { v: c.v }),
        ...(typeof c.t === 'string' && c.t && { t: c.t.slice(0, 1000) }),
        m: (Array.isArray(c.m) ? c.m : []).filter(x => x && /^x\d+$/.test(x.id) && x.nom && CAMP[x.camp]),
      })),
  };
};

const lire = t => {
  const d = JSON.parse(t);
  if (!d || !d.carnet) throw 0;
  const p = net(d.partie || null),
    bon =
      p &&
      Array.isArray(p.players) &&
      p.players.every(x => typeof x.id === 'number' && typeof x.name === 'string') &&
      p.comp &&
      typeof p.comp === 'object' &&
      Array.isArray(p.log) &&
      Array.isArray(p.q) &&
      V[p.phase];
  return {
    date: +d.date || 0,
    partie: bon ? p : null,
    maison: net(Array.isArray(d.maison) ? d.maison : []).filter(c => /^x\d+$/.test(c.id) && c.nom && CAMP[c.camp]),
    hist: (Array.isArray(d.hist) ? d.hist : []).filter(okHist),
    perso: okPerso(net(d.perso || {})),
    photos: Object.entries(d.photos || {}).filter(
      ([k, v]) => /^\w+$/.test(k) && typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(v),
    ),
  };
};

const restaure = avec => {
  const x = recu,
    av = JSON.stringify(S),
    avH = H,
    dit = [];
  recu = null;
  const h = ajoute(x.hist);
  if (h) dit.push(nb(h, 'partie') + ' dans l’historique');
  if (avec && x.partie) {
    garde();
    try {
      S = { ...fresh(), ...x.partie };
      H = [];
      old();
      home = false;
      tab = 'partie';
      draw();
      save();
      dit.push('la partie en cours');
    } catch {
      S = JSON.parse(av);
      H = avH;
      save();
    }
    home = true;
    vue = 'regl';
  }
  const m = x.maison.filter(c => !S.custom.some(y => y.id === c.id));
  if (m.length) {
    S.custom.push(...m);
    save();
    dit.push(nb(m.length, 'rôle') + ' maison');
  }
  const cp = x.perso.compos.filter(c => !perso.compos.some(y => y.id === c.id || memeCompo(y.c, c.c))),
    am = x.perso.plus.filter(n => !perso.plus.some(y => plat(y) === plat(n)));
  if (cp.length || am.length) {
    perso.compos.push(...cp);
    perso.plus.push(...am);
    perso.moins = [...new Set([...perso.moins, ...x.perso.moins.filter(k => !perso.plus.some(n => plat(n) === k))])];
    savePerso();
    if (cp.length) dit.push(nb(cp.length, 'compo'));
    if (am.length) dit.push(nb(am.length, 'joueur') + ' de tes habitués');
  }
  let p = 0,
    plein = false;
  x.photos.forEach(([k, v]) => {
    try {
      localStorage.setItem(PH + k, v);
      p++;
    } catch {
      plein = true;
    }
  });
  if (p) dit.push(nb(p, 'photo'));
  svDit =
    (dit.length ? 'Restauré : ' + dit.join(', ') + '.' : 'Tout était déjà sur ce téléphone.') +
    (plein ? ' Il n’y a pas assez de place pour toutes les photos.' : '');
  draw();
  top();
};

function reglVue() {
  const n = PHk().length,
    x = recu,
    dit = svDit;
  svDit = '';
  if (x) {
    const l = [
        x.partie &&
          'une partie ' +
            (x.partie.phase === 'fin' ? 'terminée' : 'en cours') +
            (x.partie.players.length ? ' avec ' + nb(x.partie.players.length, 'joueur') : ''),
        x.hist.length && nb(x.hist.length, 'partie') + ' dans l’historique',
        x.maison.length && nb(x.maison.length, 'rôle') + ' maison',
        x.perso.compos.length &&
          nb(x.perso.compos.length, 'compo') + ' gardée' + (x.perso.compos.length > 1 ? 's' : ''),
        x.perso.plus.length && nb(x.perso.plus.length, 'joueur') + ' habitué' + (x.perso.plus.length > 1 ? 's' : ''),
        x.photos.length && nb(x.photos.length, 'photo') + ' de cartes',
      ].filter(Boolean),
      deux = x.partie && enCours();
    return `<h2>Restaurer cette sauvegarde ?</h2>${x.date ? `<p class="dim">Faite le ${dateC(x.date)}.</p>` : ''}${
      l.length
        ? `<ul>${l
            .map(t => `<li>${esc(Maj(t))}</li>`)
            .join('')}</ul><p class="dim">Ce qui est déjà sur ce téléphone est gardé.</p><div class="menu">${
            deux
              ? btn('rest', 'Restaurer sans changer ma partie', '0', 'main') +
                btn(
                  'rest',
                  'Restaurer et remplacer ma partie<small>Celle de ce téléphone : ' + esc(etat()) + '</small>',
                  '1',
                )
              : btn('rest', 'Restaurer', '1', 'main')
          }`
        : '<p>Ce fichier est vide.</p><div class="menu">'
    }${btn('restno', 'Annuler', '', 'ghost')}</div>`;
  }
  return `<p>${btn('menu', 'Retour au menu', '', 'ghost')}</p><h2>Sauvegarde</h2><p class="dim">Tes parties, l’historique, tes compos, tes habitués, tes rôles maison et tes photos sont seulement sur ce téléphone. La sauvegarde met tout dans un fichier, à garder ailleurs ou à ouvrir sur un autre téléphone.</p>${
    dit ? `<p class="res" role="status">${esc(dit)}</p>` : ''
  }
  <p>${
    reg.sauve ? 'Dernière sauvegarde : <b>' + dateC(reg.sauve) + '</b>' : 'Tu n’as encore rien sauvegardé.'
  }</p><p class="dim">${[
    enCours() && 'La partie enregistrée',
    nb(hist.length, 'partie') + ' dans l’historique',
    perso.compos.length && nb(perso.compos.length, 'compo'),
    connus().length && nb(connus().length, 'joueur') + ' habitué' + (connus().length > 1 ? 's' : ''),
    nb(n, 'photo'),
  ]
    .filter(Boolean)
    .join(', ')}.</p>
  <div class="menu">${btn('sv', 'Enregistrer le fichier<small>Dans les téléchargements</small>', '', 'main')}${
    peutEnvoyer() ? btn('svp', 'Envoyer la sauvegarde<small>Drive, mail, message…</small>') : ''
  }<label class="fbtn">Restaurer une sauvegarde<input id="svf" type="file"></label></div>
  <h2 style="margin-top:34px">Mes cartes en photo</h2><div class="menu">${(n =>
    btn(
      'photos',
      `Prendre mes cartes en photo<small>${
        n ? n + ' carte' + (n > 1 ? 's' : '') + ' en photo' : 'Aucune pour l’instant'
      }</small>`,
      'regl',
    ))(roles().filter(x => photo(x.id)).length)}</div>
  <h2 style="margin-top:34px">Réglages</h2><label class="row coche"><input type="checkbox" data-c="veille" ${reg.veille ? 'checked' : ''} ${navigator.wakeLock ? '' : 'disabled'}><span>Garder l’écran allumé pendant la partie</span></label>${
    navigator.wakeLock ? '' : '<p class="dim">Ce navigateur ne le permet pas.</p>'
  }`;
}
