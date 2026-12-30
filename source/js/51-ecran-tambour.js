// Capitaine, Tambour et cartes en cours

const evL = (x, b) =>
  `<li><div class="row"><span class="g"><b>${esc(ev(x.id).nom)}</b>${
    ev(x.id).ty === 'p' ? ' <span class="tag2">permanent</span>' : ''
  }<br>${esc(ev(x.id).d)}</span></div>${b ? `<div class="row" style="margin-top:8px">${b}</div>` : ''}</li>`;

// Capitaine et Tambour : qui ils sont, les cartes prévues, noter une carte
const tambour = c => {
  const i = x => evs().indexOf(x),
    w = evWait(),
    t = S.cap || S.tamb || evs().length,
    q = (n, o, a, l) =>
      `<div class="row"><span class="g"><span class="dim">${n}</span><br><b style="font-size:19px">${o}</b></span>${btn(a, l, '', 'ghost')}</div>`;
  return fen(
    'tamb',
    c ? (t ? 'Capitaine et Tambour' : 'Capitaine') : 'Tambour',
    [c && (S.cap ? esc(nm(S.cap)) : 'aucun'), t && S.tamb && esc(nm(S.tamb))].filter(Boolean).join(', '),
    (c
      ? q(
          'Capitaine',
          S.cap
            ? esc(nm(S.cap)) + ' <small>(vote double)</small>'
            : S.capW
              ? 'Aucun <small>(successeur au prochain jour)</small>'
              : 'Aucun',
          'capo',
          S.cap ? 'Changer' : 'Élire',
        ) + (sel === 'cap' ? grid('cap', live(), p => p.id === S.cap) : '')
      : '') +
      (t
        ? `<div${c ? ' style="margin-top:12px"' : ''}>${q(
            'Tambour',
            S.tamb ? esc(nm(S.tamb)) : 'Personne',
            'tambo',
            S.tamb ? 'Changer' : 'Nommer',
          )}</div>${
            sel === 'tamb'
              ? `<p class="dim">Choisi par le Capitaine, qui ne peut pas se nommer lui-même.</p>` +
                grid(
                  'tamb',
                  live().filter(p => p.id !== S.cap),
                  p => p.id === S.tamb,
                )
              : ''
          }
${
  w.length
    ? `<h3>Prévu au prochain jour</h3><ul>${w
        .map(x => evL(x, btn('evu', 'Utiliser maintenant', i(x), 'g') + btn('evx', 'Retirer', i(x), 'ghost g')))
        .join('')}</ul>`
    : ''
}
<p>${btn('evl', 'Noter une carte du Tambour', '', '', 'style="width:100%"')}</p>`
        : ''),
    !evOn().some(x => x.s === S.n),
    'n-t',
  );
};

// une fenêtre par carte en cours : ouverte le jour où elle est jouée
const ouvC = x => plis['ev' + evs().indexOf(x)] ?? (x.s === S.n && !S.voted);

const cartesT = () =>
  evOn()
    .map(x => {
      const i = evs().indexOf(x),
        e = ev(x.id),
        f = FINI.includes(x.id);
      return fen(
        'ev' + i,
        esc(e.nom),
        PV.includes(x.id) && x.who?.length
          ? 'sans vote : ' +
              x.who
                .map(P)
                .filter(p => p && !p.dead)
                .map(p => esc(p.name))
                .join(', ')
          : x.who?.length
            ? x.who
                .map(P)
                .filter(p => p && !p.dead)
                .map(p => esc(p.name))
                .join(', ')
            : 'carte du Tambour',
        `<p>${esc(e.d)}</p>${effet(x, i)}<p>${btn(
          'evoff',
          f ? 'C’est fait, effacer la carte' : 'Retirer la carte',
          i,
          f ? 'main' : 'ghost',
          'style="width:100%"',
        )}</p>`,
        ouvC(x),
        'ct',
      );
    })
    .join('');

const evBtn = (e, d) => {
  const n = evs().filter(x => x.id === e.id).length;
  return btn(
    'evp',
    esc(e.nom) +
      (n ? `<br><small>${n < e.k ? `${n} déjà jouée${n > 1 ? 's' : ''}` : 'déjà jouée'}</small>` : '') +
      (d ? `<br><small>${esc(e.d)}</small>` : ''),
    e.id,
    '',
    n >= e.k ? 'disabled' : '',
  );
};

