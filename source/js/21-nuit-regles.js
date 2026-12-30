// Règles de la nuit : protections, infection, Colosse, cartes du Tambour

const DUR = ['salvateur', 'voyante', 'renard', 'corbeau', 'pyromane', 'artificier', 'singe'];

// première attaque encaissée : ni mort ni infection possible (Ancien : livret du Pacte p.10 ; Marionnettiste : même logique)
const resiste = p => ['ancien', 'marionnettiste'].includes(pouv(p)) && !p.hit && ok(p);

// choix de la table : l'infection échoue sur un joueur protégé ou sur celui qui encaisse sa première attaque, et elle est perdue
const rate = () =>
  !S.a.infect || !S.a.loups
    ? ''
    : S.a.faux || vide('ipl')
      ? 'c'
      : saved(S.a.loups)
        ? 's'
        : resiste(P(S.a.loups))
          ? 'r'
          : '';

const infecte = () => !!(S.a.infect && S.a.loups && !rate());

// l'Infect Père est noté parmi les loups : c'est peut-être lui le contaminé, seul le meneur le voit
const doute = () => !!S.rust && !P(S.rust).dead && P(S.rust).role === 'loup' && iplN() > 0 && !held('ipl').length;

const VIC = ['loups', 'loups2', 'gml'];

// Colosse vraiment dévoré par cette attaque : il riposte tout de suite, et la Sorcière n'y peut rien
const colH = k => {
  const v = S.a[k] && P(S.a[k]);
  return (
    S.phase === 'nuit' &&
    !!v &&
    v.role === 'colosse' &&
    ok(v) &&
    !saved(v.id) &&
    !folle() &&
    !estVa('fascin') &&
    !(k === 'loups' && (infecte() || mue() || aCarte('flamme'))) &&
    !(k === 'gml' && vide('gml'))
  );
};

// colA : dévoré par la meute, donc avant le tour des loups à pouvoir
const colA = () => ['loups', 'loups2'].some(colH);

const colP = () => {
  const k = VIC.find(colH);
  return k ? P(S.a[k]) : null;
};

const partis = () => [colP()?.id, S.a.colosse].filter(Boolean);

const saved = v => S.a.salvateur === v && !vide('salvateur') && P(v).role !== 'fille';

// ---------- effets des cartes du Tambour
const carteOn = id => evOn().find(x => x.id === id);

const noms = l => list((l || []).map(P).filter(p => p && !p.dead));

// absents : de jour ils ne votent pas et on ne vote pas contre eux ; ceux partis jusqu'à l'aube sont aussi hors du jeu des loups
const absents = () => {
  const j = jourCourant(),
    k = ['chasse', 'bal', 'petiot', ...(S.phase === 'nuit' ? [] : ['cueil', 'repas'])];
  return evOn()
    .filter(x => k.includes(x.id) && x.s === j)
    .flatMap(x => x.who || []);
};

const presents = (l = live()) => {
  const a = absents();
  return l.filter(p => !a.includes(p.id));
};

const ECH = {
  sorciere: 'voyante',
  voyante: 'sorciere',
  chasseur: 'fille',
  fille: 'chasseur',
  salvateur: 'ancien',
  ancien: 'salvateur',
};

const fou = () => aCarte('jourfous', evAt(S.reveil ? S.n - 1 : jourCourant()));

// pouvoir réellement tenu : le Jour des fous échange les rôles deux à deux, si les deux joueurs sont en jeu
const pouv = p =>
  ECH[p.role] && fou() && held(ECH[p.role]).some(q => !q.dead || q.nuit === S.n) ? ECH[p.role] : p.role;

const FOUS = ['chasseur', 'sorciere', 'voyante'];

const folle = () => S.phase === 'nuit' && aCarte('nuitfous');

const meute = () => (folle() ? live().filter(p => FOUS.includes(p.role)) : live().filter(isWolf));

const simple = p => ['villageois', 'vv'].includes(p.role);

// victime des loups qui change de camp au lieu de mourir (Retour de flamme, Spectre)
const mue = () => {
  const v = S.phase === 'nuit' && S.a.loups && P(S.a.loups);
  if (!v || isWolf(v) || saved(v.id)) return '';
  return aCarte('flamme') ? (simple(v) ? 'flamme' : '') : aCarte('spectre') && !resiste(v) ? 'spectre' : '';
};

const foudre = () => {
  const v = P(S.a.loups),
    n = S.players.length,
    i = S.players.indexOf(v);
  if (aCarte('flamme') && !simple(v))
    for (let k = 1; k < n; k++) {
      const w = S.players[(i + k) % n];
      if (!w.dead && isWolf(w)) return w;
    }
};

const exclu = k => {
  const w = k === 'loups' ? meute() : ['gml', 'lgb'].includes(k) ? live().filter(p => p.role === k) : [];
  return w.length > 0 && !presents(w).length;
};

const bredin = () => evs().find(x => x.id === 'bredin' && !x.off)?.who?.[0];

const dernier = () => S.dern || S.players.filter(p => p.dead).sort((a, b) => b.nuit - a.nuit)[0]?.id;

const premier = () => S.prem || S.players.filter(p => p.dead).sort((a, b) => a.nuit - b.nuit)[0]?.id;

const gauche = id => (P(id) && live().some(p => p.id !== id) ? near(id, 1) : null);

const ordre = id => {
  const n = S.players.length,
    i = S.players.findIndex(p => p.id === id),
    a = absents(),
    m = muets();
  return S.players
    .map((_, k) => S.players[(i + k) % n])
    .filter(p => !p.dead && !p.noVote && !a.includes(p.id) && !m.includes(p.id));
};

const PV = ['eclipse', 'manieres', 'nimoi'];

const muets = () =>
  evOn()
    .filter(x => PV.includes(x.id))
    .flatMap(x => x.who || []);

// Fête de la moisson : seulement les voisins d'un loup, une fois tous les loups notés
const aCote = p => !mois() || !known() || folle() || meute().some(q => voisins(q.id).includes(p));

const touchables = () => {
  const x = carteOn('deluge'),
    l = presents().filter(p => (folle() ? !FOUS.includes(p.role) : !isWolf(p)) && !p.fasc && aCote(p));
  if (!x?.who?.length || live().length < 6) return [l, l.filter(p => p.id !== S.a.loups)];
  // Déluge : chaque refuge est isolé, les loups n'attaquent que là où ils sont
  const ici = p => x.who.includes(p.id),
    w = presents(meute()),
    v = S.a.loups && P(S.a.loups);
  return [
    l.filter(p => w.some(q => ici(q) === ici(p))),
    v ? l.filter(p => ici(p) !== ici(v) && w.some(q => ici(q) === ici(p))) : [],
  ];
};
