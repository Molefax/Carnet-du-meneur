// Accueil et dessin de l’écran courant

const clock = () => {
  const s = Math.max(0, Math.round(T.run ? (T.run - Date.now()) / 1000 : T.left));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

// bouton principal du bas : phase -> [action, texte, permis ?]
const F = {
  cartes: [
    'toJoueurs',
    () => (nWolf() || estVa('doubleje') ? 'Entrer les joueurs' : 'Ajoute au moins un loup'),
    () => nWolf() > 0 || (estVa('doubleje') && cards() > 0),
  ],
  joueurs: [
    'toPret',
    () => {
      const d = cards() - need();
      return d > 0
        ? `Il manque ${d} joueur${d > 1 ? 's' : ''}`
        : d < 0
          ? `${-d} joueur${d < -1 ? 's' : ''} en trop`
          : 'Continuer';
    },
    () => cards() === need() && (nWolf() > 0 || estVa('doubleje')),
  ],
  election: ['nuit1', () => (S.cap ? 'Commencer la nuit 1' : 'Continuer sans capitaine'), () => 1],
  roles: ['toNuit0', 'Commencer la nuit 0', () => 1],
  centre: [
    'midok',
    () => ['Passer sans les noter', 'Encore une carte', 'Commencer la nuit 0'][S.mid?.length || 0],
    () => S.mid?.length !== 1,
  ],
  nuit0: ['next0', () => (S.z === rows0().at(-1) ? 'Élire le Capitaine' : 'Suivant'), () => 1],
  nuit: [
    'next',
    () =>
      S.step === steps().at(-1)
        ? 'Réveiller le village'
        : fait(S.step) || muet(S.step)
          ? 'Suivant'
          : 'Passer sans choisir',
    () => 1,
  ],
  aube: ['apply', 'C’est annoncé, continuer', () => 1],
  jour: ['night', 'Le village s’endort', () => S.voted],
  fin: ['again', 'Nouvelle partie', () => 1],
};

const etat = () =>
  S.phase === 'fin'
    ? 'Partie terminée'
    : S.phase === 'election'
      ? 'Élection du Capitaine'
      : S.n || S.phase === 'nuit0'
        ? (['aube', 'jour'].includes(S.phase) ? 'Jour ' : 'Nuit ') + S.n + ', ' + live().length + ' en vie'
        : cards() + (cards() > 1 ? ' cartes choisies' : ' carte choisie');

const enCours = () => S.players.length > 0 || cards() > 0;

// accueil : trois rôles au hasard, jamais ceux qu'on vient de voir
const tirage = (a = []) =>
  R0.map(r => r[0])
    .filter(k => !a.includes(k))
    .map(k => [Math.random(), k])
    .sort((x, y) => x[0] - y[0])
    .slice(0, 3)
    .map(x => x[1]);

let TRIO = tirage();

// pages ouvertes depuis l'accueil ; vue est aussi le numéro d'une partie de l'historique
const VUES = { photos: photosVue, tous: tousVue, regl: reglVue, stats: statsVue, compos: composVue, hist: historique };

function accueil() {
  const g = enCours(),
    k = (a, t, d, c = '') => btn(a, t + (d ? `<small>${d}</small>` : ''), '', c);
  decor('');
  $('hd').className = '';
  $('ti').textContent = 'Carnet du meneur';
  $('su').textContent = 'Partie de loup-garou';
  $('nav').hidden = $('ft').hidden = true;
  if (vue) {
    $('m').innerHTML = (VUES[vue] || historique)();
    return;
  }
  $('m').innerHTML =
    `<div class="trio">${TRIO.map(pic).join('')}</div><div class="menu">` +
    (neuf
      ? `<h2>Nouvelle partie</h2><p class="dim">Elle remplace la partie enregistrée.</p>${k(
          'memes',
          'Mêmes joueurs, même compo',
          '',
          'main',
        )}${k('zero', 'Repartir de zéro', '', '')}${k('retour', 'Retour', '', 'ghost')}`
      : (g ? k('reprendre', S.phase === 'fin' ? 'Revoir la partie' : 'Reprendre', etat(), 'main') : '') +
        k('neuve', 'Nouvelle partie', '', g ? '' : 'main') +
        k('tousr', 'Règles', roles().length + ' rôles et ' + VAR.length + ' variantes') +
        k(
          'hist',
          'Historique',
          hist.length ? hist.length + ' partie' + (hist.length > 1 ? 's' : '') : 'Aucune partie pour l’instant',
        ) +
        (perso.compos.length
          ? k(
              'compos',
              'Tes compos',
              nb(perso.compos.length, 'compo') + ' gardée' + (perso.compos.length > 1 ? 's' : ''),
            )
          : '') +
        k(
          'regl',
          'Sauvegarde et réglages',
          reg.sauve ? 'Dernière sauvegarde : ' + dateC(reg.sauve) : 'Jamais sauvegardé',
        )) +
    (stock
      ? ''
      : '<p class="dim">Ce navigateur ne permet pas d’enregistrer : la partie sera perdue si tu fermes la page.</p>') +
    '</div>';
}

function draw() {
  dessine();
  majTout();
}

function dessine() {
  veille();
  if (home) return accueil();
  $('nav').hidden = $('ft').hidden = false;
  const g = !!S.n || ['nuit0', 'election'].includes(S.phase),
    day = ['aube', 'jour', 'election'].includes(S.phase);
  decor(
    tab !== 'partie'
      ? ''
      : S.q[0]
        ? { chasseur: 'chasseur', colosse: 'colosse', bouc: 'bouc', serv: 'servante', cap: 'election' }[S.q[0].t] ||
          (S.phase === 'jour' || S.phase === 'aube' ? 'vote' : '')
        : S.phase === 'centre'
          ? 'voleur'
          : S.phase === 'jour' && S.voted && live().some(p => p.graced === S.n)
            ? 'idiot'
            : { election: 'election', aube: 'aube', jour: 'vote' }[S.phase]
              ? { election: 'election', aube: 'aube', jour: 'vote' }[S.phase]
              : S.phase === 'nuit'
                ? S.step
                : S.phase === 'nuit0'
                  ? ['loup', 'dj'].includes(S.z)
                    ? 'loups'
                    : S.z
                  : '',
    tab === 'partie' && S.phase === 'fin' ? S.win : '',
  );
  $('hd').className = day ? 'jour' : S.phase === 'fin' && tab === 'partie' && GAGNE[S.win] ? 'fin' : '';
  $('ti').textContent =
    S.phase === 'fin'
      ? 'Fin de partie'
      : S.phase === 'election'
        ? 'Élection'
        : S.phase === 'centre'
          ? 'Avant la nuit'
          : g
            ? (day ? 'Jour ' : 'Nuit ') + S.n
            : 'Carnet du meneur';
  $('su').textContent = g
    ? live().length +
      ' en vie' +
      (estVa('peste')
        ? ''
        : ', ' +
          (!known()
            ? 'loups à noter'
            : 'dont ' + live().filter(isWolf).length + ' loup' + (live().filter(isWolf).length > 1 ? 's' : '')))
    : S.phase === 'centre'
      ? S.players.length + ' joueurs'
      : 'Partie de loup-garou';
  $('nav').innerHTML =
    [
      ['partie', 'Partie'],
      ['village', 'Village'],
      ['journal', 'Journal'],
    ]
      .map(([a, b]) => btn('tab', b, a, '', `aria-current="${tab === a}"`))
      .join('') +
    btn('menu', 'Menu') +
    (g && S.phase !== 'fin'
      ? btn(
          'cacher',
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.600"/><path d="M4 20 20 4"/></svg>',
          '',
          'oeil',
          'aria-label="Cacher l’écran"',
        )
      : '');
  $('nav').className = g && S.phase !== 'fin' ? 'oe' : '';
  const w = winner(),
    q = S.q[0];
  let h = '';
  if (tab === 'village')
    h = `<h2>Le village</h2><p class="dim">Touche un joueur pour corriger quoi que ce soit.</p>${
      S.players.length > 2
        ? cercle(p => ({ a: 'open', v: p.id, s: p.role ? rn(p.role) : '' }), live().length + ' en vie')
        : ''
    }${sec(
      'vil',
      'Les joueurs',
      `<ul>${S.players
        .map(
          p =>
            `<li><button class="pl ${p.dead ? 'dead' : ''}" data-a="open" data-v="${p.id}"><b>${esc(p.name)}</b> ${
              p.role ? esc(rn(p.role)) : '<span class="dim">carte à identifier</span>'
            }<br>${p.dead ? `<span class="tag">Mort : ${cause(p.dead)}</span>` : ''}${tags(p)
              .map(t => `<span class="tag">${esc(t)}</span>`)
              .join('')}</button></li>`,
        )
        .join('')}</ul>`,
      { n: S.players.length },
    )}${g && S.center ? `<h3>Cartes au centre</h3><p>${S.center.map(rn).map(esc).join(' et ')}</p>` : ''}${
      g && S.comp.sectaire && !auMid('sectaire')
        ? zoneSect() +
          (S.sect?.length
            ? `<p class="dim">Encore en vie : ${list(S.sect.map(P).filter(p => p && !p.dead)) || 'personne'}.</p>`
            : '')
        : ''
    }${
      g
        ? sec(
            'pou',
            'Pouvoirs utilisés',
            `<p class="dim">${
              [
                ['soin', 'Potion de vie'],
                ['poison', 'Potion de mort'],
                ['infect', 'Infection'],
                ['renard', 'Flair du Renard'],
                ['juge', 'Second vote'],
                ['pyro', 'Incendie'],
                ['singe', 'Visites du Singe'],
              ]
                .filter(x => S.used[x[0]])
                .map(x => x[1])
                .join(', ') || 'Aucun pour l’instant'
            }${S.noPow ? '. Les villageois ont perdu leurs pouvoirs.' : ''}</p>`,
          )
        : ''
    }`;
  else if (tab === 'journal')
    h = `<h2>Journal</h2>${
      S.log.length
        ? tout('jou') +
          `<div data-z="jou">${chapitres({
            log: S.log,
            ps: S.players.map(p => ({ n: p.name, rn: p.role ? rn(p.role) : '' })),
          })
            .reverse()
            .map(d =>
              sec(
                'ch:j' + S.gid + d.w,
                esc(d.w),
                `<ul class="fl">${d.t
                  .slice()
                  .reverse()
                  .map(l => `<li>${dit(l.t)}</li>`)
                  .join('')}</ul>`,
                { n: nbMorts({ ps: S.players.map(p => ({ dead: p.dead, q: p.quand })) }, d.w) },
              ),
            )
            .join('')}</div>`
        : '<p class="dim">Les événements de la partie s’inscriront ici.</p>'
    }<p>${btn('stop', sel === 'stop' ? 'Confirmer l’arrêt de la partie' : 'Arrêter la partie', '', 'ghost')}</p>`;
  else if (q) {
    const mo = S.phase === 'jour' && !S.voted && q.t !== 'serv' ? morts() : [];
    h =
      Q[q.t](q) +
      (mo.length
        ? `<h3 style="margin-top:32px">Déjà annoncés</h3><ul>${mo
            .map(p => `<li><b>${esc(p.name)}</b> (${esc(rn(p.role))})<br>${cause(p.dead)}</li>`)
            .join('')}</ul>`
        : '');
  } else
    h =
      (w && S.phase !== 'fin'
        ? `<div class="res al"><b>Victoire : ${esc(w)}</b><p>${btn('end', 'Terminer la partie', w)}</p></div>`
        : '') + V[S.phase]();
  $('m').innerHTML = h;
  const f = tab === 'partie' && !q && F[S.phase];
  $('ft').innerHTML = `<div class="row">${btn('undo', 'Annuler', '', 'ghost', H.length ? '' : 'disabled')}${
    tab === 'partie' && !q && aideOk()
      ? btn('aide', '?', '', 'ghost aid', 'aria-label="Un joueur n’a pas compris sa carte"')
      : ''
  }${
    tab !== 'partie'
      ? btn('tab', 'Revenir à la partie', 'partie', 'main')
      : q
        ? q.t === 'bouc'
          ? btn('qdone', 'Valider', '', 'main')
          : q.t === 'serv'
            ? btn('servok', 'Continuer', '', 'main', q.on && !q.s ? 'disabled' : '')
            : ['role', 'ipl'].includes(q.t)
              ? '<span class="g"></span>'
              : btn('qdone', 'Personne', '', 'main')
        : f
          ? btn(f[0], typeof f[1] === 'function' ? f[1]() : f[1], '', 'main', f[2]() ? '' : 'disabled')
          : '<span class="g"></span>'
  }</div>`;
}
