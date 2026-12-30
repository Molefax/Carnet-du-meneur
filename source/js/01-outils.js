// Petits outils : accès à la page, texte, listes

const $ = i => document.getElementById(i);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

const nb = (n, t, z = 's') => n + ' ' + t + (n > 1 ? z : '');

// recherche sans accents ni apostrophes : d'abord dans le nom, puis dans l'effet
const plat = t =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const Maj = t => (t ? t[0].toUpperCase() + t.slice(1) : '');

const tog = (o, k, v) => {
  o[k] = o[k] === v ? null : v;
};

const togL = (l, v, max) => {
  l = l || [];
  return l.includes(v) ? l.filter(x => x !== v) : [...l, v].slice(-max);
};

const id2 = v => +v.split('|')[1];

const KEY = 'carnet-meneur-1';
