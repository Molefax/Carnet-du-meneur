// Compos gardées, avec mémo, et fiche pour les modifier

const nbCompo = c => Object.values(c).reduce((a, b) => a + b, 0) - (c.voleur ? 2 : 0);

const memeCompo = (a, b) => {
  const k = o =>
    Object.keys(o)
      .filter(x => o[x])
      .sort()
      .map(x => x + o[x])
      .join();
  return k(a) === k(b);
};

const nomR = (k, m) => role(k)?.nom || m?.find(x => x.id === k)?.nom || k;

const listeC = c =>
  Object.keys(c.c)
    .map(k => (c.c[k] > 1 && (role(k)?.k || 1) < 2 ? c.c[k] + ' ' : '') + nomR(k, c.m))
    .map(esc)
    .join(', ');

const laCompo = () => ({ c: S.comp, m: S.custom.filter(x => S.comp[x.id]), v: S.va });

// compo de départ d'une partie de l'historique ; pour les anciennes, retrouvée d'après les cartes et le journal
const compoDe = g => {
  const c = {},
    m = [...(g.cm || [])],
    ok = k => role(k) || m.some(x => x.id === k);
  if (g.cp && typeof g.cp === 'object') {
    Object.entries(g.cp).forEach(([k, v]) => {
      if (ok(k) && v > 0 && v < 100) c[k] = v;
    });
    return { c, m, v: g.va, sur: 1 };
  }
  const id = n => roles().find(r => r.nom === n)?.id || g.ps.find(p => p.rn === n)?.r,
    t = g.log.map(l => String(l.t)),
    mid = t.map(x => x.match(/^Au centre : (.+) et (.+)\.$/)).find(Boolean);
  g.ps.forEach(p => {
    let k = p.r;
    if (t.some(x => x.startsWith(p.n + ' (Servante) récupère la carte'))) k = 'servante';
    else if (t.some(x => x.startsWith(p.n + ' (Voleur) prend '))) k = 'voleur';
    else if (t.some(x => x.startsWith(p.n + ' revient en vie, simple Villageois')))
      k = id(t.map(x => x.startsWith(p.n + ' (') && x.match(/\((.+?)\) est éliminé/)?.[1]).find(Boolean)) || k;
    if (!k) return;
    if (!ok(k)) m.push({ id: k, nom: p.rn, camp: CAMP[p.c] ? p.c : 'v', d: '', when: 'jamais' });
    c[k] = (c[k] || 0) + 1;
  });
  if (mid)
    [mid[1], mid[2]]
      .map(id)
      .filter(Boolean)
      .forEach(k => (c[k] = (c[k] || 0) + 1));
  return { c, m, v: g.va };
};

const jumelle = o => perso.compos.find(c => memeCompo(c.c, o.c) && (c.v || '') === (o.v || ''));

const memo = t => (t ? `<small class="memo"><b>Mémo</b> : ${esc(t)}</small>` : '');

const garderCompo = (o = laCompo(), g = '') => {
  if (!Object.keys(o.c).length) return '';
  const x = jumelle(o),
    y = !g && S.phase === 'cartes' && perso.compos.find(c => c.id === S.cpi),
    w = 'style="width:100%"';
  if (x && !g && S.phase === 'cartes') return '';
  return x
    ? `<p>${btn(
        'cpe',
        (x.t ? 'Modifier' : 'Écrire un mémo pour') + ` « ${esc(x.n)} »` + memo(x.t),
        x.id,
        'ghost cpo',
        w,
      )}</p>`
    : `${y ? `<p>${btn('cpu', `Mettre à jour « ${esc(y.n)} »`, y.id, '', w)}</p>` : ''}<p>${btn(
        'cpn',
        y ? 'Garder comme nouvelle compo' : 'Garder cette compo',
        g,
        'ghost',
        w,
      )}</p>`;
};

const mesCompos = seul =>
  perso.compos.length
    ? seul
      ? listeCompos(1)
      : sec('cps', 'Tes compos', listeCompos(), {
          n: perso.compos.length,
          res: (x => (x && cards() ? esc(x.n) : ''))(jumelle(laCompo())),
        })
    : '';

const listeCompos = seul =>
  `<ul>${perso.compos
    .map(
      c =>
        `<li class="row">${btn(
          seul ? 'cpe' : 'cpo',
          `<b>${esc(c.n)}</b><small>${nb(nbCompo(c.c), 'joueur')}${va(c.v) ? ', ' + esc(va(c.v).nom) : ''} : ${listeC(c)}</small>${memo(c.t)}`,
          c.id,
          'g cpo',
          seul ? '' : `aria-pressed="${memeCompo(c.c, S.comp)}"`,
        )}${
          seul ? '' : btn('cpe', 'Modifier', c.id, 'ghost', `aria-label="Modifier la compo ${esc(c.n)} ou son mémo"`)
        }</li>`,
    )
    .join('')}</ul>`;

