// Élection, matin, débat et vote

Object.assign(V, {
  election() {
    return `<h2>Qui est élu Capitaine ?</h2><p class="dim">Son vote compte double. S’il meurt, il désigne son successeur.</p>${grid('elec', live(), p => p.id === S.cap)}${vaRap('election')}${
      S.cap || S.tamb || evs().length ? tambour() : ''
    }${cartesT()}`;
  },
  aube() {
    const { d, info, sans, pub = [] } = S.dawn,
      { m, q, an, ours } = suite();
    return `<h2>${m.length ? (m.length > 1 ? m.length + ' morts' : 'Un mort') : 'Aucun mort'} cette nuit</h2>
<section class="note n-a"><h3>À annoncer au village</h3>${
      m.length ? '' : '<p style="font-size:19px"><b>Personne n’est mort cette nuit.</b></p>'
    }${m
      .map(x => {
        const i = d.findIndex(y => y.id === x.id),
          p = P(x.id);
        return `<div class="row mort">${p.role ? pic(p.role) : ''}<p class="g"><b>${esc(p.name)}</b><br>${esc(rn(p.role))}${cache({ dead: x.c })}${mot({ ...p, dead: x.c, turned: x.t })}<br>${cause(x.c)}</p>${
          i >= 0 ? btn('spare', 'Épargner', i, 'ghost') : ''
        }</div>`;
      })
      .join('')}${
      pub.length + an.length ? `<ul>${[...pub.map(inf), ...an].map(x => `<li>${x}</li>`).join('')}</ul>` : ''
    }</section>
${vaRap('reveil')}${rappel('reveil', [...new Set([...evAt(S.n - 1), ...evOn()])])}${note(
      'e',
      q
        .map(
          x =>
            ({
              chasseur: `<b>${esc(nm(x.id))}</b> (Chasseur) choisit qui il emporte.`,
              colosse: `<b>${esc(nm(x.id))}</b> (Colosse) emporte un loup.`,
              bour: `<b>${esc(nm(x.id))}</b> (bourreau) désigne son successeur.`,
              cap: `<b>${esc(nm(x.id))}</b> (Capitaine) désigne son successeur.`,
              tamb: `Le Capitaine nomme un nouveau Tambour à la place de <b>${esc(nm(x.id))}</b>.`,
              role: `Regarder la carte de <b>${esc(nm(x.id))}</b>.`,
              ipl: `Vérifier si <b>${esc(nm(x.id))}</b> était l’Infect Père.`,
            })[x.t],
        )
        .filter(Boolean)
        .concat(
          evs()
            .filter(x => x.s === S.n && !x.off)
            .map(x => `Jouer la carte du Tambour : <b>${esc(ev(x.id).nom)}</b>.`),
        ),
    )}
${note('s', [
  ...info.map(inf),
  ...(ours === 3
    ? [
        `<b>${list(held('ours'))}</b> (Montreur d’Ours) a perdu son pouvoir : annonce l’ours calme tous les matins, pour ne rien révéler.`,
      ]
    : []),
])}
${
  sans?.length
    ? `<p class="dim">Appelés sans choix : ${sans.map(k => esc(titre(k))).join(', ')}. Si c’est un oubli, touche « Annuler », puis le rôle dans la liste de la nuit.</p>`
    : ''
}`;
  },
  jour() {
    let h = `<h2>${S.voted ? 'Le vote est passé' : 'Débat et vote'}</h2>`;
    h += egalite() + luneBloc() + (S.voted ? vaRap('soir') : '');
    if (S.voted)
      h += note(
        'a',
        S.players
          .filter(p => p.quand === 'Jour ' + S.n && statut(p))
          .map(
            p =>
              `<b>${esc(p.name)}</b> (${
                p.pris ? 'carte prise par la Servante' : p.role ? esc(rn(p.role)) : 'carte inconnue'
              })${mot(p)}`,
          ),
      );
    if (!S.voted) {
      const mo = morts(),
        ann = annonces();
      h += fen(
        'recap',
        'Récap du matin',
        mo.length ? mo.map(p => esc(p.name)).join(', ') : 'aucun mort',
        `<ul>${[
          ...(mo.length
            ? mo.map(p => `<b>${esc(p.name)}</b> (${esc(rn(p.role))})${cache(p)}${mot(p)}<br>${cause(p.dead)}`)
            : ['Personne n’est mort cette nuit.']),
          ...ann,
        ]
          .map(x => `<li>${x}</li>`)
          .join('')}</ul>`,
        true,
        'note n-r',
      );
    }
    h += tambour(1);
    if (S.rust && !P(S.rust).dead)
      h += note('s', [
        `<b>${esc(nm(S.rust))}</b> est contaminé par le Chevalier : il jouera la nuit prochaine, puis mourra au réveil.`,
      ]);
    if (!S.voted && !carteOn('deluge'))
      h += `<button class="pli" data-a="chrono" aria-expanded="${chrono}"><span>Chrono</span><b id="${chrono ? '' : 'tm'}">${chrono ? '' : clock()}</b><i>${chrono ? '−' : '+'}</i></button>${
        chrono
          ? `<div class="big" id="tm">${clock()}</div><div class="row">${btn('tmin', '− 1 min', '', 'ghost g')}${btn(
              'trun',
              T.run ? 'Pause' : 'Lancer',
              '',
              'g',
            )}${btn('tplus', '+ 1 min', '', 'ghost g')}</div>`
          : ''
      }`;
    h += cartesT();
    const dl = carteOn('deluge'),
      mf = carteOn('mefiance'),
      ca = carteOn('cauch'),
      L = presents(),
      plus = t =>
        cites().length
          ? `<p>${btn('tous', 'Éliminer ' + list(cites().map(P)), '', 'main', 'style="width:100%"')}</p>`
          : `<p class="dim">${t}</p>`;
    if (!S.voted && dl) h += `<p>${btn('novote', 'Pas de vote, continuer', '', 'main', 'style="width:100%"')}</p>`;
    else if (!S.voted) {
      const ac = S.acc || [],
        mx = Math.max(0, ...ac.map(x => x.n)),
        tot = ac.reduce((a, x) => a + x.n, 0),
        nv = live().filter(p => p.noVote || muets().includes(p.id) || absents().includes(p.id));
      h += fen(
        'acc',
        'Accusations',
        ac.length ? ac.map(x => esc(nm(x.id)) + ' ' + x.n).join(', ') : 'aucune',
        `${nv.length ? `<p>${nv.length > 1 ? 'Ne votent pas' : 'Ne vote pas'} : <b>${list(nv)}</b>.</p>` : ''}${
          ac.length
            ? `<ul class="acc">${ac
                .map(
                  (x, i) =>
                    `<li class="row ${x.n === mx && mx ? 'max' : ''}"><span class="g"><b>${esc(nm(x.id))}</b>${
                      S.corbeau === x.id ? '<br><small>dont 2 du Corbeau</small>' : ''
                    }</span>${btn(
                      'acm',
                      '−',
                      i,
                      'ic',
                      `aria-label="Une voix de moins pour ${esc(nm(x.id))}" ${x.n ? '' : 'disabled'}`,
                    )}${btn(
                      'acn',
                      x.n,
                      i,
                      'n',
                      `aria-label="${x.n} voix pour ${esc(nm(x.id))}, choisir le nombre" aria-expanded="${voixDe === x.id}"`,
                    )}${btn('acp', '+', i, 'ic', `aria-label="Une voix de plus pour ${esc(nm(x.id))}"`)}${btn(
                      'acx',
                      '×',
                      i,
                      'ic ghost',
                      `aria-label="Retirer ${esc(nm(x.id))}"`,
                    )}</li>${voixDe === x.id ? choixVoix(x, i, live().length - nv.length) : ''}`,
                )
                .join('')}</ul><p class="dim">${tot} voix notée${tot > 1 ? 's' : ''}.${
                mx && ac.filter(x => x.n === mx).length > 1
                  ? ca
                    ? ' Égalité en tête : tous sont éliminés.'
                    : S.cap
                      ? ` Égalité en tête : ${esc(nm(S.cap))} (Capitaine) tranche.`
                      : ' Égalité en tête.'
                  : ''
              }</p>`
            : '<p class="dim">Ton mémo : ajoute les joueurs accusés, puis leurs voix.</p>'
        }
  <p>${btn('acc', sel === 'acc' ? 'Terminé' : 'Ajouter un accusé', '', 'ghost', 'style="width:100%"')}</p>${
    sel === 'acc' ? grid('aca', L, p => ac.some(x => x.id === p.id)) : ''
  }`,
      );
      let v =
        vaRap('vote') +
        rappel(
          'vote',
          evOn().filter(x => x.s < S.n && !ouvC(x)),
        ) +
        (mf
          ? evGrid(mf, evs().indexOf(mf), L) + plus('Touche tous ceux que personne n’a désignés.')
          : `${
              ca
                ? plus('Note les voix dans « Accusations » : les plus cités seront proposés ici.') +
                  '<h3>Ou un seul joueur</h3>'
                : ''
            }${grid('vsel', L, p => sel === p.id)}`);
      const p = !mf && P(sel);
      if (p) {
        if (!p.role) v += `<h3>Quelle carte avait ${esc(p.name)} ?</h3>${gridR('vrole', left(), selRole)}`;
        const no = p.role || selRole ? '' : 'disabled',
          pi = aCarte('pile');
        const bc = boucV(p);
        if (bc)
          v += noteV([
            `<b>${esc(bc.name)}</b> (Bouc Émissaire) est assis à côté : il meurt à la place de <b>${esc(p.name)}</b>, dont la carte reste secrète.`,
          ]);
        v += pi
          ? `<h3>La pièce pour ${esc(p.name)}</h3>${
              piece
                ? `<div class="res" role="status"><b>${piece}</b> : ${piece === 'Pile' ? 'gracié' : 'éliminé'}</div>`
                : ''
            }<div class="row">${btn('grace', 'Pile : gracié', 'pile', piece === 'Pile' ? 'g main' : 'g')}${btn(
              'vote',
              'Face : éliminé',
              '',
              piece === 'Face' ? 'g main' : 'g',
              no,
            )}</div><p>${btn('lance', 'Lancer la pièce ici', '', 'ghost', 'style="width:100%"')}</p>`
          : `<p>${btn('vote', 'Éliminer ' + esc((bc || p).name), '', 'main', 'style="width:100%" ' + no)}</p>`;
        if (aCarte('pacte'))
          v += `<p>${btn(
            'grace',
            'Il signe le pacte<small>Il échappe au vote</small>',
            'pacte',
            '',
            'style="width:100%"',
          )}</p>`;
      }
      v += `<p class="row">${
        !mois() && live().some(p => p.role === 'bouc' && ok(p))
          ? btn('egal', 'Égalité, le Bouc meurt', '', 'ghost g')
          : ''
      }${btn('novote', 'Personne', '', 'ghost g')}</p>`;
      h += fen('vote', mf ? 'Qui n’a aucune voix ?' : 'Qui meurt ?', p ? esc(p.name) : '', v);
    }
    if (!S.voted) {
    } else {
      const c = (S.cond || []).map(P),
        bo = carteOn('bourreau');
      if (bo?.who?.length)
        c.forEach(p => {
          if (p.role)
            h += `<p class="ecran">${btn(
              'show',
              `Montrer au bourreau (${noms(bo.who)})<small>La carte de ${esc(p.name)}</small>`,
              p.id,
              'main',
            )}</p>`;
        });
      const rv = evOn().filter(
        x => !x.fait && c.length && (x.id === 'mecont' ? !c.some(isWolf) : x.id === 'enthou' && c.some(isWolf)),
      );
      if (rv.length)
        h += rappel('apres', rv) + `<p>${btn('revote', 'Revoter maintenant', '', '', 'style="width:100%"')}</p>`;
    }
    if (S.voted && live().some(x => x.role === 'juge' && ok(x)) && !S.used.juge)
      h += `<p>${btn('juge', 'Le Juge Bègue impose un second vote', '', 'ghost', 'style="width:100%"')}</p>`;
    if (estVa('peste') && live().length)
      h += `<p style="margin-top:28px">${btn(
        'end',
        'Le village a compris : c’est la peste',
        'Le village',
        'ghost',
        'style="width:100%"',
      )}</p>`;
    return h;
  },
});

