// Qui est appelé, dans quel ordre, et ce qui a été choisi

const ORDER = [
  'salvateur',
  'comedien',
  'singe',
  'voyante',
  'soeurs',
  'freres',
  'juge',
  'enfant',
  'chienloup',
  'corbeau',
  'pyromane',
  'artificier',
  '@avant',
  'loups',
  '@col1',
  'boulanger',
  'lgb',
  'gml',
  '@col2',
  'mere',
  'sorciere',
  'renard',
  'gitane',
  'flute',
  '@apres',
];

const SKIP0 = ['villageois'];

// rôles de première nuit : rappelés seulement si la Servante vient d'en prendre la carte
const NEUF = ['juge', 'enfant', 'chienloup'];

// ---------- étapes de nuit
// un loup mort dont le village a vu la carte : inutile d'appeler encore le Grand Méchant Loup
const loupConnu = () =>
  S.players.some(p => p.dead && (isWolf(p) && !wolfCard(p.role) ? statut(p) : !p.pris && wolfCard(p.role)));

// annoncé au village à la mort : infecté, changé par le Tambour, Enfant Sauvage transformé ou non, choix du Chien-Loup (ces deux-là sauf si la Servante a pris la carte)
const statut = p =>
  !p.dead
    ? ''
    : estVa('doubleje')
      ? 'Sa carte cachée : ' + (p.turned ? 'Loup-Garou' : 'Villageois')
      : p.role === 'enfant'
        ? p.pris
          ? ''
          : p.turned
            ? 'Il était transformé en loup'
            : 'Il n’était pas transformé'
        : p.role === 'chienloup' && p.choice && !p.pris
          ? p.choice === 'loup'
            ? 'Il avait choisi d’être loup'
            : 'Il avait choisi d’être chien' +
              (p.turned ? (p.inf === 't' ? ', puis il est devenu loup' : ', puis il a été infecté') : '')
          : p.turned
            ? 'Il était ' + (p.inf === 't' ? 'devenu loup' : 'infecté')
            : '';

const mot = p => statut(p) && `<br><b>${statut(p)}</b>`;

const all = () =>
  ORDER.flatMap(k =>
    k === '@col1'
      ? colA()
        ? ['colosse']
        : []
      : k === '@col2'
        ? !colA() && colH('gml')
          ? ['colosse']
          : []
        : k[0] === '@'
          ? S.custom.filter(c => c.when === k.slice(1)).map(c => c.id)
          : [k],
  );

// cartes au centre (Voleur) : S.mid les deux d'origine, S.center celles qui y sont maintenant
const mid = k => (S.center || []).filter(x => x === k).length;

const iplN = () => (S.comp.ipl || 0) - mid('ipl');

const known = () =>
  estVa('peste') ||
  S.players.filter(p => wolfCard(p.role)).length >=
    nWolf() - (S.hors || []).filter(wolfCard).length - (S.center || []).filter(wolfCard).length ||
  (S.comp.voleur > 0 && !S.center);

const steps = () =>
  all().filter(k => {
    // une carte pas encore attribuée reste appelée : son porteur est forcément en vie
    const here =
      live().some(p => pouv(p) === k) || (S.comp[k] || 0) - (S.hors || []).filter(x => x === k).length > held(k).length;
    if (folle()) {
      if (k === 'loups') return meute().length > 0;
      if (k === 'voyante') return live().some(isWolf);
      if (['gml', 'lgb', 'mere', 'sorciere'].includes(k)) return false;
    }
    if (k === 'colosse') return true;
    if (NEUF.includes(k)) return live().some(p => p.role === k && p.neuf === S.n);
    if (k === 'loups') return live().some(isWolf) || !known() || estVa('peste');
    if (k === 'boulanger') return live().some(p => p.metier === 'Boulanger');
    if (k === 'soeurs' || k === 'freres') return here && S.n > 1 && S.n % 2 === 1;
    if (k === 'lgb') return here && S.n % 2 === 0;
    if (k === 'gml') return here && !loupConnu();
    if (k === 'artificier') return here && (S.n === 2 || S.n === 3);
    if (k === 'mere') return here && S.n < 3;
    if (k === 'sorciere') return here || S.a.comedien === 'sorciere';
    return here;
  });

