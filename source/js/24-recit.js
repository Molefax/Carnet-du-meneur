// Le récit : chaque ligne du journal est une phrase

// ---------- le récit de la partie : chaque ligne du journal est une phrase, avec les prénoms en gras
// un prénom est entouré du caractère invisible 2063 ; une carte pas encore notée est gardée par numéro entre deux 2062, et lue à la fin
const GR = '\u2063';

const CI = '\u2062';

const G = n => GR + n + GR;

const ET = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l.at(-1) : l[0] || '');

const LE = k =>
  ['Cupidon'].includes(rn(k)) || /^x\d/.test(k)
    ? rn(k)
    : ['ancien', 'artificier', 'enfant', 'idiot', 'ipl', 'ange', 'sectaire'].includes(k)
      ? 'L’' + rn(k)
      : ['voyante', 'sorciere', 'fille', 'servante', 'mere', 'gitane'].includes(k)
        ? 'La ' + rn(k)
        : ['soeurs', 'freres'].includes(k)
          ? 'Les ' + rn(k)
          : 'Le ' + rn(k);

const carteDe = p => (p.role ? rn(p.role) : CI + p.id + CI);

const GC = p => G(p.name) + ' (' + carteDe(p) + ')';

const GI = i => (P(i) ? GC(P(i)) : '?');

const gn = i => G(nm(i));

const clair = t => t.replace(/\u2062(\d+)\u2062/g, (_, i) => (p => (p?.role ? rn(p.role) : 'carte non notée'))(P(+i)));

const nu = t => t.replace(/[\u2062\u2063]/g, '');