// rejoue les morts à blanc pour montrer aussi amoureux, bombes et choix à venir
const suite = () => {
  const b = JSON.stringify(S),
    av = S.players.filter(p => p.dead).map(p => p.id),
    d = S.dawn.d;
  S.dawn = null;
  S.phase = 'jour';
  S.q = [];
  S.ours = null;
  lever(d);
  const o = {
    m: S.players.filter(p => p.dead && !av.includes(p.id)).map(p => ({ id: p.id, c: p.dead, t: p.turned })),
    q: S.q,
    an: annonces(),
    ours: grogne(),
  };
  S = JSON.parse(b);
  return o;
};

// ce que le village doit savoir au réveil, en plus des morts
const grogne = () => {
  const o = live().find(p => p.role === 'ours');
  return !o ? 0 : !ok(o) ? 3 : isWolf(o) || isWolf(near(o.id, -1)) || isWolf(near(o.id, 1)) ? 1 : 2;
};

const annonces = () => {
  const nv = live().filter(p => p.noVote),
    o = S.ours ?? grogne(),
    fa = S.players.filter(p => p.fasc),
    fn = fa.filter(p => p.fasc === S.n).length;
  return [
    estVa('fascin') &&
      (fn
        ? `<b>${fn > 1 ? fn + ' joueurs de plus sont fascinés' : 'Un joueur de plus est fasciné'}</b>, sans dire qui.`
        : '<b>Personne n’a été fasciné</b> cette nuit.'),
    o &&
      (o === 1
        ? '<b>L’ours grogne</b> : un loup est à côté du Montreur.'
        : o === 3
          ? '<b>L’ours reste calme</b>.'
          : '<b>L’ours reste calme</b> : pas de loup à côté du Montreur.'),
    S.corbeau && !P(S.corbeau).dead && `<b>${esc(nm(S.corbeau))}</b> a 2 voix contre lui (Corbeau).`,
    S.spirite && !P(S.spirite).dead && `<b>${esc(nm(S.spirite))}</b> pose une question aux morts (Gitane).`,
    nv.length && `<b>${list(nv)}</b> ne vote${nv.length > 1 ? 'nt' : ''} pas.`,
  ].filter(Boolean);
};

