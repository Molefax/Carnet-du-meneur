// Ce que les variantes changent pendant la partie

const va = (id = S.va) => VAR.find(v => v.id === id);

const estVa = id => S.va === id;

// met une compo aux règles de la variante sans changer le nombre de joueurs, quand c'est possible
function adapte(c0, v) {
  const c = { ...c0 };
  if (!v) return c;
  const loup = k => role(k)?.camp === 'l',
    nl = () =>
      Object.keys(c)
        .filter(loup)
        .reduce((a, k) => a + c[k], 0),
    ote = k => {
      c[k]--;
      if (!c[k]) delete c[k];
    },
    vil = n => (c.villageois = (c.villageois || 0) + n);
  if (v.seul) {
    const n = Math.min(v.M, Math.max(v.m, nbCompo(c) || nbj())),
      o = Object.fromEntries(v.q.map(k => [k, 1]));
    if (n > v.q.length) o.villageois = n - v.q.length;
    return o;
  }
  if (v.id === 'peste')
    Object.keys(c)
      .filter(k => loup(k) && k !== 'loup')
      .forEach(k => {
        c.loup = (c.loup || 0) + c[k];
        delete c[k];
      });
  (v.x || [])
    .filter(k => c[k])
    .forEach(k => {
      vil(c[k]);
      delete c[k];
    });
  (v.q || [])
    .filter(k => !c[k])
    .forEach(k => {
      if (loup(k) && c.loup && nl() > 1) ote('loup');
      else if ((c.villageois || 0) > (c.voleur ? 2 : 0)) ote('villageois');
      else if (!loup(k) && nbCompo(c) >= 8) {
        const r = Object.keys(c)
          .filter(
            x =>
              !v.q.includes(x) &&
              role(x)?.camp === 'v' &&
              role(x).k < 2 &&
              !['voyante', 'sorciere', 'villageois'].includes(x),
          )
          .sort((a, b) => (COURANTS[a] || 0) - (COURANTS[b] || 0))[0];
        if (r) ote(r);
      }
      c[k] = 1;
    });
  return c;
}

const plusLoups = (c, v) => {
  for (let i = v?.l || 0; i > 0; i--) {
    const k = ['villageois', ...Object.keys(COURANTS)].find(x => c[x] > (x === 'villageois' && c.voleur ? 2 : 0));
    if (!k) break;
    c[k]--;
    if (!c[k]) delete c[k];
    c.loup = (c.loup || 0) + 1;
  }
  return c;
};

const ecart = (a, b) =>
  Object.keys(b)
    .filter(k => (b[k] || 0) > (a[k] || 0))
    .map(k => (b[k] - (a[k] || 0) > 1 ? b[k] - (a[k] || 0) + ' ' : '') + rn(k))
    .join(', ');

// changer de variante : on repart de la compo d'avant si elle n'a pas été retouchée
function poseVar(id) {
  const o = JSON.stringify,
    x = S.vaC;
  if (x && o(S.comp) === x.ap) S.comp = JSON.parse(x.av);
  const v = va(id),
    av = { ...S.comp };
  S.va = v ? v.id : null;
  S.vaC = null;
  S.vaT = '';
  if (!v) return;
  const vide = !cards();
  if (v.seul || !vide || v.q) S.comp = adapte(S.comp, v);
  if (!vide) plusLoups(S.comp, v);
  const p = ecart(av, S.comp),
    m = ecart(S.comp, av);
  S.vaT = [p && 'Ajouté : ' + p + '.', m && 'Retiré : ' + m + '.'].filter(Boolean).join(' ');
  S.vaC = { av: o(av), ap: o(S.comp) };
  if (v.seul) S.nb = nbCompo(S.comp);
  else if (v.m) S.nb = Math.min(v.M || 24, Math.max(v.m, nbj()));
}

const vaPb = () => {
  const v = va(),
    n = nbCompo(S.comp),
    l = [];
  if (!v || !cards()) return l;
  const q = (v.q || []).filter(k => !S.comp[k]),
    x = v.seul
      ? Object.keys(S.comp).filter(k => k !== 'villageois' && !v.q.includes(k))
      : (v.x || []).filter(k => S.comp[k]);
  if (q.length) l.push(`Il manque : <b>${q.map(rn).map(esc).join(', ')}</b>.`);
  if (x.length) l.push(`À retirer : <b>${x.map(rn).map(esc).join(', ')}</b>.`);
  if (v.M && n > v.M) l.push(`Trop de cartes : ${n} joueurs au lieu de ${v.M} au plus.`);
  return l;
};

