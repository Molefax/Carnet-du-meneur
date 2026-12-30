// De la nuit au matin : effets des choix, puis morts en chaîne

function startNight() {
  S.phase = 'nuit';
  S.n++;
  S.a = {};
  S.corbeau = null;
  S.ours = null;
  S.dawn = null;
  S.voted = false;
  S.step = steps()[0];
  if (!S.step) dawn();
}

function dawn() {
  const a = S.a,
    d = [],
    info = [],
    pub = [],
    perdu = reponse() === 'non';
  rest();
  const l = steps(),
    sans = l.filter(k => !fait(k) && !muet(k));
  l.flatMap(raconte).forEach(t => log(t));
  const add = (id, c) => {
    if (id && !P(id).dead && !d.some(x => x.id === id)) d.push({ id, c });
  };
  const inf = infecte();
  if (a.infect && !inf && a.loups)
    info.push({
      n: nm(a.loups),
      t: {
        c: 'n’est pas infecté : l’Infect Père était contaminé.',
        s: 'n’est pas infecté : le Salvateur le protégeait. L’infection est perdue.',
        r: 'a résisté à l’infection, qui est perdue.',
      }[rate()],
    });
  if (a.nt) info.push({ n: nm(a.nt), t: 'n’a pas été touché : pas de victime des loups (Toucher mortel).' });
  const M = mue(),
    fl = a.loups && aCarte('flamme'),
    W = fl && foudre();
  for (const k of VIC) {
    const v = a[k];
    if (!v || (k === 'gml' && vide('gml'))) continue;
    const p = P(v);
    if (colH(k)) {
      add(v, 'loups');
      if (a.colosse) add(a.colosse, 'Colosse');
    } else if (k === 'loups' && M) {
      p.turned = true;
      p.inf = 't';
      p.nl = S.n;
      info.push({ n: p.name, t: 'devient loup (' + ev(M).nom + ').' });
      if (M === 'spectre') add(a.spectre, 'Spectre');
    } else if (k === 'loups' && fl) {
      info.push({ n: p.name, t: 'survit (Retour de flamme).' });
      if (W) add(W.id, 'Retour de flamme');
    } else if (k === 'loups' && inf) {
      p.turned = true;
      p.inf = 1;
      p.nl = S.n;
      info.push({ n: p.name, t: 'infecté, il est maintenant loup.' });
    } else if (saved(v))
      info.push({
        n: p.name,
        t: 'protégé par le Salvateur, il survit.',
        j: a.infect && k === 'loups' ? '' : 'La protection du Salvateur sauve ' + G(p.name) + '.',
      });
    else if (a.soin === v && !vide('sorciere')) info.push({ n: p.name, t: 'sauvé par la Sorcière, il survit.' });
    else if (resiste(p)) {
      p.hit = true;
      if (pouv(p) === 'ancien')
        info.push({
          n: p.name,
          t: '(Ancien) attaqué, il lui reste une vie.',
          j: GC(p) + ' survit à cette première attaque. La prochaine sera mortelle.',
        });
      else
        pub.push({
          n: p.name,
          t: '(Marionnettiste) survit, mais ne peut plus parler.',
          j: GC(p) + ' survit : sa marionnette meurt à sa place. Plus un mot jusqu’à la fin.',
        });
    } else if (estVa('fascin')) {
      p.fasc = S.n;
      p.nul = true;
      info.push({
        n: p.name,
        t: 'est fasciné : il reste en jeu, sans pouvoir.',
        j: 'La fascination opère : ' + GC(p) + ' reste en jeu, sans pouvoir.',
      });
    } else add(v, 'loups');
  }
  if (a.sorcM && a.sorcR) {
    const p = P(a.sorcM);
    S.used.soin = S.used.poison = 1;
    if (a.sorcR === 'v') {
      if (!simple(p) && p.role) S.hors = [...(S.hors || []), p.role];
      p.role = 'villageois';
      p.turned = false;
      p.nul = false;
      info.push({ n: p.name, t: 'est guéri et devient simple Villageois (Sorcière).' });
    }
    if (a.sorcR === 'l' && !isWolf(p)) {
      p.turned = true;
      p.inf = 't';
      p.nl = S.n;
      info.push({ n: p.name, t: 'est guéri et devient loup (Sorcière).' });
    }
  }
  if (a.mere && nul(P(a.mere)) && !['villageois', 'vv'].includes(P(a.mere).role)) {
    P(a.mere).nul = true;
    info.push({ n: nm(a.mere), t: 'a perdu son pouvoir (Mère des Loups).' });
  }
  if (a.singe?.length) {
    S.used.singe = 1;
    const w = live().find(p => p.role === (a.comedien === 'singe' ? 'comedien' : 'singe'));
    if (w && a.singe.some(i => loupVu(P(i)))) add(w.id, 'découverte d’un loup');
  }
  if (a.artificier && !vide('artificier')) {
    P(a.artificier).bomb = true;
    info.push({ n: nm(a.artificier), t: 'a une bombe chez lui.' });
  }
  if (!vide('lgb')) add(a.lgb, 'Loup Blanc');
  if (!vide('sorciere')) add(a.poison, 'poison');
  if (S.rust) add(S.rust, 'épée rouillée');
  S.custom.forEach(c => {
    if (a[c.id] && a[c.id + '_k']) add(a[c.id], c.nom);
  });
  for (const k of ['soin', 'poison'])
    if (a[k]) {
      if (S.plus?.[k]) S.plus[k]--;
      else S.used[k] = 1;
    }
  if (a.infect) S.used.infect = 1;
  if (a.pyromane) S.used.pyro = 1;
  if (perdu && a.comedien !== 'renard') {
    S.used.renard = 1;
    const w = live().find(p => p.role === 'renard');
    info.push({ n: w ? w.name : 'Le Renard', t: (w ? '(Renard) ' : '') + 'a perdu son flair.' });
  }
  if (a.comedien) S.comU = [...(S.comU || []), a.comedien];
  if (a.pyromane && !vide('pyromane')) pub.push({ n: nm(a.pyromane), t: 'a son bâtiment incendié.' });
  S.spirite = a.gitane || null;
  S.lastSalv = a.salvateur || null;
  S.corbeau = vide('corbeau') ? null : a.corbeau || null;
  (a.flute || []).forEach(i => (P(i).charmed = true));
  S.rust = null;
  S.phase = 'aube';
  S.dawn = { d, info, pub, sans };
  [...info, ...pub].forEach(x => x.j && log(x.j));
}

