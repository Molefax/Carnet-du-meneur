// Récap et texte à copier

let JOUR; // créé une fois : c'est lent, et l'historique en demande beaucoup
const quand = t =>
  (JOUR ??= new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })).format(t);

const duree = g => {
  const m = g.t0 ? Math.round((g.f - g.t0) / 6e4) : 0;
  return m < 1 ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
};

const infos = g =>
  [g.ps.length + ' joueurs', g.n + ' nuit' + (g.n > 1 ? 's' : ''), duree(g), VAR.find(v => v.id === g.va)?.nom]
    .filter(Boolean)
    .join(', ');

const etats = p =>
  [
    p.k && 'Capitaine',
    p.a && 'Amoureux',
    p.o && 'Au départ, ' + p.o,
    p.mo && 'Modèle : ' + p.mo,
    p.l && ({ d: 'Loup (carte cachée)', i: 'Infecté', c: 'Camp des loups' }[p.l] || 'Devenu loup'),
    p.z && 'Pouvoir perdu',
    p.gr && 'Gracié',
    p.ch && 'Charmé',
    p.b && 'Allié des loups',
    p.x && (p.g ? 'Pacte signé' : 'Pacte perdu, ne joue pas la prochaine'),
  ].filter(Boolean);

const chapitres = g => {
  const j = [];
  relire(g).forEach(l => {
    const d = j.at(-1);
    if (d?.w === l.w) d.t.push(l);
    else j.push({ w: l.w, t: [l] });
  });
  return j;
};

const nbMorts = (g, w) => {
  const n = g.ps.filter(p => p.dead && p.q === w).length;
  return n ? n + ' mort' + (n > 1 ? 's' : '') : /^(Nuit [1-9]|Jour)/.test(w) ? 'aucun mort' : '';
};

function recap(g, plus = '') {
  const jours = chapitres(g);
  const J = p =>
    `<li class="row mort">${p.r ? art(p.r, p.rn) : ''}<p class="g"><b>${esc(p.n)}</b><br>${esc(p.rn)}${etats(p)
      .map(t => ` <span class="tag2">${t}</span>`)
      .join('')}<br>${
      p.dead
        ? cause(fin2(p.dead)) + (p.q ? ' <span class="dim">' + esc(p.q).replace(' ', '\u00a0') + '</span>' : '')
        : '<span class="dim">Survivant</span>'
    }</p>${p.g ? '<span class="gg">Gagnant</span>' : ''}</li>`;
  return `<div class="vic">${
    FACE[g.win] ? art(FACE[g.win], g.win) : ''
  }<div><h2>${g.win ? esc(g.win) : 'Partie non terminée'}</h2>${
    g.win ? `<p>${/^Les /.test(g.win) ? 'gagnent' : /^Personne/.test(g.win) ? '' : 'gagne'} la partie</p>` : ''
  }<p class="dim">${esc(Maj(quand(g.f)))}<br>${infos(g)}</p></div></div>${plus}
  ${sec(
    'qui',
    'Qui était qui',
    `<ul>${[...g.ps]
      .sort((a, b) => b.g - a.g)
      .map(J)
      .join('')}</ul>`,
    { n: nb(g.ps.length, 'joueur') },
  )}
  ${sec(
    'fil',
    'Le fil de la partie',
    tout('fil') +
      `<div data-z="fil">${jours
        .map(d =>
          sec(
            'ch:' + g.id + d.w,
            esc(d.w),
            `<ul class="fl">${d.t
              .map(
                (l, i) =>
                  `${l.m && !d.t[i - 1]?.m ? '<li class="mat">Au réveil</li>' : ''}<li>${dit(l.t)}${
                    l.d ? `<br><span class="dim">${esc(l.d)}</span>` : ''
                  }</li>`,
              )
              .join('')}</ul>`,
            { n: nbMorts(g, d.w) },
          ),
        )
        .join('')}</div>`,
    { n: nb(g.n, 'nuit') },
  )}
  <p style="margin-top:20px">${btn(
    'copie',
    copie === g.id ? 'Récap copié' : 'Copier le récap',
    g.id,
    '',
    'style="width:100%"',
  )}</p>`;
}

let copie = null;

const texte = g =>
  [
    `Loup-Garou, ${quand(g.f)}`,
    g.win ? 'Victoire : ' + g.win : 'Partie non terminée',
    infos(g),
    '',
    ...g.ps.map(
      p =>
        `${p.n} : ${p.rn}${etats(p).length ? ' (' + etats(p).join(', ') + ')' : ''}, ${
          p.dead ? Maj(fin2(p.dead)) + (p.q ? ', ' + p.q.toLowerCase() : '') : 'survivant'
        }${p.g ? ', gagnant' : ''}`,
    ),
    ...chapitres(g).flatMap(d => [
      '',
      d.w.toUpperCase(),
      ...d.t.flatMap((l, i) => [...(l.m && !d.t[i - 1]?.m ? ['Au réveil :'] : []), '- ' + nu(l.t)]),
    ]),
  ].join('\n');

Object.assign(V, {
  fin() {
    return (
      (S.win
        ? ''
        : `<h2>Qui a gagné ?</h2><div class="grid duo2">${WINS.filter(w => !w[1] || S.comp[w[1]])
            .map(w => btn('gagnant', w[0], w[0]))
            .join('')}</div>`) +
      (GAGNE[S.win]
        ? `<p class="ecran">${btn(
            'victoire',
            'Montrer à toute la table<small>L’image de la victoire</small>',
            '',
            'main',
          )}</p>`
        : '') +
      recap(fiche(), garderCompo())
    );
  },
});
