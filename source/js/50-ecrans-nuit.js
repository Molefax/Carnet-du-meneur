// Nuit 0 et tour de chaque rôle

Object.assign(V, {
  nuit0() {
    const l = rows0(),
      k = S.z,
      i = l.indexOf(k),
      mt = k === 'loup' && meuteOn(),
      sp = mt ? meute0() : [],
      w = [...who0(k), ...sp],
      n = mt ? tot0() : cap0(k),
      mq = mt ? loupsSp().filter(x => x !== 'ipl' && held(x).length < cap0(x)) : [],
      ip = mt && held('ipl').length < iplN();
    return `<p class="dim">Carte ${i + 1} sur ${l.length}</p><h2>${
      k === 'lovers' ? 'Les amoureux' : k === 'dj' ? 'Cartes Loup cachées' : mt ? 'Les loups' : esc(rn(k))
    }</h2>
<p class="dim">${
      k === 'lovers'
        ? 'Les deux joueurs désignés par Cupidon.'
        : k === 'dj'
          ? 'Les loups se réveillent : ce sont ceux dont la carte cachée est un Loup-Garou.'
          : mt
            ? 'Toute la meute se réveille.' +
              (cap0(k) <= 0
                ? mq.length || ip
                  ? ''
                  : ' Ils sont déjà tous notés.'
                : sp.length
                  ? ' Les loups spéciaux sont déjà notés : touche les autres.'
                  : '')
            : esc(role(k).d)
    }${n > 1 && !mt ? ` <b>${w.length} sur ${n} notés.</b>` : ''}${
      ip ? ' L’<b>Infect Père</b> n’est pas encore noté : si tu ne sais pas qui c’est, touche-le avec les autres.' : ''
    }${mq.length ? ` Pas encore noté${mq.length > 1 ? 's' : ''} : <b>${mq.map(x => esc(rn(x))).join(', ')}</b>.` : ''}${
      i === l.length - 1 && S.comp.villageois ? ' Ceux qui restent sans carte seront notés Villageois.' : ''
    }</p>
${
  k === 'loup' && estVa('peste')
    ? noteV(['Il n’y a aucun loup : appelle-les quand même, personne ne se réveillera.'])
    : auMid(k) && !mt
      ? note('s', [
          (k === 'lovers'
            ? '<b>Cupidon est resté au centre</b> : pas d’amoureux.'
            : '<b>Carte restée au centre</b>, personne ne la joue.') +
            ' Appelle-' +
            (k === 'lovers' ? 'les' : 'le') +
            ' quand même, sans effet, pour ne rien révéler.',
        ])
      : cercle(
          p => {
            const on = w.includes(p),
              t =
                k !== 'lovers' &&
                k !== 'dj' &&
                (sp.includes(p) || (!on && ((p.role && !(p.role === 'loup' && wolfCard(k))) || (mt && cap0(k) <= 0))));
            return {
              a: k === 'lovers' ? 'lover' : k === 'dj' ? 'dj' : 'set0',
              v: k + '|' + p.id,
              on,
              off: t,
              s: t && p.role ? COURT[p.role] || rn(p.role) : '',
            };
          },
          n > 1 ? `${w.length} sur ${n}` : w[0] ? esc(w[0].name) : '',
        )
}${sub0(k) ? N[k]() : ''}${
      k === 'lovers' && S.lovers?.length === 2
        ? ecran('amour', 0, 'aux amoureux') +
          (mois()
            ? `<h3>Lequel des deux trompe l’autre ?</h3><div class="grid duo2">${S.lovers
                .map(i => btn('tri', esc(nm(i)), 'a|' + i, '', `aria-pressed="${S.tri?.a === i}"`))
                .join('')}</div>${
                S.tri?.a
                  ? '<h3>Avec qui ?</h3>' +
                    grid(
                      'tri',
                      S.players.filter(p => !S.lovers.includes(p.id)),
                      p => S.tri.c === p.id,
                      'c',
                    )
                  : ''
              }`
            : '')
        : ''
    }${i ? `<p style="margin-top:24px">${btn('prev0', 'Carte précédente', '', 'ghost')}</p>` : ''}`;
  },
  nuit() {
    const k = S.step,
      c = role(k),
      l = steps(),
      i = l.indexOf(k);
    let h = `<p class="dim">Rôle ${i + 1} sur ${l.length}</p><h2>${esc(titre(k))}</h2>`;
    const who =
        k === 'loups'
          ? meute()
          : k === 'voyante' && folle()
            ? live().filter(isWolf)
            : live().filter(p => pouv(p) === k),
      rp = rappel(k),
      cu = S.custom.some(x => x.id === k);
    if (who.length) h += `<p class="dim">${list(who)}</p>`;
    else if (k === 'sorciere' && S.a.comedien === k) h += '<p class="dim">Jouée cette nuit par le Comédien</p>';
    if (cu && c.d) h += `<p>${esc(c.d)}</p>`;
    h += rp + vaRap(k);
    if (k === 'loups') {
      const b = bredin(),
        x = evs().find(x => x.id === 'bredin' && !x.off);
      if (b && !P(b).dead && x.s === S.n - 1) h += ecran('bredin', b, 'les loups à ' + esc(nm(b)));
      const ab = meute().filter(p => absents().includes(p.id));
      if (ab.length)
        h += note('s', [
          `<b>${list(ab)}</b> ${
            ab.length > 1 ? 'sont partis : ils ne dévorent' : 'est parti : il ne dévore'
          } pas cette nuit.`,
        ]);
    }
    if (exclu(k) && k !== 'loups')
      h += note('s', [`<b>${list(who)}</b> est parti jusqu’à l’aube : il ne dévore personne cette nuit.`]);
    if (S.rust && !P(S.rust).dead) {
      const c = P(S.rust);
      if (k === 'loups')
        h += note('s', [
          `<b>${esc(c.name)}</b> est contaminé par le Chevalier. Il joue normalement et mourra au réveil.${
            EFFET.includes(c.role) ? ' Son pouvoir n’aura aucun effet.' : ''
          }`,
        ]);
      else if (vide(k))
        h += note('s', [
          `<b>${esc(c.name)}</b> est contaminé : note son choix et fais comme si son pouvoir marchait. Il n’aura aucun effet.`,
        ]);
    }
    if (k === 'loups' && !folle()) {
      const nl = live().filter(p => isWolf(p) && p.nl === S.n - 1);
      if (nl.length)
        h +=
          note(
            'f',
            nl.map(
              p =>
                `<b>${esc(p.name)}</b> (${
                  p.role === 'enfant' ? 'Enfant Sauvage, modèle mort' : p.turned ? 'infecté' : 'Servante devenue loup'
                }) se réveille avec la meute pour la première fois.`,
            ),
          ) +
          nl
            .filter(p => p.role === 'enfant')
            .map(p => ecran('enfant', p.id, 'à ' + esc(p.name)))
            .join('');
      const f = live().find(p => p.role === 'fille');
      if (f && ok(f) && !mois()) h += `<p class="dim">${esc(f.name)} (Petite Fille) peut espionner.</p>`;
    }
    if (k === 'sorciere' && evOn().some(x => x.id === 'cueil' && !x.fait))
      h += `<h3>Potion en plus, laquelle ?</h3><div class="row">${[
        ['soin', 'Potion de vie'],
        ['poison', 'Potion de mort'],
      ]
        .map(x => btn('potion', x[1], x[0], 'g'))
        .join('')}</div>`;
    if (inactif(k)) h += note('s', [inactif(k) + ' Appelle-le quand même, sans effet, pour ne rien révéler.']);
    else if (exclu(k)) h += '';
    else
      h += (
        N[k] ||
        (cu
          ? () =>
              `<h3>Cible, si besoin</h3>${pick(k)}<label class="row"><input type="checkbox" data-c="ck" data-v="${esc(k)}" ${S.a[k + '_k'] ? 'checked' : ''}> La cible meurt à l’aube</label>`
          : () => '')
      )();
    if (c && !who.length && S.players.some(p => !p.role))
      h +=
        `<p style="margin-top:26px">${btn('whoo', 'Noter qui c’est (facultatif)', '', 'ghost')}</p>` +
        (sel === 'who'
          ? grid(
              'who',
              S.players.filter(p => !p.role && !p.dead),
              () => 0,
              k,
            )
          : '');
    return (
      h +
      sec(
        'nui',
        'Cette nuit',
        `<div class="fil">${l
          .map((x, j) =>
            btn(
              'goto',
              `<span>${esc(titre(x))}</span><small>${
                j === i ? 'en cours' : fait(x) ? esc(fait(x)) : j > i ? 'à appeler' : muet(x) ? 'appelé' : 'aucun choix'
              }</small>`,
              x,
              '',
              `${j === i ? 'aria-current="step"' : ''} ${j > i ? 'disabled' : ''}`,
            ),
          )
          .join('')}</div>`,
        { n: `${i + 1} sur ${l.length}`, c: 'loin' },
      )
    );
  },
});