// un joueur infecté cette nuit compte déjà comme loup pour le Renard, appelé après
const sent = p => isWolf(p) || ((infecte() || mue()) && S.a.loups === p.id);

const flair = () => [].concat(S.a.renard || []);

const trioOk = () => flair().length >= Math.min(3, live().length);

// réponse au Renard : 'oui', 'non', ou '' si les loups ne sont pas tous notés et que le meneur n'a pas tranché
const reponse = () => (!trioOk() ? '' : flair().map(P).some(sent) ? 'oui' : known() ? 'non' : S.a.flairR || '');

// les morts de la nuit, puis les successions en attente
// d'abord ce qui suit les morts, puis les successions ; les cartes du Tambour ont leur fenêtre sur la page du jour
const trier = () => S.q.sort((a, b) => rang(a.t) - rang(b.t));

const lever = d => {
  S.reveil = true;
  d.forEach(x => kill(x.id, x.c));
  if (S.capW && !S.cap) S.q.push({ t: 'cap', id: S.capW });
  if (S.tambW && !S.tamb) S.q.push({ t: 'tamb', id: S.tambW });
  S.capW = S.tambW = null;
  S.reveil = false;
  trier();
};

const rang = k => ({ cap: 1, tamb: 2 })[k] || 0;

function kill(id, c, t) {
  const p = P(id);
  if (p.dead) return;
  p.dead = c;
  if (
    p.role === 'ange' &&
    !p.pris &&
    !p.turned &&
    !S.lovers?.includes(id) &&
    S.n === 1 &&
    ['vote', 'loups', 'poison'].includes(c)
  )
    S.win = 'L’Ange';
  S.dern = id;
  S.prem = S.prem || id;
  p.nuit = S.n;
  p.quand = (S.phase === 'nuit' || S.reveil ? 'Nuit ' : 'Jour ') + S.n;
  log(
    c === 'loups' && estVa('peste')
      ? `La peste noire emporte ${GC(p)}.`
      : c === 'loups' && S.reveil && aCarte('nuitfous', evAt(S.n - 1))
        ? `Le groupe des fous élimine ${GC(p)}.`
        : mortDite(c, GC(p), t) + (statut(p) ? ' ' + statut(p) + '.' : ''),
  );
  if (p.role) {
    if (!p.pris) after(p);
  } else S.q.push({ t: 'role', id });
  if (p.role === 'loup' && iplN() > 0 && !held('ipl').length) {
    if (S.comp.loup) S.q.push({ t: 'ipl', id });
    else p.role = 'ipl';
  }
  // capitaine mort de jour : son successeur n'est désigné qu'au réveil suivant
  if (S.cap === id) {
    S.cap = null;
    if (S.reveil) S.q.push({ t: 'cap', id });
    else S.capW = id;
  }
  evs().forEach((x, i) => {
    if (x.id === 'bourreau' && !x.off && x.who?.includes(id)) {
      x.who = [];
      S.q.push({ t: 'bour', id, i });
    }
  });
  if (S.tamb === id) {
    S.tamb = null;
    if (S.reveil || S.cap) S.q.push({ t: 'tamb', id });
    else S.tambW = id;
  }
  S.players.forEach(e => {
    if (e.role === 'enfant' && e.model === id && !e.turned && !e.dead) {
      e.turned = true;
      e.nl = S.n;
      log('Son modèle est mort : ' + GC(e) + ' devient loup.');
    }
  });
  // Fête de la moisson : la mort du trompé n'entraîne personne, celle d'un amant entraîne les deux autres
  const tr = trompe();
  if (tr && !fou()) {
    if (id !== tr && [S.tri.a, S.tri.c].includes(id))
      [...S.lovers, S.tri.c].forEach(o => o !== id && kill(o, 'chagrin d’amour'));
  } else if (S.lovers?.includes(id) && !fou()) S.lovers.forEach(o => o !== id && kill(o, 'chagrin d’amour'));
}

