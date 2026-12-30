// Historique et statistiques

// ce que racontent les parties terminées
function statsVue() {
  const G = hist.filter(g => g.win),
    J = new Map(),
    Ro = {},
    D = {};
  let t = 0,
    tn = 0,
    nu = 0;
  G.forEach(g => {
    nu += g.n;
    if (g.t0) {
      tn++;
      t += g.f - g.t0;
    }
    vrais(g).forEach(p => {
      const k = plat(p.n);
      J.has(k) || J.set(k, { n: p.n, p: 0, v: 0, l: 0, m: 0, s: 0 });
      const j = J.get(k);
      j.p++;
      j.v += !!p.g;
      j.l += p.c === 'l' || !!p.l;
      j.m += p.q === 'Nuit 1';
      j.s += !p.dead;
    });
    g.ps.forEach(p => {
      if (p.r) {
        const r = (Ro[p.r] ??= { n: p.rn, p: 0, v: 0, m: 0 });
        r.p++;
        r.v += !!p.g;
        r.m += p.q === 'Nuit 1';
      }
      if (p.dead) D[p.dead] = (D[p.dead] || 0) + 1;
    });
  });
  const n = G.length,
    js = [...J.values()].sort((a, b) => b.p - a.p || b.v - a.v || a.n.localeCompare(b.n, 'fr')),
    rs = Object.values(Ro).sort((a, b) => b.p - a.p || a.n.localeCompare(b.n, 'fr')),
    pc = (a, b) => Math.round((a / b) * 100) + ' %',
    fois = x => x + ' fois';
  // le ou les premiers d'un classement ; au-delà de trois ex aequo, ça ne veut plus rien dire
  const tete = (l, f, ok = () => 1) => {
      const c = l.filter(ok),
        m = Math.max(...c.map(f));
      if (!c.length || m <= 0) return null;
      const x = c.filter(a => f(a) === m);
      return x.length > 3 ? null : x;
    },
    nom = x => x.map(a => `<b>${esc(a.n)}</b>`).join(', '),
    rg = rs.filter(r => !['Villageois', 'Loup-Garou'].includes(r.n) && r.p > 2);
  const F = [
    [tete(js, a => a.v), 'Le plus de victoires', a => a.v + ' sur ' + a.p],
    [
      tete(
        js,
        a => a.m,
        a => a.m > 1,
      ),
      'Mort le plus souvent la première nuit',
      a => fois(a.m),
    ],
    [
      tete(
        js,
        a => a.l,
        a => a.l > 1,
      ),
      'Le plus souvent loup',
      a => fois(a.l),
    ],
    [
      tete(
        js,
        a => a.s / a.p,
        a => a.p > 2,
      ),
      'Survit le mieux',
      a => pc(a.s, a.p) + ' des parties',
    ],
    [tete(rg, a => a.v / a.p), 'Le rôle porte-bonheur', a => pc(a.v, a.p) + ' de victoires'],
    [tete(rg, a => 1 - a.v / a.p), 'Le rôle qui porte malheur', a => pc(a.v, a.p) + ' de victoires'],
  ].filter(x => x[0]);
  const barres = o => {
      const l = Object.entries(o).sort((a, b) => b[1] - a[1]),
        m = Math.max(1, ...l.map(x => x[1]));
      return l
        .map(
          ([w, k]) =>
            `<div class="bar"><span>${esc(Maj(w))}</span><i style="width:${(k / m) * 100}%"></i><b>${k}</b></div>`,
        )
        .join('');
    },
    cv = {};
  G.forEach(g => (cv[g.win] = (cv[g.win] || 0) + 1));
  return `<p>${btn('hist', 'Retour à l’historique', '', 'ghost')}</p><h2>Statistiques</h2>${
    n
      ? `<p class="dim">${nb(n, 'partie')} terminée${n > 1 ? 's' : ''}${
          tn && duree({ t0: 1, f: 1 + t / tn }) ? ', ' + duree({ t0: 1, f: 1 + t / tn }) + ' en moyenne' : ''
        }, ${(nu / n).toFixed(1).replace('.0', '').replace('.', ',')} nuit${nu / n >= 2 ? 's' : ''} en moyenne.${
          n < 5 ? ' Encore peu de parties : les chiffres vont bouger.' : ''
        }</p>
  ${tout('sta')}<div data-z="sta">${
    F.length
      ? sec(
          's-b',
          'En bref',
          `<ul>${F.map(([x, a, f]) => `<li><span class="dim">${a}</span><br>${nom(x)}, ${f(x[0])}</li>`).join(
            '',
          )}</ul>`,
        )
      : ''
  }
  ${sec('s-v', 'Victoires par camp', barres(cv))}
  ${
    js.length
      ? sec(
          's-j',
          'Joueurs',
          `<ul>${js
            .map(
              j =>
                `<li><b style="font-size:19px">${esc(j.n)}</b><br>${nb(j.p, 'partie')}, ${
                  j.v ? nb(j.v, 'victoire') + ' (' + pc(j.v, j.p) + ')' : 'aucune victoire'
                }${(d => d && `<br><span class="dim">${Maj(d)}</span>`)(
                  [
                    j.l && 'loup ' + fois(j.l),
                    j.m && 'mort la première nuit ' + fois(j.m),
                    j.s && 'survivant ' + fois(j.s),
                  ]
                    .filter(Boolean)
                    .join(', '),
                )}</li>`,
            )
            .join('')}</ul>`,
          { n: js.length },
        )
      : ''
  }
  ${sec(
    's-r',
    'Rôles',
    `<ul>${rs
      .map(
        r =>
          `<li><b>${esc(r.n)}</b> : joué ${fois(r.p)}, ${
            r.v ? nb(r.v, 'victoire') + ' (' + pc(r.v, r.p) + ')' : 'aucune victoire'
          }</li>`,
      )
      .join('')}</ul>`,
    { def: false, n: rs.length },
  )}
  ${sec('s-m', 'Causes de mort', barres(D), { def: false })}</div>`
      : '<p class="dim">Elles apparaîtront dès ta première partie terminée.</p>'
  }`;
}

