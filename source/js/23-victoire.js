// Qui gagne, et quand

const clan = p => (p.role === 'lgb' ? 'lgb' : isWolf(p) ? 'l' : camp(p) === 's' ? p.role : 'v');

// autant de loups que d'autres joueurs : certaines tables arrêtent là, au meneur de décider
const egalite = () => {
  const l = live(),
    w = l.filter(isWolf),
    v = l.filter(p => !isWolf(p) && p.id !== bredin()),
    n = w.length;
  if (
    estVa('fascin') ||
    !n ||
    !v.length ||
    n < v.length ||
    !known() ||
    winner() ||
    w.some(p => p.role === 'lgb') ||
    (S.lovers?.length === 2 && S.lovers.every(i => !P(i).dead) && clan(P(S.lovers[0])) !== clan(P(S.lovers[1])))
  )
    return '';
  return (
    note('s', [
      `Il reste <b>${n > v.length ? 'plus' : 'autant'} de loups que d’autres joueurs</b> (${n} contre ${v.length}). La partie continue, sauf si vous arrêtez là.`,
    ]) + `<p>${btn('end', 'Donner la victoire aux loups', 'Les loups-garous', '', 'style="width:100%"')}</p>`
  );
};

function winner() {
  if (S.win) return S.win;
  if (!S.n || S.q.length || !['jour', 'aube'].includes(S.phase) || (S.phase === 'aube' && S.dawn)) return;
  const l = live(),
    w = l.filter(isWolf);
  if (!l.length) return estVa('peste') ? 'La peste noire' : 'Personne : le village est vide';
  if (S.lovers && l.length === 2 && l.every(p => S.lovers.includes(p.id)) && clan(l[0]) !== clan(l[1]))
    return 'Les amoureux';
  if (l.length === 1 && l[0].role === 'lgb') return 'Le Loup-Garou Blanc';
  const f = l.find(p => p.role === 'flute' && !p.turned);
  if (f && l.every(p => p === f || p.charmed)) return 'Le Joueur de Flûte';
  const s = l.find(p => p.role === 'sectaire' && !p.turned);
  if (s && S.sect?.length && S.sect.every(i => P(i).dead)) return 'L’Abominable Sectaire';
  if (!known() || !S.players.some(isWolf)) return;
  if (estVa('fascin') && w.length && l.filter(p => !isWolf(p) && !p.fasc).length <= 1) return 'Les loups-garous';
  if (!w.length) return l.some(p => p.role === 'chienloup' && !p.choice && p.neuf > S.n) ? undefined : 'Le village';
  if (w.length === l.filter(p => p.id !== bredin() || isWolf(p)).length && !w.some(p => p.role === 'lgb'))
    return 'Les loups-garous';
}

const WINS = [
  ['Le village'],
  ['Les loups-garous'],
  ['Les amoureux', 'cupidon'],
  ['Le Loup-Garou Blanc', 'lgb'],
  ['Le Joueur de Flûte', 'flute'],
  ['L’Abominable Sectaire', 'sectaire'],
  ['L’Ange', 'ange'],
];

const FACE = {
  'Le village': 'villageois',
  'Les loups-garous': 'loup',
  'Les amoureux': 'cupidon',
  'Le Loup-Garou Blanc': 'lgb',
  'Le Joueur de Flûte': 'flute',
  'L’Abominable Sectaire': 'sectaire',
  'L’Ange': 'ange',
};
