// Proposer une compo équilibrée

// ---------- compositions proposées
// Poids d'un rôle : positif s'il aide le village, négatif s'il aide les loups. Une compo équilibrée tourne autour de 0.
// Loup, Infect Père, Cupidon, Villageois, Salvateur, Chasseur, Sorcière, Villageois-Villageois et Voyante : barème de La Meute. Les autres sont estimés.
const POIDS = {
  loup: -7,
  ipl: -10,
  gml: -10,
  mere: -10,
  lgb: -5,
  flute: -4,
  ange: -2,
  sectaire: -4,
  enfant: -2,
  chienloup: -3,
  villageois: 1,
  vv: 4,
  voyante: 7,
  sorciere: 4,
  chasseur: 4,
  cupidon: -1,
  salvateur: 3,
  ancien: 3,
  fille: 3,
  renard: 4,
  ours: 3,
  corbeau: 2,
  idiot: 2,
  soeurs: 2,
  freres: 2,
  artificier: 1,
  juge: 2,
  bouc: 0,
  chevalier: 2,
  marionnettiste: 3,
  colosse: 3,
  singe: 4,
  servante: 2,
  comedien: 4,
  gitane: 2,
  pyromane: 1,
  voleur: 0,
};

const poids = c => Object.entries(c).reduce((a, [k, n]) => a + (POIDS[k] || 0) * n, 0);

const mechants = c =>
  roles()
    .filter(r => r.camp === 'l' || r.camp === 's' || ['enfant', 'chienloup'].includes(r.id))
    .reduce((a, r) => a + (c[r.id] || 0), 0);

// rôles que la table joue le plus ; tout le reste est rangé à part et réservé à « Surprise »
const COURANTS = {
  salvateur: 4,
  ancien: 4,
  renard: 4,
  ours: 4,
  corbeau: 3,
  idiot: 3,
  chevalier: 3,
  marionnettiste: 3,
  singe: 3,
  colosse: 3,
  artificier: 3,
  servante: 3,
};

const RARES = {
  fille: 3,
  vv: 3,
  juge: 3,
  comedien: 3,
  soeurs: 2,
  bouc: 2,
  freres: 2,
  gitane: 1,
  pyromane: 1,
  voleur: 1,
};

const FREQ = new Set([
  'villageois',
  'loup',
  'voyante',
  'sorciere',
  'chasseur',
  'cupidon',
  'lgb',
  'ipl',
  'gml',
  'mere',
  'enfant',
  ...Object.keys(COURANTS),
]);

// familles à ne pas cumuler : chaque rôle a un coût, et le total admis monte avec le nombre de joueurs
const FAM = [
  {
    t: 'rôles à infos',
    e: 'les loups sont vite repérés',
    c: { voyante: 3, renard: 2, singe: 2, ours: 1, comedien: 1, fille: 1 },
    max: n => (n < 9 ? 4 : n < 20 ? 5 : 6),
  },
  {
    t: 'rôles qui protègent ou survivent',
    e: 'les loups tuent trop peu',
    c: { salvateur: 1, ancien: 1, marionnettiste: 1, idiot: 1 },
    max: n => (n < 10 ? 1 : n < 14 ? 2 : n < 18 ? 3 : 4),
  },
  {
    t: 'rôles qui tuent en mourant',
    e: 'les morts s’enchaînent trop vite',
    c: { chasseur: 1, colosse: 1, chevalier: 1, artificier: 1 },
    max: n => (n < 10 ? 1 : n < 14 ? 2 : n < 20 ? 3 : 4),
  },
];

const charge = (f, c) => Object.entries(f.c).reduce((a, [k, v]) => a + (c[k] ? v : 0), 0);

const tropDe = (c, n) => FAM.filter(f => charge(f, c) > f.max(n));