// ---------- nuit 0 : cartes à noter une fois pour toutes
const ORD0 = [
  'voleur',
  'comedien',
  'cupidon',
  'lovers',
  'voyante',
  'singe',
  'juge',
  'soeurs',
  'freres',
  'enfant',
  'ours',
  'chienloup',
  'sectaire',
  'corbeau',
  'pyromane',
  'salvateur',
  'lgb',
  'ipl',
  'gml',
  'mere',
  'loup',
  'sorciere',
  'renard',
  'gitane',
  'flute',
];

// une carte restée au centre est quand même appelée, sauf si son rôle ne se réveille jamais
const DORT = [
  'chasseur',
  'fille',
  'ancien',
  'bouc',
  'idiot',
  'chevalier',
  'colosse',
  'marionnettiste',
  'servante',
  'ange',
  'ours',
  'vv',
  'sectaire',
];

const auMid = k =>
  k === 'lovers' ? auMid('cupidon') : (mid(k) > 0 || (k === 'voleur' && !!S.mid?.includes(k))) && cap0(k) <= 0;

// les loups spéciaux d'abord, un par un, puis toute la meute ensemble pour noter les autres
const COURT = { lgb: 'Loup Blanc', ipl: 'Infect Père', gml: 'Grand Méchant', mere: 'Mère des Loups' };

const meute0 = () => S.players.filter(p => p.role !== 'loup' && p.inf !== 'd' && isWolf(p));

const loupsSp = () =>
  roles()
    .filter(r => r.camp === 'l' && r.id !== 'loup' && cap0(r.id) > 0)
    .map(r => r.id);

const meuteOn = () => !estVa('peste') && nWolf() + held('chienloup').filter(isWolf).length > 1;

const tot0 = () =>
  Math.max(0, (S.comp.loup || 0) - mid('loup')) +
  loupsSp().reduce((a, k) => a + cap0(k), 0) +
  held('chienloup').filter(isWolf).length;

const rows0 = () => {
  const l = roles()
    .filter(
      r =>
        (S.comp[r.id] || (r.id === 'loup' && meuteOn())) &&
        !SKIP0.includes(r.id) &&
        !(DORT.includes(r.id) && auMid(r.id)),
    )
    .map(r => r.id);
  return [
    ...(estVa('doubleje') ? ['dj'] : []),
    ...ORD0.flatMap(k =>
      k === 'loup'
        ? l.filter(x => x === k || (!ORD0.includes(x) && wolfCard(x))).sort((a, b) => (a === k) - (b === k))
        : (k === 'lovers' ? S.comp.cupidon : l.includes(k))
          ? [k]
          : [],
    ),
    ...l.filter(k => !ORD0.includes(k) && !wolfCard(k)),
  ];
};

const who0 = k =>
  k === 'dj'
    ? S.players.filter(p => p.inf === 'd')
    : k === 'lovers'
      ? (S.lovers || (S.a.l1 ? [S.a.l1] : [])).map(P)
      : k === 'voleur' && S.a.voleur
        ? [P(S.a.voleur)]
        : held(k);

// l'Infect Père est appelé seul en nuit 0 ; s'il n'a pas été noté, il compte parmi les loups, sans savoir lequel
const cap0 = k =>
  k === 'lovers'
    ? 2
    : k === 'dj'
      ? 2
      : k === 'loup'
        ? estVa('peste')
          ? 0
          : (S.comp.loup || 0) + iplN() - mid('loup') - held('ipl').length
        : k === 'voleur'
          ? (S.comp.voleur || 0) - (S.mid?.includes(k) ? 1 : 0)
          : (S.comp[k] || 0) - mid(k);

const iplOn = () =>
  iplN() > 0 &&
  !S.used.infect &&
  (held('ipl').length ? held('ipl').some(p => !p.dead) : live().some(p => p.role === 'loup') || !known());

const sub0 = k =>
  ['sectaire', 'voleur'].includes(k) || (['comedien', 'enfant', 'chienloup'].includes(k) && who0(k).length > 0);

// loup contaminé par le Chevalier : il joue encore cette nuit, mais son pouvoir propre reste sans effet
const EFFET = ['ipl', 'gml', 'lgb', 'mere', 'sorciere', 'salvateur', 'corbeau', 'artificier', 'pyromane'];

const vide = k => !!S.rust && EFFET.includes(k) && P(S.rust)?.role === k && !P(S.rust).dead;

const nul = p =>
  !!p.nul ||
  (!vide('mere') &&
    !['villageois', 'vv'].includes(p.role) &&
    !!S.a.mere &&
    S.a.mere === p.id &&
    ['v', 'a'].includes(camp(p) || 'v'));

const ok = p => !nul(p) && !(S.noPow && role(p.role)?.camp === 'v');

