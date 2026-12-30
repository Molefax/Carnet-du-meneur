// Boutons, table en cercle, grilles, sections repliables, notes

// ---------- vues
const btn = (a, t, v = '', c = '', x = '') =>
  `<button data-a="${a}" data-v="${esc(v)}" class="${c}" ${x}>${t}</button>`;

// la table vue de dessus : chacun garde sa place toute la partie, dans le sens des aiguilles d'une montre (vers la gauche des joueurs)
const LW = 27;

const places = {};

function places0(n) {
  if (places[n]) return places[n];
  const w = LW * 3.48 + 5,
    h = n > 16 ? 45 : 54,
    rx = (100 - LW) * 1.74;
  for (let H = 250; ; H += 6) {
    const ry = (H - 48) / 2,
      q = [[0, -ry, 0]];
    for (let i = 1; i <= 1440; i++) {
      const t = (i / 1440) * 2 * Math.PI,
        x = rx * Math.sin(t),
        y = -ry * Math.cos(t),
        b = q[i - 1];
      q.push([x, y, b[2] + Math.max(Math.abs(x - b[0]) / w, Math.abs(y - b[1]) / h)]);
    }
    const T = q[1440][2],
      p = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      while (q[j][2] < (T * i) / n) j++;
      p.push(q[j]);
    }
    if (
      H > 900 ||
      p.every((a, i) => p.every((b, k) => k <= i || Math.abs(a[0] - b[0]) >= w - 4 || Math.abs(a[1] - b[1]) >= h - 4))
    )
      return (places[n] = { H, p: p.map(a => [50 + a[0] / 3.48, H / 2 + a[1]]) });
  }
}

const cercle = (f, mid = '') => {
  const n = S.players.length,
    { H, p } = places0(n),
    o = S.rot || 0;
  return `<div class="cercle${n > 16 ? ' serre' : ''}" style="height:${Math.round(H)}px">${
    mid ? `<div class="mil">${mid}</div>` : ''
  }${S.players
    .map((x, i) => {
      const [X, Y] = p[(i + o) % n],
        b = f(x, i),
        L = x.name.length;
      return `<button data-a="${b.a}" data-v="${esc(b.v)}" class="${x.dead ? 'mt' : ''}" style="left:${X.toFixed(1)}%;top:${Math.round(Y)}px${
        L > 8 ? `;font-size:${L > 12 ? 12 : 14}px` : ''
      }" ${
        b.on === undefined ? '' : `aria-pressed="${!!b.on}"`
      } ${b.off ? 'disabled' : ''}>${esc(x.name)}${b.s ? `<small>${esc(b.s)}</small>` : ''}</button>`;
    })
    .join('')}</div>`;
};

const grid = (a, l, on, key = '') =>
  l.length > 2
    ? cercle(
        p => {
          const k = l.includes(p);
          return { a, v: key + '|' + p.id, on: k && on(p), off: !k };
        },
        (c =>
          c.length && c.length < 4 ? c.map(p => esc(p.name)).join('<br>') : c.length ? c.length + ' choisis' : '')(
          l.filter(on),
        ),
      )
    : `<div class="grid">${l
        .map(p => btn(a, esc(p.name), key + '|' + p.id, '', `aria-pressed="${!!on(p)}"`))
        .join('')}</div>`;

const pick = (k, l = live()) => grid('pick', l, p => S.a[k] === p.id, k);

const opts = (l, v, e) =>
  `<option value="">${e}</option>` +
  l.map(r => `<option value="${esc(r.id)}" ${r.id === v ? 'selected' : ''}>${esc(r.nom)}</option>`).join('');

const inGame = () => roles().filter(r => S.comp[r.id]);

const list = l => l.map(p => esc(p.name)).join(', ');

const cache = p =>
  p.dead === 'loups' && aCarte('ensev', evAt(S.n - 1))
    ? ' <span class="tag2" style="color:var(--ink)">ne pas révéler</span>'
    : '';

const morts = () => S.players.filter(p => p.dead && p.nuit === S.n);

const note = (k, l) =>
  l.length
    ? `<section class="note n-${k}"><h3>${NT[k]}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></section>`
    : '';

// un bloc d'infos : s secret, a à annoncer, f à faire
const NT = {
  s: 'Secret, pour toi',
  a: 'À annoncer au village',
  f: 'À faire maintenant',
  r: 'Récap du matin',
  e: 'Juste après l’annonce',
  c: 'Conseil',
  m: 'À ne pas oublier, carte du Tambour',
};

// sections qu'on réduit d'un appui : le choix est retenu sur ce téléphone, sauf pour les nuits et les jours d'une partie (clé « ch: »)
let plie = {};

const plieV = {};

try {
  plie = JSON.parse(localStorage.getItem(KEY + '-plis')) || {};
} catch {}

const estOuv = (k, def) => !!((k.startsWith('ch:') ? plieV : plie)[k] ?? def);

const sec = (k, t, h, { res = '', def = true, c = '', force = false, n = '' } = {}) =>
  `<details class="sec ${c}" ${
    force ? 'open' : `data-p="${esc(k)}" data-d="${+!!def}" ${estOuv(k, def) ? 'open' : ''}`
  }><summary><h3>${t}</h3>${n !== '' ? `<small>${n}</small>` : ''}${
    res ? `<small class="rs">${res}</small>` : ''
  }</summary><div class="sc">${h}</div></details>`;

document.addEventListener(
  'toggle',
  e => {
    const d = e.target,
      k = d.dataset?.p;
    if (!k) return;
    const def = !!+d.dataset.d;
    if (d.open !== estOuv(k, def)) {
      if (k.startsWith('ch:')) plieV[k] = d.open;
      else {
        if (d.open === def) delete plie[k];
        else plie[k] = +d.open;
        try {
          localStorage.setItem(KEY + '-plis', JSON.stringify(plie));
        } catch {}
      }
    }
    majTout();
  },
  true,
);

// tout réduire ou tout ouvrir, dans la zone qui suit le bouton
const zone = v => [...document.querySelectorAll(`[data-z="${v}"]>details[data-p]`)];

const tout = v => `<p class="tt">${btn('tout', 'Tout réduire', v, 'ghost')}</p>`;

const majTout = () =>
  document.querySelectorAll('[data-a=tout]').forEach(b => {
    const l = zone(b.dataset.v),
      t = l.some(d => d.open) ? 'Tout réduire' : 'Tout ouvrir';
    b.parentElement.hidden = l.length < 2;
    if (b.textContent !== t) b.textContent = t;
  });

const fen = (k, t, res, h, def = true, c = '') => {
  const o = plis[k] ?? def;
  return `<section class="fen ${c}" id="f-${k}"><button class="pli" data-a="pli" data-v="${k}" aria-expanded="${o}"><span>${t}</span>${!o && res ? `<b>${res}</b>` : ''}<i aria-hidden="true">${o ? '−' : '+'}</i></button>${o ? `<div class="fc">${h}</div>` : ''}</section>`;
};