function historique() {
  if (typeof vue === 'number') {
    const g = hist.find(x => x.id === vue);
    if (g)
      return (
        `<p>${btn('hist', 'Retour à l’historique', '', 'ghost')}</p>` +
        recap(g, garderCompo(compoDe(g), g.id)) +
        `<p>${btn(
          'suppr',
          suppr ? 'Confirmer la suppression' : 'Supprimer cette partie',
          g.id,
          'ghost',
          'style="width:100%"',
        )}</p>`
      );
  }
  const f = hist.filter(g => g.win),
    c = {};
  f.forEach(g => (c[g.win] = (c[g.win] || 0) + 1));
  const mx = Math.max(1, ...Object.values(c));
  return `<p>${btn('menu', 'Retour au menu', '', 'ghost')}</p><h2>Historique</h2>${
    f.length ? `<p>${btn('stats', 'Statistiques', '', 'main', 'style="width:100%"')}</p>` : ''
  }${
    hist.length
      ? `${
          f.length
            ? sec(
                'h-v',
                'Victoires',
                `${Object.entries(c)
                  .sort((a, b) => b[1] - a[1])
                  .map(
                    ([w, n]) =>
                      `<div class="bar"><span>${esc(w)}</span><i style="width:${(n / mx) * 100}%"></i><b>${n}</b></div>`,
                  )
                  .join('')}`,
              )
            : ''
        }
  ${sec(
    'h-p',
    'Parties',
    `<ul>${hist
      .map(
        g =>
          `<li><button class="pl" data-a="fiche" data-v="${g.id}"><b>${g.win ? esc(g.win) : 'Non terminée'}</b><br>${esc(Maj(quand(g.f)))}<br><span class="dim">${infos(g)}</span></button></li>`,
      )
      .join('')}</ul>`,
    { n: hist.length },
  )}`
      : '<p class="dim">Tes parties terminées se rangeront ici toutes seules.</p>'
  }
  ${sec(
    'h-c',
    'Copier l’historique en texte',
    `<p class="dim">Pour passer l’historique d’une version à l’autre sans fichier. Pour tout garder, va dans « Sauvegarde et réglages ».</p><p>${btn(
      'exp',
      copie === 'exp' ? 'Historique copié' : 'Copier l’historique',
      '',
      '',
      (hist.length ? '' : 'disabled ') + 'style="width:100%"',
    )}</p><textarea id="imp" rows="3" placeholder="Coller un historique ici" aria-label="Historique à importer"></textarea><p>${btn(
      'imp',
      'Ajouter à cet historique',
      '',
      '',
      'style="width:100%"',
    )}</p><p id="impr" role="status"></p>`,
    { def: false },
  )}`;
}
