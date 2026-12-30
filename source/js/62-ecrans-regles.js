// Écran Règles et fiches

// tous les rôles, sans passer par la compo : description courte et bouton des règles
const rgTxt = id => {
  const x = RG[id];
  return x
    ? [...x.r, ...(x.a || []), ...[...(x.d || []), ...(x.f || [])].flatMap(([q, v]) => [q, ...v.map(y => y[1])])].join(
        ' ',
      )
    : '';
};

const ordreT = () =>
  Maj(
    ORDER.filter(k => k[0] !== '@' && k !== 'boulanger')
      .map(k => (k === 'loups' ? 'loups' : rn(k)))
      .join(', '),
  ) + '.';

const rgLi = (x, i) =>
  `<li class="rl"><button class="rv" data-a="diat" data-v="${i}" aria-label="Voir la carte ${esc(x.nom)}">${pic(x.id)}</button><button class="rt" data-a="diat" data-v="${i}"><b>${esc(x.nom)}</b><span>${esc(x.d || 'Aucune description.')}</span></button>${btn(
    'regle',
    'Règles',
    x.id,
    '',
    `aria-label="Règles : ${esc(x.nom)}"`,
  )}</li>`;

const GEN = 'Vote, égalité, Capitaine, victoire, ordre d’appel.';

const tousRes = q => {
  const m = plat(q).split(' ').filter(Boolean),
    ok = t => m.every(w => plat(t).includes(w)),
    l = tousR().map((x, i) => [x, i]),
    a = l.filter(([x]) => ok(x.nom + ' ' + x.d)),
    b = m.length ? l.filter(y => !a.includes(y) && ok(rgTxt(y[0].id))) : [],
    g = !m.length || ok('Règles générales ' + GEN),
    gt = !g && ok(rgTxt('gen')),
    L = x => `<ul>${x.map(y => rgLi(...y)).join('')}</ul>`;
  const G = `<li class="rl gen"><button class="rt" data-a="regle" data-v="gen"><b>Règles générales</b><span>${GEN}</span></button>${btn(
    'regle',
    'Règles',
    'gen',
    '',
    'aria-label="Règles générales"',
  )}</li>`;
  return (
    (g ? `<ul>${G}</ul>` : '') +
      Object.entries(CAMP)
        .map(([c, t]) => [t, a.filter(([x]) => x.camp === c)])
        .filter(x => x[1].length)
        .map(([t, x]) => sec('g-' + t, t, L(x), { n: x.length, force: m.length > 0 }))
        .join('') +
      (b.length || gt
        ? `<h3>Trouvé dans les règles <span class="dim">${b.length + gt}</span></h3>${gt ? `<ul>${G}</ul>` : ''}${L(b)}`
        : '') || '<p>Aucun rôle trouvé.</p>'
  );
};

let ong = 'r';

const varRes = q => {
  const m = plat(q).split(' ').filter(Boolean),
    t = v =>
      [
        v.nom,
        v.d,
        ...v.r,
        ...(v.a || []),
        ...[...(v.dv || []), ...(v.f || [])].flatMap(([a, l]) => [a, ...l.map(y => y[1])]),
        ...(v.q || []).map(rn),
      ].join(' '),
    l = VAR.filter(v => m.every(w => plat(t(v)).includes(w)));
  return (
    [
      ['p', 'Livret Le Pacte'],
      ['a', 'Scénarios des 25 ans'],
    ]
      .map(([g, n]) => [n, l.filter(v => v.g === g)])
      .filter(x => x[1].length)
      .map(([n, x]) =>
        sec(
          'g-' + n,
          n,
          `<ul>${x
            .map(
              v =>
                `<li class="rl gen"><button class="rt" data-a="regle" data-v="va-${v.id}"><b>${esc(v.nom)}</b><span>${esc(v.d)}</span></button>${btn(
                  'regle',
                  'Règles',
                  'va-' + v.id,
                  '',
                  `aria-label="Règles : ${esc(v.nom)}"`,
                )}</li>`,
            )
            .join('')}</ul>`,
          { n: x.length, force: m.length > 0 },
        ),
      )
      .join('') || '<p>Aucune variante trouvée.</p>'
  );
};

