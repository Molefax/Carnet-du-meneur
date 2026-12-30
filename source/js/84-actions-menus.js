// Actions : menus, fin de partie, historique, réglages

Object.assign(A, {
  tab(v) {
    tab = v;
    sel = null;
    draw();
    top();
  },
  undo() {
    if (H.length) {
      const t = S.sectT;
      S = JSON.parse(H.pop());
      if (t && !S.sectT && S.comp.sectaire && S.phase === 'nuit0') S.sectT = t;
      old();
      sel = voixDe = null;
      selRole = '';
      save();
      draw();
    }
  },
  open: v => sheet(+v),
  close: () => $('dlg').close(),
  mkill: v => {
    $('dlg').close();
    mut(() => kill(+v, 'décision du meneur'));
    tab = 'partie';
    draw();
  },
  revive: v => {
    $('dlg').close();
    mut(() => {
      P(+v).dead = null;
      S.q = S.q.filter(q => q.id !== +v);
      log(gn(+v) + ' revient en vie, sur décision du meneur.');
    });
  },
  end: v => {
    mut(() => {
      S.win = v;
      finDite(v);
      S.phase = 'fin';
    });
    top();
  },
  stop() {
    if (sel !== 'stop') {
      sel = 'stop';
      draw();
      return;
    }
    sel = null;
    tab = 'partie';
    mut(() => (S.phase = 'fin'));
    top();
  },
  gagnant: v => {
    mut(() => {
      S.win = v;
      finDite(v);
    });
    top();
  },
  victoire,
  menu() {
    TRIO = tirage(TRIO);
    home = true;
    neuf = false;
    vue = null;
    sel = null;
    draw();
    top();
  },
  reprendre() {
    home = false;
    tab = 'partie';
    draw();
    top();
  },
  neuve() {
    if (enCours()) {
      neuf = true;
      draw();
    } else A.zero();
  },
  retour() {
    neuf = false;
    draw();
  },
  zero() {
    garde();
    home = neuf = false;
    tab = 'partie';
    sel = null;
    T = { left: 300, run: 0 };
    mut(() => (S = fresh({ custom: S.custom })));
    top();
  },
  memes() {
    garde();
    home = neuf = false;
    tab = 'partie';
    sel = null;
    T = { left: 300, run: 0 };
    A.again();
  },
  again: () => {
    mut(
      () =>
        (S = fresh({
          players: S.players.map(p => ({ id: p.id, name: p.name, ...(p.f && { f: 1 }) })),
          comp: S.comp,
          va: S.va,
          custom: S.custom,
          uid: S.uid,
          nb: S.nb,
          rot: S.rot,
        })),
    );
    top();
  },
  hist() {
    vue = 'hist';
    suppr = false;
    copie = null;
    draw();
    top();
  },
  fiche(v) {
    vue = +v;
    suppr = false;
    copie = null;
    draw();
    top();
  },
  suppr(v) {
    if (!suppr) {
      suppr = true;
      draw();
      return;
    }
    hist = hist.filter(g => g.id !== +v);
    if (S.phase === 'fin' && S.gid === +v) {
      S = fresh({ custom: S.custom });
      H = [];
      save();
    }
    saveHist();
    A.hist();
  },
  copie(v) {
    const g = +v === S.gid && S.phase === 'fin' ? fiche() : hist.find(x => x.id === +v);
    navigator.clipboard
      ?.writeText(texte(g))
      .then(() => {
        copie = g.id;
        draw();
      })
      .catch(() => {});
  },
  exp() {
    navigator.clipboard
      ?.writeText(JSON.stringify({ carnet: 1, hist }))
      .then(() => {
        const b = document.querySelector('[data-a=exp]');
        if (b) b.textContent = 'Historique copié';
      })
      .catch(() => {});
  },
  imp() {
    let n = -1;
    try {
      const d = JSON.parse($('imp').value);
      if (d.carnet && Array.isArray(d.hist)) n = ajoute(d.hist);
    } catch {}
    if (n > 0) draw();
    const e = $('impr');
    if (e) {
      if (n > 0) e.closest('details').open = true;
      e.textContent =
        n < 0
          ? 'Ce texte n’est pas un historique du carnet.'
          : n
            ? n + ' partie' + (n > 1 ? 's ajoutées.' : ' ajoutée.')
            : 'Ces parties y sont déjà.';
    }
  },
  stats() {
    vue = 'stats';
    draw();
    top();
  },
  tousr() {
    vue = 'tous';
    home = true;
    draw();
    top();
  },
  ong(v) {
    ong = v;
    draw();
  },
  regle,
  aide: () => aideListe(),
  aide1: v => aideMot(v),
  regl() {
    vue = 'regl';
    home = true;
    recu = null;
    draw();
    top();
  },
  rest: v => restaure(v === '1'),
  restno() {
    recu = null;
    draw();
    top();
  },
  async sv() {
    const f = fichier('application/json', 'json');
    // version claude.ai : elle a sa propre façon d'enregistrer un fichier
    if (window.claude?.use) {
      let ok = false;
      try {
        const d = await window.claude.use('downloads');
        if (d) {
          await d.save({ filename: f.name, data: f });
          ok = true;
        }
      } catch {}
      if (ok) sauvee('Fichier créé : ' + f.name + '.');
      else {
        svDit = 'Le fichier n’a pas été enregistré.';
        draw();
      }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    sauvee('Fichier créé : ' + f.name + '. Il est dans tes téléchargements.');
  },
  svp() {
    navigator
      .share({ files: [fichier('text/plain', 'txt')] })
      .then(() => sauvee('Sauvegarde envoyée.'))
      .catch(() => {});
  },
  cacher: () => cache2(),
  tout(v) {
    const l = zone(v),
      o = !l.some(d => d.open);
    l.forEach(d => (d.open = o));
  },
});

const C = {
  cpa: (_, v) => {
    if (!v) return;
    edLu();
    ed.c[v] = role(v)?.k || 1;
    ed.o = true;
    edVue();
  },
  va: (v, x) => {
    mut(() => poseVar(x));
  },
  veille: (v, x, e) => {
    reg.veille = e.checked;
    saveReg();
    draw();
  },
  serv: (v, x, e) =>
    mut(() => {
      const q = S.q[0],
        l = servantes(q.id);
      q.on = e.checked;
      q.s = q.on && l.length === 1 ? l[0].id : null;
    }),
  faux: (v, x, e) => mut(() => (S.a.faux = e.checked)),
  ck: (v, x, e) => mut(() => (S.a[v + '_k'] = e.checked)),
};