// ---------- variantes pendant la partie
const voisins = id => [...new Set([near(id, -1), near(id, 1)])].filter(p => p && p.id !== id);

const mois = () => estVa('moisson');

// celui qui joue ce rôle cette nuit, Comédien compris
const joueur = k =>
  live().find(p => pouv(p) === k) || (S.a.comedien === k ? live().find(p => p.role === 'comedien') : null);

const pestif = () => S.players.filter(p => p.dead === 'loups').sort((a, b) => b.nuit - a.nuit)[0];

const trompe = () => (S.tri?.a && S.tri.c && S.lovers ? S.lovers.find(x => x !== S.tri.a) : null);

const boucV = p =>
  mois() && p ? live().find(b => b.role === 'bouc' && ok(b) && b !== p && voisins(b.id).includes(p)) : null;

const RES = { g: 'Guéri', v: 'Guéri, et simple villageois', l: 'Guéri, et loup', x: 'Éliminé' };

const vaRap = ou => {
  const v = S.va,
    n = x => `<b>${esc(x.name)}</b>`,
    l = [];
  if (!v) return '';
  if (v === 'peste') {
    const p = pestif();
    if (ou === 'loups')
      l.push(
        p && S.n > 1
          ? `Il n’y a aucun loup. Appelle-les quand même : la victime est celle que ${n(p)} t’a désignée.`
          : 'Il n’y a aucun loup. Appelle-les quand même, et choisis toi-même la victime.',
      );
    if (ou === 'vote' && p)
      l.push(
        p.nuit === S.n
          ? `Préviens ${n(p)} en secret : c’était la peste, pas les loups. Il te désigne la victime de la nuit prochaine.`
          : `${n(p)} est toujours le dernier pestiféré : c’est lui qui te désigne la prochaine victime.`,
      );
  }
  if (v === 'bougies') {
    if (ou === 'reveil') l.push('Éteins la bougie de chaque victime de la nuit.');
    if (ou === 'soir' && S.players.some(p => p.quand === 'Jour ' + S.n)) l.push('Le condamné éteint sa bougie.');
    if (ou === 'loups')
      l.push(
        'Version stressante : les loups éteignent eux-mêmes la bougie. S’il s’en éteint plus d’une, ne note pas de victime.',
      );
  }
  if (v === 'murs' && ou === 'soir')
    l.push('Chacun écrit un mot anonyme. Mélange les papiers et lis-les à voix haute avant la nuit.');
  if (v === 'hameaux' && ou === 'soir') l.push('Attends que les autres villages soient prêts avant de lancer la nuit.');
  if (v === 'paslui' && ou === 'vote') {
    const g = dernier() && gauche(dernier());
    l.push(
      `Tout le monde se lève. ${
        g ? n(g) + ', à gauche du dernier éliminé,' : 'Un joueur de ton choix'
      } innocente quelqu’un, qui s’assied et en innocente un autre. Le dernier debout est éliminé.`,
    );
  }
  if (v === 'moisson') {
    const f = live().find(p => p.role === 'fille'),
      t = trompe();
    if (ou === 'loups')
      l.push(
        known()
          ? 'Seuls les voisins d’un loup peuvent être dévorés.'
          : 'Les loups ne peuvent dévorer qu’un voisin de l’un d’eux.',
      );
    if (ou === 'salvateur') l.push('Seulement lui-même ou l’un de ses deux voisins.');
    if (ou === 'sorciere' && f && ok(f)) l.push(n(f) + ' (Petite Fille) peut espionner la Sorcière.');
    if (ou === 'vote') {
      if (S.cap) l.push(`<b>${esc(nm(S.cap))}</b> (Capitaine) vote seul, avant tous les autres.`);
      if (t && [t, S.tri.a, S.tri.c].every(i => !P(i).dead))
        l.push(
          `<b>${esc(nm(t))}</b> ne peut pas voter contre <b>${esc(nm(S.tri.a))}</b>. <b>${esc(nm(S.tri.a))}</b> et <b>${esc(nm(S.tri.c))}</b> ne votent pas l’un contre l’autre.`,
        );
    }
    if (ou === 'election' && S.vm) l.push('Le Voleur a échangé sa carte : fais revérifier sa carte à tout le monde.');
  }
  return noteV(l);
};

const evHasard = () => {
  const l = EV.filter(
    e => evs().filter(x => x.id === e.id).length < e.k && !(e.id === 'spirit' && S.comp.gitane),
  ).flatMap(e => Array(e.id === 'spirit' ? 1 : e.k).fill(e.id));
  return l[Math.floor(Math.random() * l.length)];
};