const evRes = t => {
  const m = plat(t).split(' ').filter(Boolean);
  if (!m.length)
    return ['i', 'd', 'p']
      .map(t =>
        sec(
          'e-' + t,
          TY[t],
          `<div class="grid duo2">${EV.filter(e => e.ty === t)
            .map(e => evBtn(e))
            .join('')}</div>`,
          { n: EV.filter(e => e.ty === t).length },
        ),
      )
      .join('');
  const a = EV.filter(e => m.every(x => plat(e.nom).includes(x))),
    b = EV.filter(e => !a.includes(e) && m.every(x => plat(e.nom + ' ' + e.d).includes(x)));
  return (
    (a.length ? `<div class="grid duo2" style="margin-top:14px">${a.map(e => evBtn(e)).join('')}</div>` : '') +
      (b.length
        ? `<h3>Trouvé dans l’effet</h3><div class="grid" style="grid-template-columns:1fr">${b.map(e => evBtn(e, 1)).join('')}</div>`
        : '') || '<p>Aucune carte trouvée.</p>'
  );
};

const evListe = () => {
  $('dlg').className = 'evs';
  $('dlg').innerHTML =
    `<div class="evh"><div class="row"><h2 class="g">Quelle carte ?</h2>${btn('close', 'Fermer', '', 'ghost')}</div><form id="evf"><input id="evq" type="search" placeholder="Chercher une carte" aria-label="Chercher une carte du Tambour" autocomplete="off" enterkeyhint="search"></form></div><div id="evr" aria-live="polite">${evRes('')}</div>`;
  if (!$('dlg').open) $('dlg').showModal();
  $('dlg').scrollTop = 0;
};

const evCarte = id => {
  const e = ev(id);
  $('dlg').innerHTML =
    `<p class="dim">${TY[e.ty]}</p><h2>${esc(e.nom)}</h2><p class="say">${esc(e.d)}</p><h3>Quand l’utilises-tu ?</h3><p>${btn(
      'evn',
      'Maintenant',
      id,
      'main',
      'style="width:100%"',
    )}</p><p>${btn('evt', 'Au prochain jour', id, '', 'style="width:100%"')}</p><p>${btn(
      'evl',
      'Choisir une autre carte',
      '',
      'ghost',
      'style="width:100%"',
    )}</p>`;
  $('dlg').scrollTop = 0;
};

const evAdd = (id, d) => {
  $('dlg').close();
  mut(() => {
    const autre = { cueil: 'deluge', deluge: 'cueil' }[id],
      inv = { cueil: 'chasse', deluge: 'chasse', repas: 'bal', bal: 'repas' }[id],
      vu = k =>
        evs()
          .filter(x => x.id === k && x.who?.length)
          .at(-1);
    let who;
    // hommes et femmes, plus jeunes et plus âgés : repris d'une carte déjà jouée
    if (vu(autre)) who = vu(autre).who;
    else if (vu(inv))
      who = live()
        .filter(p => !vu(inv).who.includes(p.id))
        .map(p => p.id);
    else if (id === 'chasse') {
      const f = vu('cueil') || vu('deluge');
      if (f)
        who = live()
          .filter(p => !f.who.includes(p.id))
          .map(p => p.id);
    }
    S.ev = [...evs(), { id, s: S.n + d, ...(who ? { who: who.filter(i => !P(i).dead) } : {}) }];
    if (!d) plis['ev' + (S.ev.length - 1)] = true;
    log(
      (S.tamb ? 'Le Tambour (' + gn(S.tamb) + ') joue la carte' : 'Une carte du Tambour est jouée :') +
        ' « ' +
        ev(id).nom +
        ' »' +
        (d ? ', pour le lendemain.' : '.'),
      ev(id).d,
    );
  });
  if (!d) voir('ev' + (S.ev.length - 1));
};

