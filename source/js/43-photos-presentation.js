// Cartes en photo et présentation des rôles

// photos des cartes du meneur : prises par lui, gardées sur ce téléphone, utilisées seulement dans la présentation
const PH = KEY + '-ph-';

const photo = id => {
  try {
    return localStorage.getItem(PH + id);
  } catch {
    return null;
  }
};

const face = id => {
  const p = photo(id);
  return p ? `<img src="${esc(p)}" alt="Ta carte ${esc(rn(id))}">` : pic(id);
};

const present = () => {
  const l = roles().filter(r => S.comp[r.id]);
  return [...l.filter(r => !mechant(r)), ...l.filter(mechant)];
};

let dia = 0,
  pherr = '',
  attente = [],
  phDe = '',
  phDit = '';

// écran « mes cartes en photo » : on prend la photo, puis on touche le rôle qui va avec
function photosVue() {
  const l = [...roles()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')),
    fait = l.filter(x => photo(x.id)),
    al = pherr ? `<p role="alert" class="res al">${esc(pherr)}</p>` : '';
  pherr = '';
  if (attente.length)
    return `<h2>C’est quelle carte ?</h2>${al}<img class="grandph" src="${esc(attente[0])}" alt="Photo à associer">${
      attente.length > 1
        ? `<p class="dim">Encore ${attente.length - 1} photo${attente.length > 2 ? 's' : ''} après celle-ci.</p>`
        : ''
    }<div class="grid duo2">${l
      .map(x => btn('phok', esc(x.nom) + (photo(x.id) ? '<br><small>remplacer la photo</small>' : ''), x.id))
      .join('')}</div><p>${btn('phno', 'Jeter cette photo', '', 'ghost', 'style="width:100%"')}</p>`;
  return `<p>${btn(
    'phret',
    phDe === 'regl' ? 'Retour aux réglages' : 'Retour aux rôles',
    '',
    'ghost',
  )}</p><h2>Mes cartes en photo</h2><p class="dim">Elles s’affichent quand tu présentes les rôles. Elles restent sur ce téléphone.</p>${al}${
    phDit ? `<p class="res" role="status">${esc(phDit)}</p>` : ''
  }
  <label class="fbtn gros">Prendre une photo<input id="ph1" type="file" accept="image/*" capture="environment"></label><label class="fbtn">Choisir dans la galerie<input id="ph2" type="file" accept="image/*" multiple></label>
  ${sec(
    'pho',
    'Déjà en photo',
    fait.length
      ? `<div class="tui">${fait
          .map(x => `<button data-a="phvoir" data-v="${esc(x.id)}">${face(x.id)}<b>${esc(x.nom)}</b></button>`)
          .join('')}</div>`
      : '<p class="dim">Aucune pour l’instant.</p>',
    { n: nb(fait.length, 'carte') },
  )}
  ${
    S.comp && cards()
      ? (m =>
          m.length
            ? `<p class="dim" style="margin-top:18px">Sans photo dans ta compo : ${m.map(x => esc(x.nom)).join(', ')}.</p>`
            : '')(l.filter(x => S.comp[x.id] && !photo(x.id)))
      : ''
  }`;
}

const tousR = () => Object.keys(CAMP).flatMap(c => roles().filter(r => r.camp === c));

let diaT = false;

// avant la partie, la variante passe en premier, puis les rôles
const planches = () => [vaPub(), ...present()].filter(Boolean);

const diapo = (i, t = false) => {
  diaT = t;
  const l = t ? tousR() : planches();
  dia = (i + l.length) % l.length;
  const x = l[dia],
    n = t ? 1 : S.comp[x.id],
    a = t ? 'diat' : 'dia';
  $('dlg').className = 'dia' + (!t && !x.v && photo(x.id) ? ' avecph' : '');
  $('dlg').innerHTML =
    (x.v
      ? `<div class="vaim" style="background-image:${urlI('t-' + x.im).replaceAll('"', "'")}"></div><p class="dim" style="margin:0">Variante de cette partie</p><h2>${esc(x.v.nom)}</h2><ul class="val">${x.l.map(y => `<li>${esc(y)}</li>`).join('')}</ul>`
      : `<div class="im">${t ? pic(x.id) : face(x.id)}</div><h2>${esc(x.nom)}${
          n > 1 && x.k < 2 ? ` <span class="dim">x${n}</span>` : ''
        }</h2><p class="${mechant(x) ? 'me' : 'ge'}">${cote(x)}</p><p class="ph">${esc(x.d)}</p>${
          t && x.k > 1 ? `<p class="dim">${x.k} cartes, à mettre ensemble dans la compo.</p>` : ''
        }${t ? `<p>${btn('regle', 'Règles', x.id + '|' + dia, '', 'style="min-width:180px"')}</p>` : ''}`) +
    `
<div class="row">${btn(a, 'Précédent', dia - 1, 'g')}<span class="dim">${dia + 1}/${l.length}</span>${btn(a, 'Suivant', dia + 1, 'g')}</div>
<p>${btn('close', 'Fermer', '', 'ghost')}</p>`;
  pherr = '';
  if (!$('dlg').open) $('dlg').showModal();
  $('dlg').scrollTop = 0;
};

const tuiles = l =>
  `<div class="tui">${l
    .map(
      x =>
        `<button data-a="dia" data-v="${planches().findIndex(y => y.id === x.id)}">${face(x.id)}<b>${esc(x.nom)}</b>${
          S.comp[x.id] > 1 && x.k < 2 ? `<small>x${S.comp[x.id]}</small>` : ''
        }</button>`,
    )
    .join('')}</div>`;
