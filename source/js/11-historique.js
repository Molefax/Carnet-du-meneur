// Une fiche par partie finie, gardée sur le téléphone

// ---------- historique : une fiche par partie finie, gardée sur ce téléphone
let hist = [],
  vue = null,
  suppr = false;

try {
  hist = JSON.parse(localStorage.getItem(KEY + '-hist')) || [];
} catch {
  stock = false;
}

const saveHist = () => {
  hist.sort((a, b) => b.id - a.id);
  hist = hist.slice(0, 300);
  try {
    localStorage.setItem(KEY + '-hist', JSON.stringify(hist));
  } catch {
    stock = false;
  }
};

const gagne = p =>
  ({
    'Le village': ['v', 'a'].includes(camp(p)) && bredin() !== p.id,
    'Les loups-garous': isWolf(p) || bredin() === p.id,
    'Les amoureux': !!S.lovers?.includes(p.id),
    'Le Loup-Garou Blanc': p.role === 'lgb',
    'Le Joueur de Flûte': p.role === 'flute',
    'L’Abominable Sectaire': p.role === 'sectaire',
    'L’Ange': p.role === 'ange',
  })[S.win] || false;

const fiche = () => ({
  id: S.gid,
  ...(S.va && { va: S.va }),
  cp: { ...S.comp },
  ...(S.custom.some(x => S.comp[x.id]) && { cm: S.custom.filter(x => S.comp[x.id]) }),
  f: S.fin || Date.now(),
  t0: S.t0,
  win: S.win || '',
  n: S.n,
  log: S.log.map(l => ({ ...l, t: clair(l.t) })),
  ps: S.players.map(p => ({
    n: p.name,
    r: p.role,
    rn: p.role ? rn(p.role) : 'Carte non notée',
    c: role(p.role)?.camp,
    l: isWolf(p) && !wolfCard(p.role) && (p.inf === 'd' ? 'd' : p.turned ? (p.inf === 1 ? 'i' : true) : 'c'),
    ...((p.ex || p.vo) && { o: p.ex ? 'Servante Dévouée' : 'Voleur' }),
    ...(p.role === 'enfant' && P(p.model) && { mo: nm(p.model) }),
    ...(p.nul && { z: 1 }),
    ...(p.charmed && { ch: 1 }),
    ...(p.graced && { gr: 1 }),
    a: !!S.lovers?.includes(p.id),
    k: S.cap === p.id,
    dead: p.dead || '',
    q: p.quand || '',
    b: bredin() === p.id,
    x: !!p.pacte,
    g: gagne(p),
    ...(p.f && { f: 1 }),
  })),
});

const ranger = () => {
  S.gid ??= Date.now();
  S.fin ??= Date.now();
  hist = [fiche(), ...hist.filter(x => x.id !== S.gid)];
  saveHist();
};

const suivi = () => {
  if (S.phase === 'fin') ranger();
  else if (S.gid && hist.some(x => x.id === S.gid)) {
    hist = hist.filter(x => x.id !== S.gid);
    delete S.fin;
    saveHist();
  }
};
