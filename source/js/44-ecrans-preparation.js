// Avant la partie : prêt, centre, rôles, joueurs, compo

// bascule rapide entre la compo et les joueurs, chacun garde sa position de défilement
const bascule = () => {
  const k = cards() - (S.comp.voleur ? 2 : 0),
    n = S.players.length;
  return `<div class="bas" role="group" aria-label="Compo ou joueurs">${btn(
    'bas',
    `Compo <small>${k}</small>`,
    'cartes',
    '',
    `aria-pressed="${S.phase === 'cartes'}"`,
  )}${btn('bas', `Joueurs <small>${n}</small>`, 'joueurs', '', `aria-pressed="${S.phase === 'joueurs'}"`)}</div>`;
};

const vaBloc = () => {
  const v = va(),
    pb = vaPb();
  return (
    sec(
      'va',
      'Variante',
      `<select id="va" data-c="va" aria-label="Variante"><option value="">Aucune</option>${[
        ['p', 'Livret Le Pacte'],
        ['a', 'Scénarios des 25 ans'],
      ]
        .map(
          ([g, t]) =>
            `<optgroup label="${t}">${VAR.filter(x => x.g === g)
              .map(x => `<option value="${x.id}" ${v === x ? 'selected' : ''}>${esc(x.nom)}</option>`)
              .join('')}</optgroup>`,
        )
        .join('')}</select>${
        v
          ? `<section class="note n-s"><p style="margin:0;font-size:18px">${esc(v.d)}</p>${
              v.m && cards() && nbCompo(S.comp) < v.m
                ? `<p>Encore ${nb(v.m - nbCompo(S.comp), 'carte')} pour arriver à ${v.m} joueurs.</p>`
                : ''
            }${S.vaT ? `<p>${esc(S.vaT)}</p>` : ''}${
              v.id === 'doubleje' && cards()
                ? `<p>À distribuer en plus, face cachée : 2 Loups-Garous et ${Math.max(0, nbCompo(S.comp) - 2)} Villageois.</p>`
                : ''
            }${
              v.id === 'peste' && S.comp.loup
                ? `<p>Dans ton paquet, remplace ${
                    S.comp.loup > 1 ? 'les ' + S.comp.loup + ' cartes Loup-Garou' : 'la carte Loup-Garou'
                  } par ${S.comp.loup > 1 ? 'des' : 'un'} Villageois.</p>`
                : ''
            }<p>${btn('regle', 'Règles de la variante', 'va-' + v.id, '', 'style="width:100%"')}</p></section>`
          : ''
      }`,
      { res: v ? esc(v.nom) : 'aucune' },
    ) +
    `${
      v
        ? `${
            pb.length
              ? `<section class="note n-f"><h3>Compo à corriger</h3><ul>${pb.map(x => `<li>${x}</li>`).join('')}</ul><p>${btn(
                  'vafix',
                  'Corriger la compo',
                  '',
                  'ghost',
                  'style="width:100%;box-shadow:inset 0 0 0 1px #1d0606"',
                )}</p></section>`
              : ''
          }`
        : ''
    }`
  );
};

const noteV = l =>
  va() && l.length
    ? `<section class="note n-m"><h3>Variante, ${esc(va().nom)}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></section>`
    : '';

const vaPub = () =>
  VAJ[S.va]
    ? {
        id: 'va',
        v: va(),
        im: VAJ[S.va][0],
        l: VAJ[S.va][1].filter(t => typeof t === 'string' || S.comp[t[0]]).map(t => (typeof t === 'string' ? t : t[1])),
      }
    : null;

const V = {};