const inf = x => (typeof x === 'string' ? esc(x) : `<b>${esc(x.n)}</b> ${esc(x.t)}`);

const cause = t => `<span class="cause">${esc(Maj(t))}</span>`;

const Q = {
  serv: q => {
    const l = servantes(q.id),
      p = P(q.id),
      s = P(q.s);
    return `<h2>${esc(p.name)} est éliminé</h2><p class="dim">${esc(rn(p.role))}</p><label class="row coche"><input type="checkbox" data-c="serv" ${q.on ? 'checked' : ''}><span>${
      l.length === 1 ? `<b>${esc(l[0].name)}</b> (Servante Dévouée)` : 'La Servante Dévouée'
    } a récupéré son rôle</span></label>${
      q.on && l.length > 1 ? `<h3>Qui est la Servante ?</h3>${grid('servq', l, x => x.id === q.s)}` : ''
    }${
      q.on && s
        ? note('s', [
            `<b>${esc(s.name)}</b> devient <b>${esc(rn(p.role))}</b>, avec un pouvoir tout neuf.` +
              ({
                enfant: ' La nuit prochaine, elle choisira son modèle.',
                chienloup: ' La nuit prochaine, elle choisira son camp.',
                juge: ' La nuit prochaine, elle te montrera son signe.',
              }[p.role] || ''),
            `La carte de <b>${esc(p.name)}</b> n’a aucun effet à sa mort.`,
          ])
        : ''
    }`;
  },
  bour: q =>
    `<h2>Le bourreau est mort</h2><h3>Successeur choisi par ${esc(nm(q.id))}</h3>${grid('bours', live(), () => 0, q.i)}`,
  tamb: q =>
    `<h2>${
      q.c ? esc(nm(q.id)) + ' devient Capitaine' : 'Le Tambour est mort'
    }</h2><h3>Nouveau Tambour, choisi par le Capitaine</h3>${grid(
      'stamb',
      live().filter(p => p.id !== S.cap),
      () => 0,
    )}`,
  ipl: q =>
    `<h2>Quel loup était ${esc(nm(q.id))} ?</h2><div class="grid duo">${['loup', 'ipl']
      .map(k => btn('quel', pic(k) + esc(rn(k)), k))
      .join('')}</div>`,
  colosse: q =>
    `<h2>${esc(nm(q.id))} était le Colosse</h2><h3>Quel loup emporte-t-il ?</h3>${grid(
      'tirc',
      live().filter(isWolf),
      () => 0,
    )}`,

  role: q => `<h2>Quelle carte avait ${esc(nm(q.id))} ?</h2>${gridR('qrole', left())}`,
  chasseur: q =>
    `<h2>${esc(nm(q.id))} ${
      P(q.id).role === 'chasseur' || P(q.id).pris ? 'était le Chasseur' : 'a le pouvoir du Chasseur'
    }</h2><h3>Qui emporte-t-il ?</h3>${grid('tir', mois() ? voisins(q.id) : live(), () => 0)}`,
  cap: q =>
    `<h2>Le Capitaine est mort</h2><h3>Successeur choisi par ${esc(nm(q.id))}</h3>${grid('succ', live(), () => 0)}`,
  bouc: () =>
    `<h2>Le Bouc Émissaire est sacrifié</h2><h3>Qui ne votera pas demain ?</h3>${grid('ban', live(), p =>
      S.ban?.includes(p.id),
    )}`,
};
