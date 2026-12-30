// Écrans secrets à tendre à un joueur

// écrans à montrer aux joueurs : r image, t titre, s phrase, moi rappel pour le meneur
const MSG = {
  infect: () => ({
    r: 'infecte',
    c: 'l',
    t: 'Tu es infecté',
    s: 'Tu deviens loup-garou. Dès la nuit prochaine, tu te réveilles avec la meute.',
  }),
  ancien: () => ({
    r: 'ancien1',
    c: 'v',
    t: 'Tu perds une vie',
    s: 'Les loups t’ont attaqué. La prochaine fois, tu meurs.',
  }),
  marionnettiste: () => ({
    r: 'marion1',
    c: 'v',
    t: 'Ta marionnette est morte',
    s: 'Tu restes en jeu et tu votes, mais tu ne parles plus.',
  }),
  colosse: () => ({
    r: 'colosse1',
    c: 'v',
    t: 'Les loups t’ont dévoré',
    s: 'Avant de mourir, montre du doigt le loup que tu emportes avec toi.',
  }),
  singe: () => ({
    r: 'singe1',
    c: 'v',
    t: 'Tu es tombé sur un loup',
    s: 'Tu meurs sur le coup. Le village l’apprendra au lever du jour.',
  }),
  mere: p => ({
    r: p.role || 'villageois',
    b: 1,
    t: 'Tu perds ton pouvoir',
    s: 'Tu es maintenant un simple villageois. Ne le dis à personne.',
  }),
  potion: () => ({
    r: 'infecte',
    c: 'l',
    t: 'Tu deviens loup',
    s: 'La Sorcière s’est trompée de flacon. Dès la nuit prochaine, tu te réveilles avec la meute.',
  }),
  potionv: () => ({
    r: 'villageois',
    t: 'Tu es simple villageois',
    s: 'La Sorcière s’est trompée de flacon : tu n’as plus aucun pouvoir.',
  }),
  mue: () => ({
    r: 'infecte',
    c: 'l',
    t: 'Tu deviens loup',
    s: 'Tu ne meurs pas. Dès la nuit prochaine, tu te réveilles avec la meute.',
  }),
  bredin: () => ({
    r: 'loup',
    t: 'Tu es l’allié des loups',
    s:
      'Les loups : ' +
      live()
        .filter(isWolf)
        .map(p => p.name)
        .join(', ') +
      '. Tu restes villageois, mais tu gagnes avec eux.',
  }),
  enfant: () => ({ r: 'loupne', c: 'a', t: 'Tu deviens loup', s: 'Ton modèle est mort. Tu rejoins la meute.' }),
  oui: () => ({ r: 'loup', t: 'Oui', s: 'Il y a un loup parmi les trois.' }),
  non: () => ({ r: 'renard', g: 1, t: 'Non', s: 'Aucun loup parmi les trois. Tu perds ton flair.' }),
  charme: () => ({ r: 'flute', t: 'Tu es charmé', s: 'Le Joueur de Flûte t’a envoûté.' }),
  amour: () => ({
    r: 'cupidon',
    t: 'Vous êtes amoureux',
    s: S.lovers.map(nm).join(' et ') + '. Si l’un meurt, l’autre meurt aussi.',
  }),
  victime: p => ({ r: 'sorciere', t: p.name, s: 'Victime des loups cette nuit.' }),
};

// Ancien et Marionnettiste touchés : tout de suite, ou chez la Sorcière si elle peut encore les sauver
const touches = k => {
  const a = S.a,
    l = steps(),
    so = l.includes('sorciere') && !muet('sorciere') && !S.used.soin,
    fin = so ? 'sorciere' : l.includes('mere') && live().some(p => p.role === 'mere') ? 'mere' : '';
  return (
    (k === fin ? VIC : fin ? [] : k === 'loups' ? ['loups', 'loups2'] : [k])
      .filter(x => a[x] && !(x === 'loups' && (aCarte('flamme') || mue())))
      .map(x => P(a[x]))
      .filter(p => !saved(p.id) && a.soin !== p.id && a.poison !== p.id && resiste(p))
      .map(
        p =>
          (k === 'sorciere' ? '<h3>Si la Sorcière ne le sauve pas</h3>' : '') +
          ecran(pouv(p), p.id, 'à ' + esc(p.name)),
      )
      .join('') +
    (estVa('fascin')
      ? noteV(
          (k === fin ? VIC : fin ? [] : k === 'loups' ? ['loups', 'loups2'] : [k])
            .filter(x => a[x] && !(x === 'loups' && (infecte() || mue() || aCarte('flamme'))))
            .map(x => P(a[x]))
            .filter(p => !saved(p.id) && a.soin !== p.id && a.poison !== p.id && !resiste(p))
            .map(
              p =>
                `${
                  k === 'sorciere' ? 'Si la Sorcière ne le soigne pas, t' : 'T'
                }ouche discrètement la tête de <b>${esc(p.name)}</b> : il est fasciné. Il reste en jeu, mais perd son pouvoir.`,
            ),
        )
      : '')
  );
};

const carte = p =>
  estVa('doubleje')
    ? `<p class="ecran">${btn(
        'show',
        `Montrer la carte cachée de ${esc(p.name)}<small>${p.turned ? 'Loup-Garou' : 'Villageois'}</small>`,
        p.id,
        'main',
      )}</p>`
    : `<p class="ecran">${btn(
        'show',
        `Montrer la carte de ${esc(p.name)}<small>${esc(rn(p.role))}</small>`,
        p.id,
        'main',
      )}</p>${
        (p.role === 'loup' && iplN() > 0 && !held('ipl').length) || p.turned
          ? note('s', [
              p.turned
                ? `<b>${esc(p.name)}</b> est devenu loup depuis.`
                : `<b>${esc(p.name)}</b> est peut-être l’Infect Père, noté parmi les loups.`,
            ])
          : ''
      }`;

// Fête de la moisson : la carte visée et celles de ses voisins, rangées par nom pour ne rien trahir
const trois = p => [p, ...voisins(p.id)].sort((a, b) => rn(a.role).localeCompare(rn(b.role), 'fr'));

const troisC = p => {
  const l = trois(p),
    m = l.filter(x => !x.role);
  return m.length
    ? `<div class="res">Carte de ${list(m)} pas encore notée.</div>` +
        m.map(x => btn('open', 'Noter la carte de ' + esc(x.name), x.id, 'ghost')).join(' ')
    : `<p class="ecran">${btn(
        'trois',
        `Montrer les trois cartes<small>${l.map(x => esc(rn(x.role))).join(', ')}</small>`,
        p.id,
        'main',
      )}</p>`;
};

const montre = p => {
  const r = estVa('doubleje') ? (p.turned ? 'loup' : 'villageois') : p.role;
  plein(`<span class="im">${pic(r)}</span><b>${esc(rn(r))}</b>`);
};

const montre3 = p =>
  plein(
    `<span class="tro">${trois(p)
      .map(x => `<span>${pic(x.role)}<i>${esc(rn(x.role))}</i></span>`)
      .join(
        '',
      )}</span><b>Trois voisins</b><span class="ph">Le joueur visé et ses deux voisins, dans le désordre.</span>`,
  );