// où rappeler chaque carte : tour d'un rôle, débat et vote, juste après le vote, réveil
const RAP = {
  somn: {
    voyante: () =>
      S.a.voyante && P(S.a.voyante).role
        ? `Annonce à voix haute que la Voyante a vu : <b>${esc(rn(P(S.a.voyante).role))}</b>. Ne dis pas chez qui.`
        : 'Quand elle aura vu une carte, annonce le rôle à voix haute, sans dire chez qui.',
  },
  toucher: { loups: () => 'Un loup doit toucher la victime. Sinon, indique-le sous son nom.' },
  bourreau: {
    vote: x =>
      x.who?.length ? `Montre la carte du condamné à <b>${noms(x.who)}</b> seulement.` : 'Le village élit un bourreau.',
  },
  ensev: { reveil: () => 'Ne révèle pas la carte des victimes des loups.' },
  bredin: {},
  petiot: {
    vote: x => {
      const n = x.who?.length ? `<b>${noms(x.who)}</b>` : 'Le plus jeune';
      return x.s === S.n
        ? n + ' est absent : il ne vote pas et on ne vote pas contre lui.'
        : n + ' est revenu : son vote compte triple aujourd’hui.';
    },
    loups: x =>
      x.who?.length && x.s === S.n - 1 ? `<b>${noms(x.who)}</b> est parti : il ne peut pas être dévoré.` : '',
  },
  flamme: {
    loups: () =>
      'Un simple Villageois attaqué devient loup. Sinon la victime survit et le premier loup à sa gauche meurt.',
  },
  mecont: {
    vote: x => (x.fait ? '' : 'Si le condamné n’est pas un loup, on revote aussitôt.'),
    apres: () => `<b>${list(S.cond.map(P))}</b> n’était pas un loup : le village revote, sans débat.`,
  },
  enthou: {
    vote: x => (x.fait ? '' : 'Si le condamné est un loup, on revote aussitôt.'),
    apres: () => `<b>${list(S.cond.map(P))}</b> : un loup de moins. Le village revote, sans débat.`,
  },
  infl: {
    vote: x =>
      x.who?.length
        ? `On vote dans cet ordre : <b>${ordre(x.who[0])
            .map(p => esc(p.name))
            .join(', ')}</b>.`
        : 'On vote chacun son tour, en désignant du doigt.',
  },
  nuitfous: {
    voyante: () => 'Cette nuit, ce sont les loups qui espionnent.',
    loups: () => `Cette nuit, les loups dorment. La victime est choisie par <b>${list(meute())}</b>.`,
  },
  spectre: { loups: () => 'La victime devient loup et élimine un des anciens loups.' },
  cauch: {
    vote: () =>
      `Pas de débat : chacun accuse un joueur${
        gauche(dernier()) ? `, en commençant par <b>${esc(gauche(dernier()).name)}</b>` : ''
      }. Note les voix, puis élimine les plus cités.`,
  },
  pile: { vote: () => 'Choisis le condamné, puis indique si la pièce le gracie.' },
  eclipse: {
    vote: x =>
      'On débat dos à dos.' +
      (x.who?.length ? ` Perd son vote : <b>${noms(x.who)}</b>.` : ' Celui qui se trompe perd son vote.'),
  },
  mefiance: { vote: () => 'Chacun désigne ses deux amis en même temps.' },
  chatiment: {},
  pacte: { vote: () => 'Choisis le condamné, puis indique s’il signe le pacte.' },
  jourfous: {
    vote: () =>
      ['sorciere', 'chasseur', 'salvateur']
        .map(k => [held(k)[0], held(ECH[k])[0]])
        .filter(l => l.every(p => p && !p.dead))
        .map(
          l =>
            `<b>${esc(l[0].name)}</b> et <b>${esc(l[1].name)}</b> échangent leurs pouvoirs (${esc(rn(l[0].role))}, ${esc(rn(l[1].role))}).`,
        )
        .concat(
          S.lovers?.every(i => !P(i).dead)
            ? `Les amoureux <b>${list(S.lovers.map(P))}</b> votent l’un contre l’autre. Si l’un meurt, l’autre survit.`
            : [],
        )
        .join('<br>') || 'Aucun échange possible avec les joueurs en vie.',
    voyante: () => fouT('voyante'),
    sorciere: () => fouT('sorciere'),
    salvateur: () => fouT('salvateur'),
  },
  chasse: {
    vote: x =>
      x.who?.length
        ? `<b>${noms(x.who)}</b> : absent${x.who.length > 1 ? 's' : ''}. Pas de vote, et on ne vote pas contre eux.`
        : 'Indique les hommes partis. Indique-le dans la fenêtre de la carte.',
    loups: x => (x.who?.length ? `<b>${noms(x.who)}</b> : partis, ils ne peuvent pas être dévorés.` : ''),
  },
  cueil: {
    vote: x =>
      x.who?.length
        ? `<b>${noms(x.who)}</b> : absent${x.who.length > 1 ? 's' : ''}. Pas de vote, et on ne vote pas contre eux.`
        : 'Indique les femmes parties. Indique-le dans la fenêtre de la carte.',
    sorciere: x => (x.fait ? '' : 'La Sorcière reçoit une potion en plus.'),
  },
  philippe: {},
  miracle: {},
  manieres: {
    vote: x =>
      'On parle chacun son tour.' +
      (x.who?.length ? ` Perd son vote : <b>${noms(x.who)}</b>.` : ' Celui qui se trompe perd son vote.'),
  },
  nimoi: {
    vote: x =>
      'Interdit de dire « moi » ou « loup ».' +
      (x.who?.length ? ` Perd son vote : <b>${noms(x.who)}</b>.` : ' Celui qui se trompe perd son vote.'),
  },
  deluge: {
    vote: () => 'Pas de vote aujourd’hui.',
    loups: x =>
      live().length < 6
        ? 'Moins de 6 joueurs : une seule victime.'
        : x.who?.length
          ? `À l’église : <b>${noms(x.who)}</b>. Les autres sont à l’auberge. Une victime par refuge où il y a un loup.`
          : 'Les loups peuvent faire deux victimes.',
  },
  repas: {
    vote: x =>
      x.who?.length
        ? `<b>${noms(x.who)}</b> : absent${x.who.length > 1 ? 's' : ''}. Pas de vote, et on ne vote pas contre eux.`
        : 'Indique qui est au banquet. Indique-le dans la fenêtre de la carte.',
  },
  bal: {
    vote: x =>
      x.who?.length
        ? `<b>${noms(x.who)}</b> : absent${x.who.length > 1 ? 's' : ''}. Pas de vote, et on ne vote pas contre eux.`
        : 'Indique qui est au bal. Indique-le dans la fenêtre de la carte.',
    loups: x => (x.who?.length ? `<b>${noms(x.who)}</b> : au bal, ils ne peuvent pas être dévorés.` : ''),
  },
  spirit: {},
};

