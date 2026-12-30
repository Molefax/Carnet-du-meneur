// Illustrations, décors et écrans montrés aux joueurs

const pic = r => art(r, rn(r));

// décor du rôle appelé, sinon le village
const urlI = k => `url("${new URL(image(k), document.baseURI).href}")`;

const decor = (k, w) => {
  const b = document.body.style,
    p = (v, x) => (x ? b.setProperty(v, x) : b.removeProperty(v)),
    l = IMAGES.has('t-' + k),
    g = GAGNE[w];
  p('--fh', l ? urlI('t-' + k) : g && urlI('v-' + g));
  p('--fc', l && urlI('c-' + k));
  p('--fp', !l && g && 'center 27%');
};

const plein = h => {
  $('dlg').className = 'plein';
  $('dlg').innerHTML = `<button data-a="close">${h}<span class="dim">Toucher pour fermer</span></button>`;
  if (!$('dlg').open) $('dlg').showModal();
};

const img = m =>
  `<span class="im ${m.g ? 'gris' : ''}">${m.b ? brise(m.r, rn(m.r)) : m.c ? art(m.r, m.t) : pic(m.r)}</span>`;

const visuel = (k, id) => {
  const m = MSG[k](P(id));
  plein(`${img(m)}<b>${esc(m.t)}</b><span class="ph">${esc(m.s)}</span>`);
};

const montrer = (k, id = 0, t = 'Montrer l’écran') => `<p>${btn('vis', t, k + '|' + id, '', 'style="width:100%"')}</p>`;

// bouton qui ouvre l'écran du joueur, proposé dès que le changement a lieu
const ecran = (k, id, qui) =>
  `<p class="ecran">${btn(
    'vis',
    `Montrer ${qui}<small>« ${esc(MSG[k](P(id)).t)} »</small>`,
    k + '|' + (id || 0),
    'main',
  )}</p>`;