Object.assign(V, {
  pret() {
    return `<h2>Tout est prêt</h2><p class="dim">${S.players.length} joueurs, ${cards()} cartes.${
      va()
        ? `<br>Variante : <b>${esc(va().nom)}</b>${
            vaPub() ? '' : ', secrète. Elle n’apparaît pas quand tu présentes les rôles.'
          }`
        : ''
    }</p><div class="menu">${btn(
      'toRoles',
      'Présenter les rôles<small>Montre aux joueurs ' +
        (vaPub() ? 'la variante et ' : '') +
        'les cartes en jeu</small>',
    )}${btn('toNuit0', 'Commencer la nuit 0', '', 'main')}${btn('retourJ', 'Modifier les joueurs', '', 'ghost')}</div>`;
  },
  centre() {
    const m = S.mid || [],
      n = m.length;
    return `<h2>Les deux cartes au centre</h2><p class="dim">Une fois les cartes distribuées, regarde les deux qui restent et note-les ici. Toi seul les vois.</p>
<div class="grid duo">${[0, 1]
      .map(i =>
        m[i]
          ? btn('midx', pic(m[i]) + esc(rn(m[i])), i, '', `aria-label="Retirer ${esc(rn(m[i]))}"`)
          : `<div class="place">${i === n ? 'Choisis une carte' : ''}</div>`,
      )
      .join('')}</div>
${n === 2 && m.every(wolfCard) ? note('f', ['Les deux cartes sont des loups : le Voleur devra en prendre une.']) : ''}${
      m.includes('voleur')
        ? note('s', [
            'Le Voleur est au centre : personne ne le joue cette partie. Il sera appelé quand même, pour ne rien révéler.',
          ])
        : ''
    }
<h3>Les cartes de la partie</h3><div class="grid">${inGame()
      .map(r => {
        const q = m.filter(x => x === r.id).length;
        return btn('mid', esc(r.nom) + (q > 1 ? ' × 2' : ''), r.id, '', `aria-pressed="${q > 0}"`);
      })
      .join('')}</div>`;
  },
  roles() {
    const l = present(),
      v = vaPub();
    return `<h2>Les rôles en jeu</h2><p>${btn(
      'dia',
      'Présenter un par un' + (v ? '<small style="display:block">La variante d’abord, puis les rôles</small>' : ''),
      0,
      '',
      'style="width:100%"',
    )}</p>${
      v ? `<h3>Variante</h3><p>${btn('dia', `<b>${esc(v.v.nom)}</b>`, 0, '', 'style="width:100%"')}</p>` : ''
    }${sec('tg', 'Gentils', tuiles(l.filter(r => !mechant(r))), {
      n: nb(l.filter(r => !mechant(r)).length, 'rôle'),
    })}${sec('tm', 'Méchants', tuiles(l.filter(mechant)), {
      n: nb(l.filter(mechant).length, 'rôle'),
    })}<p style="margin-top:22px">${btn(
      'photos',
      'Mettre mes cartes en photo',
      'jeu',
      'ghost',
      'style="width:100%"',
    )}</p>`;
  },
  joueurs() {
    const n = S.players.length,
      k = cards() - (S.comp.voleur ? 2 : 0);
    return (
      bascule() +
      `<h2>${n} joueur${n > 1 ? 's' : ''}${k ? ' sur ' + k : ''}</h2><p class="dim">${
        k ? `Ta compo est prévue pour ${k} joueur${k > 1 ? 's' : ''}. ` : ''
      }Entre-les dans l’ordre des places autour de la table, en tournant vers la gauche.</p>
<form id="fa" class="row"><input id="na" class="g" placeholder="Prénom, ou plusieurs avec des virgules" autocomplete="off" aria-label="Prénoms"><button class="main">Ajouter</button></form>
${habitues()}
${
  n > 2
    ? sec(
        'tab',
        'La table',
        `<p class="dim">${
          P(sel?.pl)
            ? `Touche celui avec qui <b>${esc(nm(sel.pl))}</b> échange sa place.`
            : 'Touche deux joueurs pour échanger leurs places.'
        }</p>${cercle(
          p => ({ a: 'place', v: '|' + p.id, on: sel?.pl === p.id }),
          btn('tourne', 'Tourner', '', 'ghost', 'aria-label="Tourner la table d’une place"'),
        )}`,
      )
    : ''
}
${(h => (n > 2 ? sec('lis', 'La liste', h, { n: nb(n, 'joueur') }) : h))(
  `<ul>${S.players
    .map(
      (p, i) =>
        `<li class="row"><span class="g">${esc(p.name)}</span>${btn(
          'up',
          '↑',
          i,
          'ic ghost',
          `aria-label="Monter ${esc(p.name)}" ${i ? '' : 'disabled'}`,
        )}${btn(
          'down',
          '↓',
          i,
          'ic ghost',
          `aria-label="Descendre ${esc(p.name)}" ${i < n - 1 ? '' : 'disabled'}`,
        )}${btn('del', '×', i, 'ic ghost', `aria-label="Retirer ${esc(p.name)}"`)}</li>`,
    )
    .join('')}</ul>`,
)}
${
  n && k && n !== k && (S.comp.villageois || 0) + n - k >= 0
    ? `<p>${btn(
        'fill',
        n > k ? `Ajouter ${n - k} Villageois à la compo` : `Retirer ${k - n} Villageois de la compo`,
        '',
        '',
        'style="width:100%"',
      )}</p>`
    : ''
}
${n < k ? `<p>${btn('demo', 'Compléter avec des joueurs fictifs', '', 'ghost', 'style="width:100%"')}</p>` : ''}`
    );
  },
  cartes() {
    const k = cards(),
      n = k - (S.comp.voleur ? 2 : 0);
    return (
      bascule() +
      `<h2>${
        k ? `Compo pour ${n} joueur${n > 1 ? 's' : ''}` : 'Choisis ta compo'
      }</h2><p class="dim">${k} carte${k > 1 ? 's' : ''}, dont ${nWolf()} loup${nWolf() > 1 ? 's' : ''}.${
        S.comp.voleur ? ' Le Voleur ajoute 2 cartes au centre.' : ''
      }${S.comp.comedien ? ' Les 3 cartes du Comédien ne comptent pas.' : ''}${
        S.players.length && k
          ? `<br>${S.players.length} joueur${S.players.length > 1 ? 's' : ''} entré${S.players.length > 1 ? 's' : ''} : ${
              S.players.length === n
                ? 'le compte est bon'
                : S.players.length > n
                  ? `il manque ${S.players.length - n} carte${S.players.length - n > 1 ? 's' : ''}`
                  : `${n - S.players.length} carte${n - S.players.length > 1 ? 's' : ''} en trop`
            }.`
          : ''
      }</p>
${tout('compo')}<div data-z="compo">${vaBloc()}${mesCompos()}${sec(
        'prop',
        'Proposer une compo',
        `<div class="row"><button class="ic" data-a="nb" data-v="-1" aria-label="Un joueur de moins">−</button><span class="g" style="text-align:center;font-size:20px"><b>${nbj()}</b> joueurs</span><button class="ic" data-a="nb" data-v="1" aria-label="Un joueur de plus">+</button></div>
<div class="pre">${[
          ['hab', 'Habituelle'],
          ['var', 'Autre'],
          ['sur', 'Surprise'],
        ]
          .map(([a, b]) => btn('auto', b, a, '', `aria-pressed="${S.idee === a && k > 0}"`))
          .join(
            '',
          )}</div><p class="dim">Autre et Surprise changent à chaque appui. Surprise ajoute un ou deux rôles que vous jouez moins.</p>`,
        { res: nbj() + ' joueurs' },
      )}
${
  k
    ? sec(
        'ta',
        'Ta compo',
        `${
          estVa('doubleje') || estVa('peste')
            ? ''
            : `<p style="font-size:19px"><b>${penche()}</b> <span class="dim">(estimation)</span></p><p style="font-size:19px"><b>${mechants(S.comp)}</b> méchant${mechants(S.comp) > 1 ? 's' : ''}, <b>${n - mechants(S.comp)}</b> gentil${n - mechants(S.comp) > 1 ? 's' : ''}</p>`
        }<p>${roles()
          .filter(r => S.comp[r.id])
          .map(r => `<span class="tag">${S.comp[r.id] > 1 && r.k < 2 ? S.comp[r.id] + ' ' : ''}${esc(r.nom)}</span>`)
          .join('')}</p>`,
        { res: estVa('doubleje') || estVa('peste') ? '' : penche() },
      ) +
      `${garderCompo()}${
        n < 6
          ? ''
          : note(
              'c',
              tropDe(S.comp, n).map(
                f =>
                  `<b>Beaucoup de ${f.t} pour ${n} joueurs</b> : ${Object.keys(f.c)
                    .filter(k => S.comp[k])
                    .map(rn)
                    .map(esc)
                    .join(', ')}. Risque : ${f.e}. Enlèves-en un pour rééquilibrer.`,
              ),
            )
      }`
    : ''
}
${listeRoles(r => FREQ.has(r.id) || S.custom.some(x => x.id === r.id), 'r-')}
${sec(
  'lx',
  'Rôles moins joués',
  listeRoles(r => !FREQ.has(r.id) && !S.custom.some(x => x.id === r.id), 'x-'),
  { def: false, n: nbC(roles().filter(r => !FREQ.has(r.id) && !S.custom.some(x => x.id === r.id))) },
)}
${sec(
  'maison',
  'Ajouter un rôle maison',
  `<form id="fr"><input id="rn" placeholder="Nom du rôle" aria-label="Nom du rôle"><label><input id="rd" placeholder="Pouvoir (facultatif)" aria-label="Pouvoir"></label>
<select id="rc" aria-label="Camp">${Object.entries(CAMP)
    .map(([a, b]) => `<option value="${a}">${b}</option>`)
    .join(
      '',
    )}</select><label><select id="rw" aria-label="Appel"><option value="jamais">Pas appelé, à noter en nuit 0</option><option value="avant">Chaque nuit, avant les loups</option><option value="apres">Chaque nuit, après les loups</option></select></label><button>Ajouter ce rôle</button></form>`,
  { def: false },
)}</div>`
    );
  },
});