function after(p) {
  if (isWolf(p)) S.wolfDead = true;
  if (pouv(p) === 'chasseur' && ok(p)) S.q.push({ t: 'chasseur', id: p.id });
  if (p.role === 'colosse' && p.dead === 'loups' && ok(p) && live().some(isWolf) && !S.a.colosse)
    S.q.push({ t: 'colosse', id: p.id });
  if (p.role === 'artificier' && ok(p))
    live()
      .filter(x => x.bomb)
      .forEach(x => kill(x.id, 'bombe de l’Artificier'));
  if (p.role === 'chevalier' && p.dead === 'loups' && ok(p)) {
    const n = S.players.length,
      i = S.players.indexOf(p);
    for (let k = 1; k < n; k++) {
      const w = S.players[(i + k) % n];
      if (!w.dead && isWolf(w) && w.nl !== S.n) {
        S.rust = w.id;
        log('L’épée rouillée du Chevalier contamine ' + GC(w) + ', qui mourra à la fin de la nuit prochaine.');
        break;
      }
    }
  }
  if (pouv(p) === 'ancien' && ['vote', 'poison', 'Chasseur'].includes(p.dead) && ok(p)) {
    S.noPow = true;
    log('L’Ancien est mort de la main des siens : les villageois perdent tous leur pouvoir.');
  }
}