const dit = t =>
  esc(clair(t))
    .replace(/\u2063(.+?)\u2063/g, '<b>$1</b>')
    .replace(/ ([:;?!»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0');

// « de » devant un prénom : d’Ana, mais de Bob
const de = y => (/^\u2063?([aeiouàâäéèêëîïôöûüœ]|y[^aeiou])/i.test(y) ? 'd’' + y : 'de ' + y);

// les phrases : y et z sont des noms déjà mis en forme
const DIT = {
  voyante: (y, c) => `découvre la carte ${de(y)}${c ? ' : ' + c : ''}`,
  salvateur: y => `protège ${y}`,
  corbeau: y => `fait peser deux voix sur ${y} pour le prochain vote`,
  pyromane: y => `met le feu au bâtiment ${de(y)}`,
  artificier: y => `pose une bombe chez ${y}`,
  gitane: y => `choisit ${y} pour interroger les morts`,
  lgb: y => `dévore ${y}, un loup de sa propre meute`,
  gml: y => `attaque aussi ${y}`,
  mere: (y, rien) => (rien ? `veut voler le pouvoir ${de(y)}, qui n’en a pas` : `retire son pouvoir à ${y}`),
  flute: l => `charme ${ET(l)}`,
  singe: (l, loup) => `visite ${ET(l)}${loup ? ', et tombe sur un loup' : ''}`,
  renard: (l, r, w) =>
    `flaire ${ET(l)}${
      r === 'oui'
        ? w.length > 1
          ? ' : il y a des loups dans le groupe (' + ET(w) + ')'
          : ' : il y a un loup dans le groupe' + (w.length ? ' (' + w[0] + ')' : '')
        : r === 'non'
          ? ' : aucun loup dans le groupe'
          : ''
    }`,
  sorciere: (s, m) => [s && `sauve ${s} avec sa potion de vie`, m && `empoisonne ${m}`].filter(Boolean).join(' et '),
  enfant: y => `prend ${y} pour modèle`,
  chienloup: c => (c === 'loup' ? 'choisit le camp des loups' : 'choisit le camp du village'),
};

// appelés, mais rien n'a été choisi
const RIEN = {
  salvateur: () => 'ne protège personne',
  voyante: () => 'ne découvre aucune carte',
  corbeau: () => 'n’accuse personne',
  artificier: () => 'ne pose pas de bombe',
  gitane: () => 'n’interroge pas les morts',
  lgb: () => 'épargne sa meute',
  gml: () => 'ne fait pas de seconde victime',
  mere: () => 'ne vole aucun pouvoir',
  flute: () => 'ne charme personne',
  singe: () => 'reste au lit et garde son pouvoir',
  renard: () => 'ne flaire personne',
  pyromane: () => 'n’allume aucun feu',
  comedien: () => 'ne joue aucune carte',
  sorciere: () =>
    mois() || (!S.used.soin && !S.used.poison)
      ? 'n’utilise aucune potion'
      : S.used.soin
        ? 'garde sa potion de mort'
        : 'garde sa potion de vie',
};

// comment on meurt : p le mort, t celui qui l'emporte
const TUE = {
  loups: p => `Les loups dévorent ${p}.`,
  vote: p => `Le village élimine ${p}.`,
  poison: p => `Le poison de la Sorcière tue ${p}.`,
  Chasseur: (p, t) => `${t || 'Le Chasseur'} tire sur ${p} avant de mourir.`,
  'Loup Blanc': p => `Le Loup-Garou Blanc dévore ${p}.`,
  'épée rouillée': p => `L’épée rouillée du Chevalier tue ${p}.`,
  'chagrin d’amour': p => `${p} meurt de chagrin d’amour.`,
  'bombe de l’Artificier': p => `La bombe de l’Artificier explose et tue ${p}.`,
  Colosse: (p, t) => `${t || 'Le Colosse'} emporte ${p} dans la mort.`,
  'découverte d’un loup': p => `${p} meurt pour avoir découvert un loup.`,
  Spectre: p => `Le Spectre : le nouveau loup élimine ${p}.`,
  'Retour de flamme': p => `Le retour de flamme tue ${p}, premier loup à la gauche de la victime.`,
  Châtiment: p => `Pas assez de défenseurs : le Châtiment élimine ${p}.`,
  'égalité (Bouc Émissaire)': p => `Égalité au vote : ${p} meurt à la place des autres.`,
  'à la place d’un voisin (Bouc Émissaire)': (p, t) =>
    t ? `Le village condamne ${t}, mais ${p} meurt à sa place.` : `${p} meurt à la place d’un voisin.`,
  fascination: p => `${p} meurt aussi, sous une fascination plus ancienne.`,
  'décision du meneur': p => `Le meneur retire ${p} de la partie.`,
};

const FINS = {
  loups: 'Crocs des loups',
  vote: 'Vote du village',
  poison: 'Poison de la Sorcière',
  Chasseur: 'Tir du Chasseur',
  'Loup Blanc': 'Crocs du Loup-Garou Blanc',
  'épée rouillée': 'Épée rouillée du Chevalier',
  Colosse: 'Poigne du Colosse',
};

const fin2 = c => FINS[c] || c;

const mortDite = (c, p, t) => (TUE[c] || (p => `${p} meurt (${c}).`))(p, t);

// le rôle qui agit, avec le prénom de celui qui le joue ; le Comédien joue parfois à sa place
const SUJET = k => {
  const l = live().filter(p => pouv(p) === k),
    c = !l.length && S.a.comedien === k && live().find(p => p.role === 'comedien');
  return c
    ? `Le Comédien (${G(c.name)}), en ${rn(k)},`
    : LE(k) + (l.length ? ' (' + ET(l.map(p => G(p.name))) + ')' : '');
};

const vuV = p =>
  estVa('doubleje')
    ? (p.turned ? 'Loup-Garou' : 'Villageois') + ' (carte cachée)'
    : carteDe(p) + (isWolf(p) && p.role && !wolfCard(p.role) ? ', sans savoir que c’est un loup' : '');

// ce que fait un rôle cette nuit, sans son sujet
const agit = k => {
  const a = S.a;
  if (k === 'voyante') {
    const p = P(a.voyante);
    return mois() ? `découvre trois cartes, celles ${de(ET(trois(p).map(GC)))}` : DIT.voyante(G(p.name), vuV(p));
  }
  if (k === 'salvateur') {
    const q = joueur(k);
    return q?.id === a[k] ? 'se protège lui-même' : DIT[k](gn(a[k]));
  }
  if (k === 'renard') {
    const l = flair(),
      r = reponse();
    return (
      DIT.renard(
        l.map(gn),
        r,
        l
          .map(P)
          .filter(sent)
          .map(p => G(p.name)),
      ) + (r === 'non' && a.comedien !== 'renard' ? '. Il perd son flair' : '')
    );
  }
  if (k === 'singe')
    return DIT.singe(
      a.singe.map(GI),
      a.singe.some(i => loupVu(P(i))),
    );
  if (k === 'flute') return DIT.flute(a.flute.map(gn));
  if (k === 'mere') return DIT.mere(GI(a.mere), ['villageois', 'vv'].includes(P(a.mere).role));
  if (k === 'sorciere')
    return a.sorcM
      ? `donne sa seule potion à ${GI(a.sorcM)}` +
          ({
            g: ', qui guérit',
            v: ', qui guérit mais devient simple Villageois',
            l: ', qui guérit mais devient loup',
            x: ' : c’était du poison',
          }[a.sorcR] || '')
      : DIT.sorciere(a.soin && gn(a.soin), a.poison && GI(a.poison));
  if (k === 'enfant') return DIT.enfant(GI(porte(k).model));
  if (k === 'chienloup') return DIT.chienloup(porte(k).choice);
  return DIT[k]
    ? DIT[k](['corbeau', 'artificier', 'pyromane', 'gitane'].includes(k) ? gn(a[k]) : GI(a[k]))
    : 'choisit ' + GI(a[k]) + (a[k + '_k'] ? ' : c’est mortel' : '');
};

const IPD = () => {
  const h = held('ipl').find(p => !p.dead);
  return 'L’Infect Père des Loups' + (h ? ' (' + G(h.name) + ')' : '');
};

// une ou plusieurs phrases pour chaque étape de la nuit, écrites avant que ses effets soient appliqués
const raconte = k => {
  const a = S.a,
    f = fait(k),
    h = live().filter(p => pouv(p) === k);
  if (k === 'soeurs' || k === 'freres')
    return inactif(k) || h.length < 2 ? [] : [SUJET(k) + ' se concertent en silence.'];
  if (k === 'loups') {
    const m = meute(),
      n = m.length && (known() || folle()) ? ' (' + ET(m.map(p => G(p.name))) + ')' : '',
      un = folle() || (m.length === 1 && known()),
      qui = estVa('peste') ? 'La peste noire' : folle() ? 'Le groupe des fous' + n : (un ? 'Le loup' : 'Les loups') + n,
      v = estVa('peste')
        ? ['frappe', 'frappe aussi', 'ne frappe personne']
        : un
          ? ['attaque', 'attaque aussi', 'ne fait aucune victime']
          : ['attaquent', 'attaquent aussi', 'ne font aucune victime'];
    if (a.nt)
      return [
        `${qui} ${un ? 'vise' : 'visent'} ${GI(a.nt)}, mais aucun ne touche sa victime : pas de mort (Toucher mortel).`,
      ];
    if (!a.loups) return muet(k) ? [] : [`${qui} ${v[2]}.`];
    const y = G(nm(a.loups)),
      u = mue(),
      l = [`${qui} ${v[0]} ${GI(a.loups)}${a.loups2 ? ' et ' + GI(a.loups2) + ' (Déluge)' : ''}.`];
    if (u === 'flamme') l.push(`${y} survit et devient loup (Retour de flamme).`);
    else if (u) l.push(`${y} survit et devient loup (Le Spectre).`);
    else if (aCarte('flamme')) {
      const w = foudre();
      l.push(
        `${y} survit (Retour de flamme)${w ? `. ${GC(w)}, premier loup à sa gauche, va le payer de sa vie` : ''}.`,
      );
    } else if (a.infect)
      l.push(
        infecte()
          ? `${IPD()} infecte ${y}, qui rejoint la meute en secret.`
          : `${IPD()} veut infecter ${y}, ` +
              {
                c: 'mais l’épée rouillée du Chevalier a détruit son pouvoir.',
                s: 'mais le Salvateur veille : l’infection est perdue.',
                r: 'qui résiste à cette première attaque : l’infection est perdue.',
              }[rate()],
      );
    return l;
  }
  if (k === 'colosse')
    return a.colosse
      ? [`Le Colosse (${G(colP()?.name || '?')}) se débat et désigne le loup qu’il emporte : ${GI(a.colosse)}.`]
      : [];
  if (k === 'voyante' && folle())
    return a.espion?.length
      ? [`Les loups espionnent à la place de la Voyante (Nuit des fous) : ${ET(a.espion.map(GI))}.`]
      : [];
  if (k === 'comedien') {
    if (!a.comedien) return muet(k) ? [] : [SUJET(k) + ' ' + RIEN.comedien() + '.'];
    const c = a.comedien,
      d = DUR.includes(c);
    return [SUJET(k) + ' joue la carte ' + rn(c) + (d && fait(c) ? ' et ' + agit(c) : '') + '.'];
  }
  if (!f) return muet(k) || !RIEN[k] ? [] : [SUJET(k) + ' ' + RIEN[k]() + '.'];
  return [
    SUJET(k) + ' ' + agit(k) + (vide(k) ? ', mais l’épée rouillée du Chevalier rend ce choix sans effet' : '') + '.',
  ];
};

// les voix notées pendant le débat, de la plus haute à la plus basse
const voix = () => {
  const l = (S.acc || []).filter(x => x.n).sort((a, b) => b.n - a.n);
  if (!S.voted && l.length)
    log(
      'Au vote : ' +
        ET(
          l.map(
            (x, i) =>
              x.n + (i ? '' : ' voix') + ' contre ' + gn(x.id) + (S.corbeau === x.id ? ' (dont 2 du Corbeau)' : ''),
          ),
        ) +
        '.',
    );
};

// pourquoi la partie s'arrête là
const pourquoi = v => {
  const l = live(),
    w = l.filter(isWolf),
    un = r => (p => (p ? ' (' + G(p.name) + ')' : ''))(held(r).find(p => !p.pris)),
    n = ET(l.map(p => G(p.name)));
  const t = {
    'Le village': () =>
      'Le village gagne' +
      (estVa('peste')
        ? ' : il a compris que la peste le frappait.'
        : w.length
          ? '.'
          : ' : il ne reste plus aucun loup.'),
    'Les loups-garous': () =>
      'Les loups-garous gagnent' +
      (!w.length
        ? '.'
        : w.length === l.length
          ? ' : il ne reste plus qu’eux.'
          : w.length * 2 >= l.length
            ? ' : le village n’est plus assez nombreux pour les arrêter.'
            : '.'),
    'Les amoureux': () => 'Les amoureux gagnent : ' + ET((S.lovers || []).map(gn)) + ' restent seuls en vie.',
    'Le Loup-Garou Blanc': () => `Le Loup-Garou Blanc${un('lgb')} gagne${l.length === 1 ? ', seul en vie' : ''}.`,
    'Le Joueur de Flûte': () => `Le Joueur de Flûte${un('flute')} gagne : tous les survivants sont sous son charme.`,
    'L’Abominable Sectaire': () => `L’Abominable Sectaire${un('sectaire')} gagne : tout le groupe opposé a disparu.`,
    'L’Ange': () => `L’Ange${un('ange')} gagne : il voulait mourir dès le premier tour, c’est réussi.`,
    'La peste noire': () => 'La peste noire gagne : le village est vide.',
  }[v];
  return (
    (t ? t() : /^Personne/.test(v) ? 'Personne ne gagne : le village est vide.' : v + ' : victoire.') +
    (v === 'Les amoureux' || !l.length
      ? ''
      : l.length === 1
        ? ' Seul survivant : ' + n + '.'
        : ' Survivants : ' + n + '.')
  );
};

const finDite = v => {
  const t = pourquoi(v);
  S.log = S.log.filter(x => x.w !== 'Dénouement');
  S.log.push({ w: 'Dénouement', t });
};

// ce qui s'est noué pendant la nuit 0
const nouee = () => {
  const l = [],
    h = k => held(k)[0],
    n = k => LE(k) + (h(k) ? ' (' + G(h(k).name) + ')' : '');
  if (S.lovers?.length === 2) l.push(n('cupidon') + ' unit ' + ET(S.lovers.map(GI)) + '.');
  const t = trompe();
  if (t) l.push(`${gn(S.tri.a)} trompe déjà ${gn(t)} avec ${gn(S.tri.c)}.`);
  const c = h('chienloup');
  if (c?.choice) l.push(n('chienloup') + ' ' + DIT.chienloup(c.choice) + '.');
  const w = S.players.filter(isWolf);
  if (w.length && !estVa('peste'))
    l.push(
      estVa('doubleje')
        ? `Les loups cachés sont ${ET(w.map(GC))}.`
        : w.length > 1
          ? `La meute se reconnaît : ${ET(w.map(p => (p.role === 'loup' ? G(p.name) : GC(p))))}.`
          : `Un seul loup rôde : ${GC(w[0])}.`,
    );
  const e = h('enfant');
  if (e?.model) l.push(n('enfant') + ' ' + DIT.enfant(GI(e.model)) + '.');
  for (const k of ['soeurs', 'freres'])
    if (held(k).length > 1) l.push(`${LE(k)} se reconnaissent : ${ET(held(k).map(p => G(p.name)))}.`);
  if (S.com3?.length) l.push(n('comedien') + ' pourra jouer ' + ET(S.com3.map(rn)) + '.');
  if (S.sectT?.trim() || S.sect?.length)
    l.push(
      n('sectaire') +
        ' veut voir disparaître' +
        (S.sectT?.trim() ? ' ce groupe : ' + S.sectT.trim() : ' un groupe') +
        (S.sect?.length ? ' (' + ET(S.sect.map(gn)) + ')' : '') +
        '.',
    );
  return l;
};
