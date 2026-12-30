// La partie en cours (S), l’annulation (H) et ce qu’on en lit

// x.s : jour où la carte prend effet. La nuit qui suit ce jour en fait encore partie.
const jourCourant = () => (S.phase === 'nuit' ? S.n - 1 : S.n);

const evs = () => S.ev || [];

const evAt = j =>
  evs()
    .filter(x => !x.off)
    .filter(x => x.s === j || (ev(x.id).ty === 'p' && x.s <= j) || (x.id === 'petiot' && x.s === j - 1));

const evOn = () => evAt(jourCourant());

const evWait = () => evs().filter(x => x.s > jourCourant());

const fresh = (o = {}) => ({
  phase: 'cartes',
  players: [],
  comp: {},
  custom: [],
  n: 0,
  step: null,
  a: {},
  used: {},
  q: [],
  log: [],
  votes: 0,
  uid: 1,
  ...o,
});

let S = fresh(),
  H = [],
  tab = 'partie',
  home = true,
  neuf = false,
  sel = null,
  selRole = '',
  T = { left: 300, run: 0 };

const old = () => {
  S.q = S.q.filter(q => !['arti', 'carte'].includes(q.t));
  if (S.phase === 'secret') S.phase = 'aube';
  if (S.phase === 'joueurs' && !Object.keys(S.comp).length) S.phase = 'cartes';
  if (S.phase === 'nuit' && S.step === 'ipl') S.step = 'loups';
  if (S.phase === 'montrer') {
    S.players.forEach(p => (p.role = null));
    S.center = null;
  }
  if (['saisie', 'distrib', 'montrer'].includes(S.phase) || (S.phase === 'nuit' && !all().includes(S.step))) {
    S.phase = 'nuit0';
    S.n = 0;
    S.a = {};
  }
  if (S.phase === 'nuit0' && !rows0().includes(S.z)) S.z = rows0()[0];
};

const load = d => {
  if (d?.S?.players) {
    S = d.S;
    H = d.H || [];
    old();
  }
};

let stock = true,
  chrono = false;

const defil = {};

// fenêtres de la page du jour : ouvertes ou réduites, remises à zéro chaque matin
let plis = {};

const save = () => {
  suivi();
  try {
    localStorage.setItem(KEY, JSON.stringify({ S, H: H.slice(-15) }));
  } catch {
    stock = false;
  }
};

const P = id => S.players.find(p => p.id === id);

const nm = id => P(id)?.name || '?';

const live = () => S.players.filter(p => !p.dead);

const isWolf = p => wolfCard(p.role) || p.turned || (p.role === 'chienloup' && p.choice === 'loup');

// passé le premier tour, ou s'il est amoureux, l'Ange devient simple villageois
const camp = p =>
  isWolf(p) ? 'l' : p.role === 'ange' && (S.n > 1 || S.lovers?.includes(p.id)) ? 'v' : role(p.role)?.camp;

const log = (t, d) =>
  S.log.push({
    w: S.n ? (['nuit', 'aube'].includes(S.phase) || S.reveil ? 'Nuit ' : 'Jour ') + S.n : 'Nuit 0',
    t,
    ...(d && { d }),
    ...(S.reveil && { m: 1 }),
  });

const mut = f => {
  H.push(JSON.stringify(S));
  if (H.length > 60) H.shift();
  f();
  trier();
  save();
  draw();
};

const held = r => S.players.filter(p => p.role === r);

const porte = r => held(r).find(p => !p.dead) || held(r)[0];

const cards = () => Object.values(S.comp).reduce((a, b) => a + b, 0);

const need = () => S.players.length + (S.comp.voleur ? 2 : 0);

const nWolf = () =>
  roles()
    .filter(r => r.camp === 'l')
    .reduce((a, r) => a + (S.comp[r.id] || 0), 0);

const near = (id, k) => {
  const l = S.players.filter(p => !p.dead || p.id === id),
    i = l.findIndex(p => p.id === id);
  return l[(i + k + l.length) % l.length];
};