const gridR = (a, l, v, m) =>
  `<div class="grid">${l
    .map(x => btn(a, esc(x.nom), x.id, '', `aria-pressed="${m ? m.includes(x.id) : x.id === v}"`))
    .join('')}</div>`;

const left = () => {
  const l = inGame().filter(
    x =>
      held(x.id).length < S.comp[x.id] - mid(x.id) &&
      (!['loup', 'ipl'].includes(x.id) || held('loup').length < cap0('loup')),
  );
  return l.length ? l : inGame();
};

const none = k => (S.a[k] ? '' : '<p class="dim">Rien de choisi : l’étape sera passée.</p>');

// ce que devient la victime des loups selon la carte en cours
const sortV = () => {
  const a = S.a;
  if (a.nt) return note('s', [`<b>${esc(nm(a.nt))}</b> n’a pas été touché : pas de victime des loups.`]);
  if (!a.loups) return '';
  const n = `<b>${esc(nm(a.loups))}</b>`,
    m = mue();
  let h = aCarte('toucher')
    ? `<p>${btn(
        'nt',
        `${esc(nm(a.loups))} n’a pas été touché<small>Pas de victime des loups cette nuit</small>`,
        '',
        '',
        'style="width:100%"',
      )}</p>`
    : '';
  if (m)
    h +=
      note('s', [
        `${n} ne meurt pas et devient loup (${ev(m).nom}). Il se réveillera avec la meute dès la nuit prochaine.`,
      ]) + ecran('mue', a.loups, 'à ' + esc(nm(a.loups)));
  if (m === 'spectre') h += '<h3>Quel ancien loup élimine-t-il ?</h3>' + pick('spectre', live().filter(isWolf));
  if (!m && aCarte('flamme')) {
    const w = foudre();
    h += note('s', [
      simple(P(a.loups))
        ? `${n} est protégé par le Salvateur : il survit et ne devient pas loup.`
        : `${n} survit.${w ? ` <b>${esc(w.name)}</b>, premier loup à sa gauche, meurt au réveil.` : ''}`,
    ]);
  } else if (!m && aCarte('spectre'))
    h += note('s', [
      `${n} ${
        saved(a.loups) ? 'est protégé par le Salvateur' : 'résiste à sa première attaque'
      } : il ne devient pas loup.`,
    ]);
  return h;
};