const fouT = k => {
  const p = live().find(p => pouv(p) === k && p.role !== k);
  return p ? `C’est <b>${esc(p.name)}</b> (${esc(rn(p.role))}) qui joue ce rôle cette nuit.` : '';
};

// ce que le meneur doit indiquer pour chaque carte, et comment l'effet s'applique ensuite
const QUI = {
  chasse: 'Quels hommes partent ?',
  cueil: 'Quelles femmes partent ?',
  repas: 'Qui part au banquet ?',
  bal: 'Qui part au bal ?',
  petiot: 'Qui est le plus jeune ?',
  deluge: 'Qui est à l’église ? (les femmes)',
  eclipse: 'Qui s’est retourné ?',
  manieres: 'Qui a coupé la parole ?',
  nimoi: 'Qui a dit un mot interdit ?',
  bourreau: 'Qui est élu bourreau ?',
  bredin: 'Qui devient l’allié des loups ?',
  infl: 'Qui vote en premier ?',
  chatiment: 'Qui est désigné ?',
};

const UN = ['petiot', 'bourreau', 'bredin', 'infl', 'chatiment'];

const FINI = ['philippe', 'miracle', 'chatiment', 'spirit', 'moissons', 'dimanche', 'lundi'];

const SEUL = {
  somn: 'Rappelé à chaque tour de la Voyante, avec le rôle à annoncer.',
  toucher: 'Pendant le tour des loups, un bouton te permet d’indiquer que la victime n’a pas été touchée.',
  ensev: 'Les victimes des loups seront marquées « ne pas révéler » chaque matin.',
  flamme: 'S’applique tout seul la nuit prochaine, dès que tu notes la victime des loups.',
  spectre: 'S’applique la nuit prochaine, dès que tu notes la victime des loups.',
  nuitfous: 'La nuit prochaine, les tours changent tout seuls.',
  jourfous: 'Les pouvoirs sont échangés jusqu’à l’aube.',
  mecont: 'Après le vote, l’appli te propose de revoter si le condamné n’est pas un loup.',
  enthou: 'Après le vote, l’appli te propose de revoter si le condamné est un loup.',
  cauch: 'Note les voix dans « Accusations » : un bouton élimine les plus cités.',
  mefiance: 'Dans la fenêtre « Qui n’a aucune voix ? », touche ceux qui n’ont aucune voix.',
  pile: 'Choisis le condamné dans « Qui meurt ? » : les deux côtés de la pièce te seront proposés.',
  pacte: 'Choisis le condamné dans « Qui meurt ? » : tu pourras indiquer qu’il signe.',
};

