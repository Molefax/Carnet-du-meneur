// Les images : cartes des rôles, décors, victoires. Leur liste vient du dossier img/ au moment de la construction.
//   <rôle>.webp   carte, 800 x 960          t-<lieu>.webp  bandeau, 1000 x 460     c-<lieu>.webp  fond de page, 720 x 1548
//   v-<camp>.webp victoire fixe, 800 x 1720  x?_<camp>.webp morceaux des victoires animées

const IMAGES = new Set(LISTE_IMAGES);
const image = nom => `img/${nom}.webp`;

// victoire affichée -> nom de ses images
const GAGNE = {
  'Le village': 'village',
  'Les loups-garous': 'loups',
  'Les amoureux': 'amoureux',
  'Le Loup-Garou Blanc': 'lgb',
  'Le Joueur de Flûte': 'flute',
  'L’Abominable Sectaire': 'sectaire',
  'L’Ange': 'ange',
};

// carte d'un rôle ; un rôle maison n'a pas d'image à lui et prend « autre »
const art = (id, nom = '') =>
  `<svg viewBox="0 0 200 240" role="img" aria-label="${String(nom).replace(/[&<>"]/g, '')}"><rect width="200" height="240" fill="#07090b"/><image href="${image(IMAGES.has(id) ? id : 'autre')}" width="200" height="240"/></svg>`;

// chargées à l'avance, pour s'afficher aussitôt quand le meneur montre son écran. Sur GitHub, on attend que sw.js les ait
// rangées dans le téléphone, pour ne pas les télécharger deux fois.
addEventListener('load', () =>
  setTimeout(async () => {
    const sw = document.querySelector('link[rel=manifest]') && navigator.serviceWorker;
    if (sw && !sw.controller) await new Promise(ok => sw.addEventListener('controllerchange', ok, { once: true }));
    window.__pre = [...IMAGES].map(nom => Object.assign(new Image(), { src: image(nom) }));
  }, 600),
);

// carte cassée en deux, en gris : chaque moitié suit la même cassure, puis s'écarte
const brise = (() => {
  let n = 0;
  const L = '104,0 88,34 112,66 84,104 116,140 90,178 110,210 98,240';
  return (id, nom = '') => {
    const s = art(id, nom).replace(/^<svg[^>]*>|<\/svg>$/g, ''),
      u = ++n,
      m = (k, x, t, l) =>
        `<clipPath id="b${k}${u}"><polygon points="${x},0 ${L} ${x},240"/></clipPath><g transform="${t}"><g clip-path="url(#b${k}${u})"><g style="filter:grayscale(1) brightness(${l}) contrast(1.1)">${s}</g></g><polyline points="${L}" fill="none" stroke="#f3ead8" stroke-width="3"/></g>`;
    return `<svg viewBox="-38 -20 276 292" role="img" aria-label="Carte brisée">${m(
      'g',
      0,
      'rotate(-6 60 240) translate(-7 4)',
      1.75,
    )}${m(
      'd',
      200,
      'rotate(7 140 240) translate(9 10)',
      1.3,
    )}<g fill="#8d8d8d"><path d="M100 252l9-7 4 9zM86 246l5-6 5 7zM118 247l7-3 1 8z"/></g></svg>`;
  };
})();