const zoneSect = () =>
  `<h3><label for="sectT" style="margin:0">Le groupe opposé</label></h3><textarea id="sectT" data-t="sectT" rows="2" maxlength="160" autocomplete="off" placeholder="Exemple : ceux qui portent des lunettes">${esc(S.sectT || '')}</textarea>`;

const colNote = (on, g) =>
  on
    ? note('f', [
        `<b>${esc(colP().name)}</b> est le Colosse : <b>${
          g ? 'laisse le Grand Méchant Loup éveillé' : 'laisse les loups éveillés'
        }</b> et touche « Suivant ». Il emporte un loup tout de suite.`,
      ])
    : '';

const neuve = t =>
  S.phase === 'nuit' ? note('f', ['L’ancienne Servante joue ce rôle comme à la première nuit : elle ' + t + '.']) : '';

const N = {
  colosse() {
    const c = colP();
    if (!c) return '';
    const l = live().filter(p => p !== c && (isWolf(p) || (!known() && !p.role))),
      x = S.a.colosse && P(S.a.colosse);
    return (
      note('f', [
        (colA()
          ? 'Les loups gardent les yeux ouverts.'
          : 'Le Grand Méchant Loup garde les yeux ouverts. Réveille aussi les autres loups.') +
          ` Réveille <b>${esc(c.name)}</b> : il montre le loup qu’il emporte. Ensuite, tout le monde se rendort.`,
      ]) +
      ecran('colosse', c.id, 'à ' + esc(c.name)) +
      '<h3>Quel loup emporte-t-il ?</h3>' +
      pick('colosse', l) +
      (x
        ? note('s', [
            `<b>${esc(c.name)}</b> et <b>${esc(x.name)}</b> meurent. La Sorcière ne peut sauver ni l’un ni l’autre.`,
          ])
        : none('colosse'))
    );
  },
  juge: () => neuve('te montre son signe secret'),
  voleur() {
    const p = P(S.a.voleur) || held('voleur')[0],
      m = S.mid,
      o = m?.every(wolfCard);
    return (
      (m ? `<div class="res">Au centre : <b>${m.map(rn).map(esc).join('</b> et <b>')}</b></div>` : '') +
      (p && !auMid('voleur')
        ? `<h3>Carte choisie par ${esc(p.name)}</h3>` +
          (m
            ? (o ? note('f', ['Les deux cartes sont des loups : il est obligé d’en prendre une.']) : '') +
              `<div class="grid">${[...new Set(m)]
                .map(k => btn('vol', esc(rn(k)), k, '', `aria-pressed="${p.role === k}"`))
                .join('')}${
                o ? '' : btn('vol', 'Il garde sa carte', 'voleur', '', `aria-pressed="${p.role === 'voleur'}"`)
              }</div>`
            : gridR('vol', inGame(), p.role)) +
          (mois() && p.role === 'voleur'
            ? '<h3>Avec qui échange-t-il sa carte ?</h3><p class="dim">Note d’abord tous les rôles comme d’habitude : l’échange se fera à la fin de la nuit 0.</p>' +
              grid(
                'vm',
                S.players.filter(x => x !== p),
                x => S.vm === x.id,
              )
            : '')
        : '') +
      `<p style="margin-top:18px">${btn(
        'toMid',
        m ? 'Modifier les cartes du centre' : 'Noter les deux cartes du centre',
        '',
        'ghost',
        'style="width:100%"',
      )}</p>`
    );
  },
  comedien() {
    if (S.phase === 'nuit0')
      return `<h3>Ses 3 cartes exposées</h3>${gridR(
        'com3',
        roles().filter(r => r.camp === 'v' && !['villageois', 'vv'].includes(r.id) && !S.comp[r.id]),
        '',
        S.com3,
      )}`;
    return `<h3>Rôle joué cette nuit</h3>${gridR(
      'com',
      S.com3?.length
        ? S.com3.filter(k => !S.comU?.includes(k)).map(role)
        : roles().filter(
            r => r.camp === 'v' && !['villageois', 'vv'].includes(r.id) && !S.comp[r.id] && !S.comU?.includes(r.id),
          ),
      S.a.comedien,
    )}${
      DUR.includes(S.a.comedien)
        ? N[S.a.comedien]()
        : S.a.comedien === 'sorciere'
          ? '<div class="res">La Sorcière sera appelée après les loups, pour lui.</div>'
          : S.a.comedien
            ? `<div class="res">${esc(role(S.a.comedien).d)} À appliquer à la main si ça se présente.</div>`
            : ''
    }`;
  },
  voyante() {
    if (folle()) {
      const e = (S.a.espion || []).map(P),
        n = live().filter(isWolf).length;
      return (
        `<h3>Chaque loup espionne un joueur</h3>` +
        grid('espion', live(), p => e.includes(p)) +
        `<p class="dim">${e.length} sur ${n}.</p>` +
        e
          .slice(-1)
          .map(p => (p.role ? carte(p) : ''))
          .join('')
      );
    }
    const p = P(S.a.voyante);
    return (
      pick(
        'voyante',
        live().filter(p => pouv(p) !== 'voyante'),
      ) +
      (p
        ? mois()
          ? troisC(p)
          : p.role
            ? carte(p)
            : `<div class="res">Carte de ${esc(p.name)} pas encore notée.</div>${btn(
                'open',
                'Noter sa carte',
                p.id,
                'ghost',
              )}`
        : '')
    );
  },
  renard() {
    const t = flair().map(P),
      m = Math.min(3, live().length) - t.length,
      w = t.filter(sent);
    return (
      '<h3>Les 3 joueurs flairés</h3>' +
      grid('renard', live(), p => t.includes(p)) +
      (m > 0
        ? `<p class="dim">Encore ${m} joueur${m > 1 ? 's' : ''} à choisir.</p>`
        : (known() || w.length
            ? ''
            : note('f', [
                'Les loups ne sont pas tous notés : regarde les trois cartes, puis dis-moi s’il y a un loup.',
              ]) +
              `<div class="row">${['oui', 'non']
                .map(x =>
                  btn(
                    'flairR',
                    x === 'oui' ? 'Il y a un loup' : 'Aucun loup',
                    x,
                    'g',
                    `aria-pressed="${S.a.flairR === x}"`,
                  ),
                )
                .join('')}</div>`) +
          (reponse()
            ? ecran(reponse(), 0, 'au Renard') +
              (reponse() === 'non' && S.a.comedien !== 'renard'
                ? note('s', ['<b>Le Renard perd son flair.</b> C’est noté pour les nuits suivantes.'])
                : '')
            : ''))
    );
  },
  enfant() {
    const e = porte('enfant');
    return e
      ? neuve('choisit son modèle') +
          '<h3>Son modèle</h3>' +
          grid(
            'model',
            live().filter(p => p !== e),
            p => e.model === p.id,
          )
      : '';
  },
  chienloup() {
    const e = porte('chienloup');
    return e
      ? neuve('choisit son camp') +
          `<div class="grid">${[
            ['chien', 'Chien (village)'],
            ['loup', 'Loup'],
          ]
            .map(([a, b]) => btn('choice', b, a, '', `aria-pressed="${e.choice === a}"`))
            .join('')}</div>`
      : '';
  },
  sectaire: () =>
    zoneSect() +
    '<h3>Qui en fait partie ?</h3><p class="dim">Touche-les : l’appli annoncera sa victoire quand ils auront tous disparu.</p>' +
    grid(
      'sect',
      live().filter(p => p.role !== 'sectaire'),
      p => S.sect?.includes(p.id),
    ),
  corbeau: () => pick('corbeau') + none('corbeau'),
  pyromane: () => '<h3>Bâtiment de</h3>' + pick('pyromane') + '<p class="dim">Utilisable une seule fois.</p>',
  salvateur: () =>
    pick(
      'salvateur',
      live().filter(
        p => p.id !== S.lastSalv && (!mois() || (q => !q || q === p || voisins(q.id).includes(p))(joueur('salvateur'))),
      ),
    ) + (S.lastSalv ? `<p class="dim">${esc(nm(S.lastSalv))} a été protégé la nuit dernière.</p>` : ''),
  loups: () =>
    (known() || estVa('doubleje')
      ? ''
      : `<h3>Noter les loups (facultatif)</h3>${grid(
          'set0',
          live().filter(p => !p.role || p.role === 'loup'),
          p => p.role === 'loup',
          'loup',
        )}`) +
    '<h3>La victime</h3>' +
    (exclu('loups') ? '<p>Aucun loup ne peut dévorer cette nuit.</p>' : '') +
    pick('loups', touchables()[0]) +
    sortV() +
    colNote(colA()) +
    (S.a.loups && iplOn() && !folle() && !aCarte('flamme') && !aCarte('spectre')
      ? `<h3>L’Infect Père${porte('ipl') ? ` (${esc(porte('ipl').name)})` : ''} fait signe ?</h3>` + N.ipl()
      : S.a.loups || S.a.nt
        ? ''
        : none('loups')) +
    (aCarte('deluge') && S.a.loups && live().length >= 6
      ? '<h3>Seconde victime (Déluge)</h3>' +
        (touchables()[1].length
          ? pick('loups2', touchables()[1])
          : '<p class="dim">Aucun loup dans l’autre refuge.</p>')
      : '') +
    touches('loups'),
  lgb: () =>
    pick(
      'lgb',
      presents().filter(p => isWolf(p) && p.role !== 'lgb' && !partis().includes(p.id)),
    ) + none('lgb'),
  ipl: () =>
    btn(
      'infect',
      (S.a.infect ? (infecte() ? 'Infecté : ' : 'Infection tentée : ') : 'Infecter ') + esc(nm(S.a.loups)),
      '',
      '',
      `aria-pressed="${!!S.a.infect}" style="width:100%${S.a.infect ? ';background:var(--bone);color:#0d1721' : ''}"`,
    ) +
    '<p class="dim">Utilisable une seule fois.</p>' +
    (S.a.infect && doute()
      ? `<label class="row coche" style="margin:14px 0"><input type="checkbox" data-c="faux" ${S.a.faux ? 'checked' : ''}><span>C’est <b>${esc(nm(S.rust))}</b>, contaminé, qui a fait signe</span></label>`
      : '') +
    (!S.a.infect
      ? ''
      : !infecte()
        ? note('s', [
            `<b>${esc(nm(S.a.loups))}</b> n’est pas infecté : ${
              {
                c: 'l’Infect Père est contaminé, son pouvoir est sans effet. La victime est dévorée normalement.',
                s: 'le Salvateur le protège. L’infection est perdue.',
                r: 'c’est sa première attaque (' + rn(P(S.a.loups).role) + '). L’infection est perdue.',
              }[rate()]
            } N’en dis rien aux loups.`,
          ])
        : ecran('infect', S.a.loups, 'à ' + esc(nm(S.a.loups)))),
  gml: () =>
    '<h3>Seconde victime</h3>' +
    pick(
      'gml',
      presents().filter(p => !isWolf(p) && !p.fasc && aCote(p) && p.id !== S.a.loups && p.id !== S.a.loups2),
    ) +
    none('gml') +
    colNote(!colA() && colH('gml'), 1) +
    touches('gml'),
  sorciere() {
    const col = colP(),
      cx = S.a.colosse && P(S.a.colosse),
      v = VIC.filter(k => !colH(k))
        .map(k => S.a[k])
        .filter(x => x && !(x === S.a.loups && (infecte() || mue() || aCarte('flamme'))))
        .map(P);
    return (
      note('s', [
        ...(col
          ? [
              `<b>${esc(col.name)}</b> (Colosse) est mort${
                cx
                  ? ` et a emporté <b>${esc(cx.name)}</b>. La Sorcière ne peut sauver ni l’un ni l’autre.`
                  : '. La Sorcière ne peut pas le sauver.'
              }`,
            ]
          : []),
        ...(v.length
          ? v.map(p => `<b>${esc(p.name)}</b> est attaqué${saved(p.id) ? ', mais protégé par le Salvateur' : ''}.`)
          : col
            ? []
            : ['Aucune victime des loups cette nuit.']),
      ]) +
      v.map(p => montrer('victime', p.id, 'Montrer la victime : ' + esc(p.name))).join('') +
      (mois()
        ? '<h3>Sa seule potion, pour qui ?</h3>' +
          pick(
            'sorcM',
            live().filter(p => !partis().includes(p.id)),
          ) +
          (S.a.sorcM
            ? `<h3>Résultat pour ${esc(nm(S.a.sorcM))}</h3><div class="grid duo2">${Object.entries(RES)
                .map(([k, t]) => btn('sorcR', t, k, '', `aria-pressed="${S.a.sorcR === k}"`))
                .join('')}</div><p>${btn('sorcR', 'Tirer au sort', '', 'ghost', 'style="width:100%"')}</p>` +
              (S.a.sorcR === 'l'
                ? ecran('potion', S.a.sorcM, 'à ' + esc(nm(S.a.sorcM)))
                : S.a.sorcR === 'v'
                  ? ecran('potionv', S.a.sorcM, 'à ' + esc(nm(S.a.sorcM)))
                  : '')
            : '') +
          touches('sorciere')
        : (S.used.soin
            ? '<p class="dim">Potion de vie déjà utilisée.</p>'
            : v.length
              ? '<h3>Potion de vie</h3>' + pick('soin', v)
              : '') +
          (S.used.poison
            ? '<p class="dim">Potion de mort déjà utilisée.</p>'
            : '<h3>Potion de mort</h3>' +
              pick(
                'poison',
                live().filter(p => !partis().includes(p.id)),
              )) +
          touches('sorciere'))
    );
  },
  artificier() {
    const b = live().filter(p => p.bomb);
    return (
      '<h3>Où pose-t-il sa bombe ?</h3>' +
      pick(
        'artificier',
        live().filter(p => !p.bomb && p.role !== 'artificier'),
      ) +
      (b.length ? `<p class="dim">Déjà piégé : ${list(b)}</p>` : '') +
      none('artificier')
    );
  },
  mere: () =>
    '<h3>Qui perd son pouvoir ?</h3>' +
    pick(
      'mere',
      live().filter(p => !isWolf(p) && !partis().includes(p.id)),
    ) +
    none('mere') +
    (S.a.mere && nul(P(S.a.mere))
      ? ecran('mere', S.a.mere, 'à ' + esc(nm(S.a.mere)))
      : S.a.mere && !vide('mere')
        ? note('s', [`<b>${esc(nm(S.a.mere))}</b> n’a pas de pouvoir à perdre.`])
        : '') +
    touches('mere'),
  singe() {
    const v = (S.a.singe || []).map(P),
      stop = v.some(loupVu);
    return (
      '<p class="dim">Il agit une seule nuit dans la partie. Ne touche personne s’il attend.</p>' +
      grid(
        'singe',
        live().filter(p => p.role !== 'singe'),
        p => v.includes(p),
      ) +
      v
        .slice(-1)
        .map(p =>
          p.role
            ? carte(p)
            : `<div class="res">Carte de ${esc(p.name)} pas encore notée.</div>${btn(
                'open',
                'Noter sa carte',
                p.id,
                'ghost',
              )}`,
        )
        .join('') +
      (stop
        ? note('s', [
            '<b>C’est un loup.</b> ' +
              (S.a.comedien === 'singe' ? 'Le Comédien' : 'Le Singe Savant') +
              ' meurt à l’aube.',
          ]) + ecran('singe', 0, S.a.comedien === 'singe' ? 'au Comédien' : 'au Singe Savant')
        : '') +
      (stop && !held('singe').length && S.a.comedien !== 'singe'
        ? '<p>Note qui est le Singe Savant ci-dessous pour que sa mort soit comptée.</p>'
        : '')
    );
  },
  soeurs: () => '<p>Elles se concertent en silence. Rien à noter.</p>',
  freres: () => '<p>Ils se concertent en silence. Rien à noter.</p>',
  boulanger: () => '<p>Il ouvre et referme les yeux. Rien à noter.</p>',
  gitane: () => '<h3>Spirite</h3>' + pick('gitane') + none('gitane'),
  flute: () =>
    (mois() ? '<h3>Un joueur à charmer</h3>' : '<h3>Deux joueurs à charmer</h3>') +
    grid(
      'flute',
      live().filter(p => !p.charmed && p.role !== 'flute'),
      p => S.a.flute?.includes(p.id),
    ) +
    (S.players.some(p => p.charmed) ? `<p class="dim">Déjà charmés : ${list(live().filter(p => p.charmed))}</p>` : '') +
    (S.a.flute?.length ? ecran('charme', 0, 'aux charmés') : ''),
};