const evGrid = (x, i, l) => grid('evw', l, p => x.who?.includes(p.id), i);

const effet = (x, i) => {
  const id = x.id,
    d = dernier(),
    de = d ? `<b>${esc(nm(d))}</b>, dernier éliminé,` : 'Le dernier éliminé';
  let h = '';
  if (id === 'philippe') return `<h3>Qui est élu Capitaine ?</h3>${grid('cap', live(), p => p.id === S.cap)}`;
  if (id === 'miracle') {
    const v = S.players.filter(p => p.dead === 'loups'),
      m = Math.max(...v.map(p => p.nuit)),
      l = v.filter(p => p.nuit === m);
    return l.length
      ? `<h3>Qui revient en vie ?</h3><p class="dim">Il revient tout de suite en simple Villageois.</p>${grid('mira', l, () => 0, i)}`
      : '<p>Les loups n’ont encore tué personne.</p>';
  }
  if (id === 'spirit') {
    const f = premier(),
      g = d && gauche(d);
    return f
      ? note('f', [
          `${
            g ? `<b>${esc(g.name)}</b>, à gauche du dernier éliminé,` : 'Un joueur'
          } pose une question à <b>${esc(nm(f))}</b>, première victime, qui répond par oui ou non.`,
        ])
      : '<p>Personne n’est encore mort.</p>';
  }
  if (id === 'bredin' || id === 'chatiment')
    h += `<p>${de} choisit${id === 'bredin' ? ' un joueur qui n’est pas loup' : ''}.</p>`;
  if (id === 'infl') h += `<p>${de} choisit qui commence.</p>`;
  if (QUI[id])
    h +=
      `<h3>${QUI[id]}</h3>` +
      evGrid(x, i, id === 'bredin' ? live().filter(p => !isWolf(p)) : PV.includes(id) ? presents() : live());
  const w = x.who?.[0] && P(x.who[0]);
  if (id === 'chatiment' && w)
    h += `<div class="row" style="margin-top:14px">${btn(
      'chat',
      'Défendu par deux joueurs : sauvé',
      i + '|0',
      'g',
    )}${btn('chat', 'Pas assez défendu : éliminé', i + '|' + w.id, 'g main')}</div>`;
  else if (id === 'bredin' && w)
    h +=
      ecran('bredin', w.id, 'les loups à ' + esc(w.name)) + '<p class="dim">Le bouton reviendra au tour des loups.</p>';
  else if (SEUL[id]) h += `<p>${SEUL[id]}</p>`;
  const t = RAP[id]?.vote?.(x);
  if (t && !PV.includes(id) && (!QUI[id] || x.who?.length)) h += note('f', [t]);
  return h;
};

const rappel = (ou, l = evOn()) =>
  note(
    'm',
    l
      .map(x => [x, RAP[x.id]?.[ou]?.(x)])
      .filter(y => y[1])
      .map(([x, t]) => `<b>${esc(ev(x.id).nom)}</b><br>${t}`),
  );

const aCarte = (id, l = evOn()) => l.some(x => x.id === id);

// Nouvelle Lune : la carte du matin, à partir du jour 2
const luneBloc = () =>
  estVa('lune') && S.n > 1 && !S.voted && !evs().some(x => x.s === S.n)
    ? noteV([
        `Carte Événement du matin.<div class="row" style="margin-top:8px">${btn(
          'evl',
          'Noter la carte',
          '',
          'g',
          'style="color:var(--ink)"',
        )}${btn('evh', 'En tirer une', '', 'g', 'style="color:var(--ink)"')}</div>`,
      ])
    : '';
