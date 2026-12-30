// Joueurs habitués

// ---------- joueurs habitués et compos gardées
const PERSO = KEY + '-perso';

let perso = { plus: [], moins: [], compos: [] },
  gerer = false,
  sur = null;

try {
  perso = { ...perso, ...JSON.parse(localStorage.getItem(PERSO)) };
} catch {}

const savePerso = () => {
  try {
    localStorage.setItem(PERSO, JSON.stringify(perso));
  } catch {
    stock = false;
  }
};

const FICTIFS =
  'Inès,Hugo,Salomé,Karim,Jeanne,Théo,Lina,Paul,Maëlle,Oscar,Nora,Malo,Alice,Yanis,Zoé,Adam,Rose,Léo'.split(',');

// les vrais joueurs d'une partie : une table complétée avec des prénoms fictifs ne compte pas pour eux
const vrais = g => {
  const f = g.ps.filter(p => p.f || FICTIFS.includes(p.n) || /^Joueur \d+$/.test(p.n));
  return g.ps.filter(p => !(f.length > 2 ? f.includes(p) : p.f));
};

// du plus fidèle au moins fidèle, avec la dernière façon d'écrire le prénom
const amis = () => {
  const m = new Map(),
    add = (n, w) => {
      const k = plat(n);
      if (!k) return;
      m.has(k) || m.set(k, { k, n, c: 0 });
      m.get(k).c += w;
    };
  hist.forEach(g => vrais(g).forEach(p => add(p.n, 1)));
  perso.plus.forEach(n => add(n, 0));
  return [...m.values()].sort((a, b) => b.c - a.c || a.n.localeCompare(b.n, 'fr'));
};

const connus = () => amis().filter(a => !perso.moins.includes(a.k));

const retient = () => {
  S.players
    .filter(p => !p.f)
    .forEach(p => {
      const k = plat(p.name);
      if (!k) return;
      perso.moins = perso.moins.filter(x => x !== k);
      if (!perso.plus.some(n => plat(n) === k)) perso.plus.push(p.name);
    });
  savePerso();
};

const habitues = () => {
  const l = connus(),
    ici = S.players.map(p => plat(p.name));
  if (!l.length) return '';
  return sec(
    'hab',
    'Tes habitués',
    `<p class="dim">${
      gerer
        ? 'Touche un prénom pour l’enlever de cette liste.'
        : 'Touche-les dans l’ordre des places autour de la table.'
    }</p><div class="hab">${(gerer ? l : l.slice(0, 40))
      .map(a =>
        gerer
          ? btn('amix', esc(a.n) + ' ×', a.k, 'ghost')
          : btn('ami', esc(a.n), a.k, '', `aria-pressed="${ici.includes(a.k)}"`),
      )
      .join('')}</div><p>${btn('gerer', gerer ? 'Terminé' : 'Gérer la liste', '', 'ghost')}</p>`,
    { n: l.length },
  );
};
