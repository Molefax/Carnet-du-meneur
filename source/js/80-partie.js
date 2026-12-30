// Gestes communs à plusieurs actions : lancer, voter, Servante

const rest = () => {
  const u = S.players.filter(p => !p.role),
    n =
      (S.comp.villageois || 0) +
      (estVa('peste') ? S.comp.loup || 0 : 0) -
      mid('villageois') -
      held('villageois').length;
  if (S.n < 2 && u.length && n >= u.length) u.forEach(p => (p.role = 'villageois'));
};

const go = () => {
  rest();
  retient();
  if (va()) log('Variante jouée : ' + va().nom + '.', va().d);
  const vo = P(S.a.voleur) || held('voleur')[0];
  if (mois() && S.vm) {
    const v = vo,
      x = P(S.vm);
    if (v?.role === 'voleur' && x) {
      const d = o => ({ role: o.role, model: o.model, choice: o.choice }),
        a = d(v),
        b = d(x);
      Object.assign(v, b);
      Object.assign(x, a);
      if (v.model === v.id) v.model = x.id;
      S.a.voleur = x.id;
      v.vo = 1;
      log('Le Voleur (' + G(v.name) + ') échange sa carte avec ' + G(x.name) + ' et devient ' + rn(v.role) + '.');
    } else S.vm = null;
  }
  if (S.mid) {
    log('Au centre de la table : ' + S.mid.map(rn).join(' et ') + '.');
    if (vo) {
      if (vo.role !== 'voleur') vo.vo = 1;
      log(
        'Le Voleur (' +
          G(vo.name) +
          ') ' +
          (vo.role === 'voleur' ? 'garde sa carte.' : 'prend la carte ' + rn(vo.role) + '.'),
      );
    }
  }
  nouee().forEach(t => log(t));
  sel = null;
  S.gid = S.t0 = Date.now();
  S.phase = 'election';
};

const zero = () => {
  plis = {};
  S.phase = 'nuit0';
  S.a = {};
  S.z = rows0()[0];
};

const passe = () => {
  if (S.tamb && S.tamb === S.cap) {
    S.q.push({ t: 'tamb', id: S.tamb, c: 1 });
    S.tamb = null;
  }
};

// Servante encore en vie et libre de prendre une carte ; à défaut, les joueurs qui pourraient l'être
const servantes = v => {
  const l = live().filter(p => p.role === 'servante');
  return (l.length ? l : S.comp.servante && !held('servante').length ? live().filter(p => !p.role) : []).filter(
    p => p.id !== v && !S.lovers?.includes(p.id) && !nul(p),
  );
};

// tout recommence comme à la première nuit : ni modèle, ni camp, ni infection repris du mort
const reprise = (s, p) => {
  const r = p.role,
    av = isWolf(s);
  p.pris = s.id;
  Object.assign(s, {
    role: r,
    ex: 1,
    charmed: false,
    nul: false,
    hit: false,
    model: null,
    choice: null,
    neuf: NEUF.includes(r) ? S.n + 1 : null,
  });
  if (isWolf(s) && !av) s.nl = S.n;
  // elle peut être dans l'autre groupe : l'opposé du Sectaire est alors le reste du village
  if (r === 'sectaire' && S.sect?.includes(s.id)) {
    S.sect = S.players.filter(x => x !== s && !S.sect.includes(x.id)).map(x => x.id);
    if (S.sectT?.trim()) S.sectT = 'Tous sauf : ' + S.sectT.trim();
  }
  (
    ({
      sorciere: ['soin', 'poison'],
      ipl: ['infect'],
      renard: ['renard'],
      juge: ['juge'],
      pyromane: ['pyro'],
      singe: ['singe'],
    })[r] || []
  ).forEach(k => delete S.used[k]);
  if (S.cap === s.id) S.cap = null;
  return 'La Servante Dévouée (' + G(s.name) + ') prend la carte ' + de(G(p.name)) + ' et devient ' + rn(r) + '.';
};

let piece = '';

// mémo des accusations : le joueur dont on choisit le nombre de voix d'un seul appui, au lieu de toucher + plusieurs fois
let voixDe = null;
// de 0 à tous les votants, plus la voix double du Capitaine et les 2 voix du Corbeau
const choixVoix = (x, i, votants) => {
  const max = Math.max(x.n, votants + (S.cap ? 1 : 0) + (S.corbeau === x.id ? 2 : 0));
  return `<li class="nbs" role="group" aria-label="Voix pour ${esc(nm(x.id))}">${Array.from(
    { length: max + 1 },
    (_, k) => btn('acv', k, i + '|' + k, '', `aria-pressed="${x.n === k}"`),
  ).join('')}</li>`;
};

// joueurs éliminés d'un coup : les plus cités (Cauchemar) ou ceux qui n'ont aucune voix (Grande méfiance)
const cites = () => {
  const m = carteOn('mefiance');
  if (m) return (m.who || []).filter(i => !P(i).dead);
  const l = S.acc || [],
    x = Math.max(0, ...l.map(a => a.n));
  return x ? l.filter(a => a.n === x).map(a => a.id) : [];
};

const vote = (id = sel) => {
  voix();
  const p = P(id);
  if (!p.role) p.role = selRole;
  if (!S.voted) S.votes++;
  if (!p.pris && p.role === 'idiot' && !p.graced && ok(p)) {
    p.graced = S.n;
    p.noVote = true;
    const c = S.cap === p.id;
    if (c) S.cap = null;
    log(
      'Le village condamne ' +
        G(p.name) +
        ', mais découvre l’Idiot du Village : la vie sauve, et plus de droit de vote' +
        (c ? ' ni de titre de Capitaine.' : '.'),
    );
  } else {
    kill(p.id, 'vote');
    S.cond = [...(S.cond || []), p.id];
    if (p.fasc) S.players.filter(x => !x.dead && x.fasc && x.fasc < p.fasc).forEach(x => kill(x.id, 'fascination'));
  }
  S.voted = true;
  sel = null;
  selRole = '';
  T.run = 0;
};

const names = t =>
  t
    .split(/[,;\n]/)
    .map(x => x.trim())
    .filter(Boolean)
    .forEach(name => S.players.push({ id: S.uid++, name }));

const garde = () => {
  if (S.n && S.phase !== 'fin') ranger();
};

const top = () => scrollTo(0, 0);

const voir = k => document.getElementById('f-' + k)?.scrollIntoView({ block: 'start' });