const composVue = () =>
  `<p>${btn('menu', 'Retour au menu', '', 'ghost')}</p><h2>Tes compos</h2>${
    perso.compos.length
      ? `<p class="dim">Touche une compo pour changer son nom, ses cartes ou son mémo.</p>${mesCompos(1)}`
      : '<p class="dim">Aucune compo gardée. Tu peux en garder une depuis une nouvelle partie ou depuis l’historique.</p>'
  }`;

// fiche d'une compo : nom, mémo et cartes, sans toucher à la partie en cours
let ed = null;

const edLu = () => {
  if (!$('cpnom')) return;
  ed.n = $('cpnom').value;
  ed.t = $('cpmemo').value;
  ed.o = $('cpd').open;
};

const edVue = () => {
  const l = Object.keys(ed.c),
    R = k => role(k) || ed.m.find(x => x.id === k),
    n = l.length ? nbCompo(ed.c) : 0,
    y = $('dlg').open ? $('dlg').scrollTop : 0,
    mc =
      mechants(ed.c) +
      ed.m.filter(x => !role(x.id) && ['l', 's'].includes(x.camp)).reduce((a, x) => a + (ed.c[x.id] || 0), 0);
  $('dlg').className = '';
  $('dlg').innerHTML = `<form id="fcp"><h2>${ed.id ? 'Modifier la compo' : 'Garder cette compo'}</h2>${
    ed.vieille
      ? '<p class="dim">Partie plus ancienne : compo retrouvée d’après les cartes notées. Vérifie-la avant de l’enregistrer.</p>'
      : ''
  }
<label>Son nom<input id="cpnom" maxlength="40" autocomplete="off" value="${esc(ed.n)}"></label><label>Ton mémo<textarea id="cpmemo" rows="4" maxlength="1000" placeholder="Ce que tu changerais la prochaine fois">${esc(ed.t || '')}</textarea></label>
${
  va(ed.v) ? `<p class="dim">Variante : ${esc(va(ed.v).nom)}</p>` : ''
}<details class="jr" id="cpd" ${ed.o ? 'open' : ''}><summary>Les cartes : ${nb(n, 'joueur')}, ${nb(mc, 'méchant')}</summary><ul>${roles()
    .concat(ed.m.filter(x => !role(x.id)))
    .filter(r => ed.c[r.id])
    .map(
      r =>
        `<li class="row"><span class="g">${esc(r.nom)}</span>${btn(
          'cpm',
          '−',
          r.id,
          'ic',
          `type="button" aria-label="Moins ${esc(r.nom)}"`,
        )}<span class="n">${ed.c[r.id]}</span>${btn(
          'cpp',
          '+',
          r.id,
          'ic',
          `type="button" aria-label="Plus ${esc(r.nom)}" ${(R(r.id).k || 1) > 1 ? 'disabled' : ''}`,
        )}</li>`,
    )
    .join(
      '',
    )}</ul><select data-c="cpa" aria-label="Ajouter une carte"><option value="">Ajouter une carte</option>${Object.entries(
    CAMP,
  )
    .map(
      ([c, t]) =>
        `<optgroup label="${t}">${roles()
          .filter(r => r.camp === c && !ed.c[r.id])
          .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
          .map(r => `<option value="${r.id}">${esc(r.nom)}</option>`)
          .join('')}</optgroup>`,
    )
    .join('')}</select></details>
<div class="row" style="margin-top:14px"><button class="main g" ${l.length ? '' : 'disabled'}>Enregistrer</button>${btn(
    'close',
    'Fermer',
    '',
    'ghost',
    'type="button"',
  )}</div>${
    ed.id
      ? `<p>${btn(
          'cpx',
          sur === ed.id ? 'Confirmer : effacer cette compo' : 'Effacer cette compo',
          ed.id,
          sur === ed.id ? 'al' : 'ghost',
          'type="button" style="width:100%"',
        )}</p>`
      : ''
  }</form>`;
  if (!$('dlg').open) $('dlg').showModal();
  $('dlg').scrollTop = y;
};

const edOuvre = o => {
  sur = null;
  ed = { ...o, c: Object.fromEntries(Object.entries(o.c).filter(x => x[1] > 0)), m: [...(o.m || [])] };
  edVue();
};
