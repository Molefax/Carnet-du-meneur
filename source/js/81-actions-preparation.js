// Actions : compo, joueurs, photos, présentation

const A = {};

Object.assign(A, {
  ami: k =>
    mut(() => {
      const i = S.players.findIndex(p => plat(p.name) === k);
      if (i >= 0) S.players.splice(i, 1);
      else S.players.push({ id: S.uid++, name: connus().find(a => a.k === k).n });
    }),
  gerer() {
    gerer = !gerer;
    draw();
  },
  amix(k) {
    perso.plus = perso.plus.filter(n => plat(n) !== k);
    perso.moins = [...perso.moins.filter(x => x !== k), k];
    if (!connus().length) gerer = false;
    savePerso();
    draw();
  },
  cpo: v => {
    mut(() => {
      const c = perso.compos.find(x => x.id === +v);
      (c.m || []).forEach(r => {
        if (!S.custom.some(x => x.id === r.id)) S.custom.push(r);
      });
      S.comp = Object.fromEntries(Object.entries(c.c).filter(([k]) => role(k)));
      S.idee = null;
      S.va = va(c.v) ? c.v : null;
      S.vaC = null;
      S.vaT = '';
      S.nb = nbCompo(S.comp);
      S.cpi = c.id;
    });
  },
  cpx(v) {
    edLu();
    if (sur !== +v) {
      sur = +v;
      edVue();
      return;
    }
    sur = null;
    perso.compos = perso.compos.filter(c => c.id !== +v);
    savePerso();
    $('dlg').close();
    draw();
  },
  cpn(v) {
    const g = v && hist.find(x => x.id === +v),
      o = g ? compoDe(g) : laCompo();
    edOuvre({
      n: g
        ? 'Partie du ' + new Date(g.f).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
        : 'Compo à ' + nbCompo(o.c),
      t: '',
      c: o.c,
      m: o.m,
      v: o.v,
      vieille: g && !o.sur,
      o: g && !o.sur,
    });
    if (!g) $('cpnom').select();
  },
  cpe(v) {
    const c = perso.compos.find(x => x.id === +v);
    if (c) edOuvre(c);
  },
  cpu(v) {
    const c = perso.compos.find(x => x.id === +v),
      o = laCompo();
    c.c = Object.fromEntries(Object.entries(o.c).filter(x => x[1] > 0));
    c.m = o.m;
    if (o.v) c.v = o.v;
    else delete c.v;
    savePerso();
    draw();
  },
  cpm(v) {
    edLu();
    ed.c[v] -= role(v)?.k || 1;
    if (ed.c[v] <= 0) delete ed.c[v];
    edVue();
  },
  cpp(v) {
    edLu();
    ed.c[v] = (ed.c[v] || 0) + 1;
    edVue();
  },
  compos() {
    vue = 'compos';
    draw();
    top();
  },
  demo: () =>
    mut(() => {
      for (let i = 0, m = cards() - need(); i < m; i++) {
        names(FICTIFS[S.players.length] || 'Joueur ' + (S.players.length + 1));
        S.players.at(-1).f = 1;
      }
    }),
  bas(v) {
    if (S.phase === v) return;
    defil[S.phase] = scrollY;
    S.phase = v;
    save();
    draw();
    scrollTo(0, defil[v] || 0);
  },
  toPret: () => {
    mut(() => (S.phase = 'pret'));
    top();
  },
  toRoles: () => {
    mut(() => (S.phase = 'roles'));
    top();
  },
  retourJ: () => {
    mut(() => (S.phase = 'joueurs'));
    top();
  },
  dia: v => diapo(+v),
  diat: v => diapo(+v, true),
  up: v =>
    mut(() => {
      const l = S.players;
      [l[v - 1], l[v]] = [l[v], l[v - 1]];
    }),
  down: v =>
    mut(() => {
      const l = S.players;
      v = +v;
      [l[v + 1], l[v]] = [l[v], l[v + 1]];
    }),
  del: v => mut(() => S.players.splice(v, 1)),
  toJoueurs: () => {
    mut(() => (S.phase = 'joueurs'));
    top();
  },
  more: v =>
    mut(() => {
      const k = role(v).k;
      S.comp[v] = (S.comp[v] || 0) + k;
      if (k > 1) S.comp[v] = k;
    }),
  less: v =>
    mut(() => {
      S.comp[v] -= role(v).k;
      if (S.comp[v] <= 0) delete S.comp[v];
    }),
  nb: v => mut(() => (S.nb = Math.min(24, Math.max(6, nbj() + +v)))),
  auto: v =>
    mut(() => {
      const x = va(),
        n = x?.m ? Math.min(x.M || 24, Math.max(x.m, nbj())) : nbj();
      S.nb = n;
      S.comp = x ? plusLoups(adapte(x.seul ? { villageois: n } : proposer(n, v), x), x) : proposer(n, v);
      S.vaC = null;
      S.vaT = '';
      S.idee = v;
    }),
  vafix: () =>
    mut(() => {
      const v = va(),
        c = (S.comp = adapte(S.comp, v));
      while (v.m && nbCompo(c) < v.m) c.villageois = (c.villageois || 0) + 1;
      while (v.M && nbCompo(c) > v.M && c.villageois > 0) if (!--c.villageois) delete c.villageois;
      S.nb = nbCompo(c);
      S.vaT = '';
    }),
  fill: () =>
    mut(() => {
      const l = need() - cards() + (S.comp.villageois || 0);
      if (l > 0) S.comp.villageois = l;
      else delete S.comp.villageois;
    }),
  photos(v) {
    phDe = v;
    phDit = '';
    home = true;
    vue = 'photos';
    draw();
    top();
  },
  phret() {
    phDit = '';
    if (phDe === 'regl') vue = 'regl';
    else {
      vue = null;
      home = false;
    }
    phDe = '';
    draw();
    top();
  },
  phok(v) {
    try {
      localStorage.setItem(PH + v, attente[0]);
      phDit = rn(v) + ' : photo enregistrée.';
      attente.shift();
    } catch {
      pherr = 'Plus de place pour les photos sur ce téléphone. Retire-en une, puis recommence.';
      attente = [];
    }
    draw();
    top();
  },
  phno() {
    attente.shift();
    draw();
    top();
  },
  phvoir(v) {
    $('dlg').className = 'dia avecph';
    $('dlg').innerHTML =
      `<div class="im">${face(v)}</div><h2>${esc(rn(v))}</h2><div class="row">${btn('phx', 'Retirer la photo', v, 'g')}${btn('close', 'Fermer', '', 'ghost g')}</div>`;
    $('dlg').showModal();
  },
  phx(v) {
    try {
      localStorage.removeItem(PH + v);
    } catch {}
    $('dlg').close();
    phDit = '';
    draw();
  },
  place(v) {
    const i = id2(v),
      o = P(sel?.pl)?.id;
    if (!o) {
      sel = { pl: i };
      draw();
      return;
    }
    sel = null;
    if (o === i) {
      draw();
      return;
    }
    mut(() => {
      const l = S.players,
        a = l.findIndex(p => p.id === o),
        b = l.findIndex(p => p.id === i);
      [l[a], l[b]] = [l[b], l[a]];
    });
  },
  tourne: () => mut(() => (S.rot = ((S.rot || 0) + 1) % S.players.length)),
});