const ongRes = q => (ong === 'v' ? varRes(q) : tousRes(q));

const tousVue = () =>
  `<p>${btn('menu', 'Retour au menu', '', 'ghost')}</p><h2>Règles</h2><div class="bas" style="position:static;margin:14px 0 6px" role="group" aria-label="Rôles ou variantes">${[
    ['r', 'Rôles', roles().length],
    ['v', 'Variantes', VAR.length],
  ]
    .map(([k, t, n]) => btn('ong', `${t} <small>${n}</small>`, k, '', `aria-pressed="${ong === k}"`))
    .join('')}</div><p class="dim">${
    ong === 'r'
      ? 'Touche une carte pour la voir en grand, ou « Règles » pour vérifier un point.'
      : 'Pour en jouer une, choisis-la dans le menu « Variante » de la compo.'
  }</p><form id="tof" class="chq"><input id="toq" type="search" placeholder="${
    ong === 'r' ? 'Chercher un rôle ou une règle' : 'Chercher une variante'
  }" aria-label="${
    ong === 'r' ? 'Chercher un rôle ou une règle' : 'Chercher une variante'
  }" autocomplete="off" enterkeyhint="search"></form>${tout('reg')}<div id="tor" data-z="reg" aria-live="polite">${ongRes('')}</div>`;

// fiche de règles : la règle, les versions qui se contredisent, les points non précisés, et ce que fait l'appli
const versions = l =>
  l
    .map(
      ([q, v]) =>
        `<section class="vs"><h4>${esc(q)}</h4>${v
          .map(
            ([s, t, u]) =>
              `<div class="${u ? 'ut' : ''}"><b>${esc(s)}</b>${u ? '<i>Utilisée dans l’appli</i>' : ''}<p>${esc(t === '@ORDRE' ? ordreT() : t)}</p></div>`,
          )
          .join('')}</section>`,
    )
    .join('');

const regle = v => {
  const [id, i] = v.split('|'),
    w = id.startsWith('va-') && va(id.slice(3)),
    x = w ? { ...w, d: w.dv } : RG[id],
    r = w || role(id),
    vingt = x && x.s === AS,
    off = x && id !== 'artificier',
    ul = l => `<ul>${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  $('dlg').className = 'regle';
  $('dlg').innerHTML =
    `<div class="rh"><h2>${id === 'gen' ? 'Règles générales' : esc(r.nom)}</h2>${
      i ? btn('diat', 'Retour', i, 'ghost') : btn('close', 'Fermer', '', 'ghost')
    }</div>` +
    (x
      ? `<p class="dim">${off ? 'Source : ' : ''}${esc(x.s)}</p>${
          w
            ? `<p style="font-size:18px">${esc(w.d)}</p>${
                w.q && !w.seul
                  ? `<p><b>Rôle${w.q.length > 1 ? 's' : ''} obligatoire${w.q.length > 1 ? 's' : ''} :</b> ${w.q.map(rn).map(esc).join(', ')}</p>`
                  : ''
              }${w.x ? `<p><b>Rôles retirés par l’appli :</b> ${w.x.map(rn).map(esc).join(', ')}</p>` : ''}`
            : ''
        }${ul(x.r)}${x.d ? sec('v-d', 'Versions différentes', versions(x.d), { n: x.d.length }) : ''}${
          x.f ? sec('v-f', 'Pas précisé par les règles', versions(x.f), { n: x.f.length }) : ''
        }${x.a ? sec('v-a', 'Dans l’appli', ul(x.a)) : ''}${
          off
            ? `<p class="dim">C’est un résumé, pas le texte exact. En cas de doute, le livret fait foi.</p><p><a class="lien" href="${vingt ? ART25 : LIVRET}" target="_blank" rel="noopener">${
                vingt ? 'Ouvrir l’article d’Asmodee' : 'Ouvrir le livret Le Pacte'
              }<small>Demande Internet</small></a></p>`
            : ''
        }`
      : `<p>${esc(r.d || 'Aucune description.')}</p><p class="dim">Rôle maison : aucun livret n’en parle.</p>`);
  if (!$('dlg').open) $('dlg').showModal();
  $('dlg').scrollTop = 0;
};