const spent = k =>
  ({
    renard: S.used.renard,
    singe: S.used.singe,
    pyromane: S.used.pyro,
    sorciere: S.used.soin && S.used.poison,
    comedien: (S.comU || []).length >= (S.com3?.length || 3),
  })[k];

// rôle en vie mais sans effet : appelé quand même, pour que la table ne devine rien
const inactif = k => {
  if (k === 'loups' || (k === 'voyante' && folle())) return '';
  const w = live().filter(p => pouv(p) === k);
  if (k === 'sorciere' && !w.length && S.a.comedien === k) return '';
  if (S.a.colosse && colA()) {
    const c = P(S.a.colosse);
    if (['lgb', 'mere', 'gml'].includes(k) && c.role === k)
      return `<b>${esc(c.name)}</b> vient d’être emporté par le Colosse.`;
    if (k === 'gml') return '<b>Un loup vient de mourir</b> (Colosse) : plus de seconde victime.';
  }
  if (
    !w.length &&
    S.comp.voleur &&
    S.comp[k] &&
    (S.center ? mid(k) && S.comp[k] - held(k).length <= mid(k) : S.players.every(p => p.role))
  )
    return '<b>Carte laissée au centre</b> (Voleur), personne ne la joue.';
  if (S.noPow && role(k)?.camp === 'v') return '<b>Pouvoir perdu</b> (mort de l’Ancien).';
  if (w.length && !wolfCard(k) && w.every(nul))
    return '<b>Pouvoir perdu</b> (' + (w.some(p => p.fasc) ? 'fasciné par les loups' : 'Mère des Loups') + ').';
  if (k === 'flute' && w.some(p => p.turned)) return '<b>Il est devenu loup</b> et ne charme plus.';
  if (k === 'gml' && S.wolfDead)
    return '<b>Un loup est mort sans que le village le sache</b> : plus de seconde victime.';
  return spent(k)
    ? {
        renard: '<b>Le Renard a perdu son flair.</b>',
        sorciere: '<b>La Sorcière n’a plus de potion.</b>',
        singe: '<b>Le Singe Savant a déjà fait ses visites.</b>',
        pyromane: '<b>Le Pyromane a déjà mis le feu.</b>',
        comedien: '<b>Le Comédien a déjà joué toutes ses cartes.</b>',
      }[k]
    : '';
};

const titre = k => (k === 'loups' ? 'Les loups' : k === 'boulanger' ? 'Le Boulanger' : rn(k));

const muet = k => ['soeurs', 'freres', 'boulanger', 'juge'].includes(k) || !!inactif(k) || exclu(k);

// ce qui a été choisi à cette étape, en clair
const loupVu = p => isWolf(p) && !(p.turned && p.role !== 'enfant' && !wolfCard(p.role));

const fait = k => {
  const a = S.a,
    l = x => (x || []).map(nm).join(', ');
  if (k === 'voyante' && folle()) return l(a.espion);
  if (k === 'loups' && a.nt) return nm(a.nt) + ' pas touché, aucune victime';
  if (k === 'loups')
    return a.loups
      ? nm(a.loups) +
          (mue()
            ? ' (devient loup)'
            : aCarte('flamme')
              ? ' (survit)'
              : infecte()
                ? ' (infecté)'
                : a.infect
                  ? ' (infection ratée)'
                  : '') +
          (a.loups2 ? ', ' + nm(a.loups2) : '')
      : '';
  if (k === 'sorciere' && a.sorcM) return nm(a.sorcM) + (a.sorcR ? ' : ' + RES[a.sorcR].toLowerCase() : '');
  if (k === 'sorciere')
    return [a.soin && 'sauve ' + nm(a.soin), a.poison && 'tue ' + nm(a.poison)].filter(Boolean).join(', ');
  if (k === 'comedien')
    return a.comedien
      ? rn(a.comedien) + (DUR.includes(a.comedien) && fait(a.comedien) ? ' : ' + fait(a.comedien) : '')
      : '';
  if (k === 'renard') return trioOk() ? l(flair()) + (reponse() ? ' : ' + reponse() : '') : '';
  if (k === 'enfant') return porte(k)?.model ? 'modèle ' + nm(porte(k).model) : '';
  if (k === 'chienloup') return { loup: 'loup', chien: 'chien (village)' }[porte(k)?.choice] || '';
  if (k === 'flute' || k === 'singe') return l(a[k]);
  return typeof a[k] === 'number' ? nm(a[k]) : '';
};