function proposer(n, style) {
  // l'habituelle est toujours la même pour un nombre donné, les autres changent à chaque appui
  let g = n * 7919 + 17;
  const hab = style === 'hab',
    R = hab ? () => (g = (g * 16807) % 2147483647) / 2147483647 : Math.random;
  const tire = (o, ok) => {
    const l = Object.entries(o).filter(([k]) => ok(k)),
      t = l.reduce((a, x) => a + x[1], 0);
    let x = R() * t;
    for (const [k, p] of l) if ((x -= p) <= 0) return k;
  };
  const M = Math.round(n * (n > 18 ? 0.31 : 1 / 3)),
    L = Math.min(M, Math.round(n * 0.262)),
    essais = [];
  for (let e = 0; e < 400; e++) {
    const c = {},
      add = (k, q = 1) => (c[k] = (c[k] || 0) + q);
    let lp = L,
      rare = style === 'sur' ? 1 + (n >= 12 && R() < 0.6) : 0;
    if (n >= 10 && R() < 0.65) {
      add('ipl');
      lp--;
    }
    if (n >= 12 && lp > 1 && R() < 0.35) {
      add('gml');
      lp--;
    }
    if (n >= 10 && lp > 1 && R() < 0.35) {
      add('mere');
      lp--;
    }
    add('loup', lp);
    for (let x = M - L; x > 0; x--) {
      const k = tire(
        {
          enfant: 5,
          lgb: n >= 12 ? 3 : 0,
          ...(style === 'sur' || M - L > 1 ? { chienloup: 2 } : {}),
          ...(style === 'sur' ? { flute: n >= 12 ? 2 : 0, ange: 1, sectaire: n >= 12 ? 1 : 0 } : {}),
        },
        k => !c[k],
      );
      add(k);
    }
    let v = n - M;
    const met = (k, q = 1) => {
      add(k, q);
      v -= q;
    };
    met(!hab && n >= 10 && R() < 0.12 ? 'renard' : 'voyante');
    met('sorciere');
    if (n >= 7) met('chasseur');
    if (n >= 8 && (hab || R() < 0.8)) met('cupidon');
    // à cette table, le Renard accompagne souvent la Voyante et tient la place de la Petite Fille
    if (n >= 9 && !c.renard && (hab || R() < 0.75)) met('renard');
    const sv = Math.min(Math.max(1, Math.round(n / 8) + (hab ? 0 : Math.floor(R() * 3) - 1)), rare ? v - 1 : v);
    let b = v - sv,
      garde = 60;
    while (b > 0 && garde-- > 0) {
      const src = rare > 0 ? RARES : COURANTS,
        k = tire(
          src,
          k =>
            !c[k] &&
            role(k).k <= b &&
            !(k === 'salvateur' && n < 12) &&
            !(k === 'fille' && c.renard) &&
            !(k === 'renard' && c.fille) &&
            !tropDe({ ...c, [k]: 1 }, n).length,
        );
      if (!k) {
        if (rare > 0) {
          rare = 0;
          continue;
        }
        break;
      }
      met(k, role(k).k);
      b -= role(k).k;
      if (rare > 0) rare--;
    }
    if (v > 0) add('villageois', v);
    if (c.voleur) add('villageois', 2);
    essais.push([
      Math.abs(poids(c)) +
        (hab && n >= 10 && !c.ipl ? 3.5 : 0) +
        (n >= 8 && !c.cupidon ? 1.5 : 0) +
        Math.max(0, (c.villageois || 0) - (c.voleur ? 2 : 0) - Math.ceil(n / 6)) * 1.5,
      c,
    ]);
  }
  essais.sort((a, b) => a[0] - b[0]);
  const tol = Math.max(4, n * 0.3),
    tenu = essais.filter(x => Math.abs(poids(x[1])) <= tol);
  if (hab || !tenu.length) return (tenu[0] || essais[0])[1];
  // les loups à pouvoir font partie des rôles habituels : on en veut un dans la plupart des tirages
  const sp = ['ipl', 'gml', 'mere', 'lgb'].sort(() => Math.random() - 0.5)[0],
    avec = n >= 10 && Math.random() < 0.75 ? tenu.filter(x => x[1][sp]) : [],
    l = avec.length ? avec : tenu.filter(x => x[0] <= tol + 1.5);
  const z = l.length ? l : tenu;
  return z[Math.floor(Math.random() * Math.min(z.length, 60))][1];
}

const listeRoles = (ok, pre) =>
  Object.keys(CAMP)
    .map(c => [c, roles().filter(r => r.camp === c && ok(r))])
    .filter(x => x[1].length)
    .map(([c, l]) =>
      sec(
        pre + c,
        CAMP[c],
        `<ul>${l
          .map(
            r =>
              `<li class="row"><span class="g"><b>${esc(r.nom)}</b><br><span class="dim">${esc(r.d)}</span></span>${btn(
                'less',
                '−',
                r.id,
                'ic',
                `aria-label="Moins ${esc(r.nom)}" ${S.comp[r.id] ? '' : 'disabled'}`,
              )}<span class="n">${S.comp[r.id] || 0}</span>${btn(
                'more',
                '+',
                r.id,
                'ic',
                `aria-label="Plus ${esc(r.nom)}"`,
              )}</li>`,
          )
          .join('')}</ul>`,
        { n: nbC(l) },
      ),
    )
    .join('');

const nbC = l => (n => (n ? nb(n, 'carte') : ''))(l.reduce((a, r) => a + (S.comp[r.id] || 0), 0));

const penche = () => {
  const p = poids(S.comp),
    m = Math.max(4, cards() * 0.3);
  return Math.abs(p) <= m ? 'Équilibrée' : p > 0 ? 'Avantage au village' : 'Avantage aux loups';
};

const nbj = () => S.nb || (S.players.length >= 6 ? Math.min(24, S.players.length) : 12);
