// Actions : élection, Tambour, débat, vote, suites d’une mort

Object.assign(A, {
  elec: v =>
    mut(() => {
      tog(S, 'cap', id2(v));
      if (S.tamb === S.cap) S.tamb = null;
    }),
  nuit1: () => {
    mut(() => {
      if (S.cap) log('Le village choisit ' + gn(S.cap) + ' comme Capitaine.');
      startNight();
    });
    top();
  },
  night() {
    sel = voixDe = null;
    mut(() => {
      S.players.forEach(p => {
        if (p.banned) {
          p.noVote = p.banned = false;
        }
      });
      (S.ban || []).forEach(i => {
        const p = P(i);
        if (!p.noVote) p.noVote = p.banned = true;
      });
      if (S.ban?.length) log('Le Bouc Émissaire interdit de vote ' + ET(S.ban.map(gn)) + ' pour le lendemain.');
      S.ban = null;
      startNight();
    });
    top();
  },
  tambo() {
    sel = sel === 'tamb' ? null : 'tamb';
    draw();
  },
  tamb: v => {
    sel = null;
    mut(() => {
      tog(S, 'tamb', id2(v));
      log(S.tamb ? gn(S.tamb) + ' devient Tambour.' : 'Il n’y a plus de Tambour.');
    });
  },
  stamb: v =>
    mut(() => {
      S.q.shift();
      S.tamb = id2(v);
      log(gn(S.tamb) + ' devient Tambour.');
    }),
  evl: () => evListe(),
  evh() {
    const x = evHasard();
    if (!x) return;
    evCarte(x);
    $('dlg').className = 'evs';
    if (!$('dlg').open) $('dlg').showModal();
  },
  evp: v => evCarte(v),
  evn: v => evAdd(v, 0),
  evt: v => evAdd(v, 1),
  evoff: v =>
    mut(() => {
      const x = S.ev[v];
      x.off = 1;
      log('La carte « ' + ev(x.id).nom + ' » prend fin.');
    }),
  evx: v =>
    mut(() => {
      log('La carte « ' + ev(S.ev[v].id).nom + ' » est retirée.');
      S.ev = S.ev.filter((x, i) => i !== +v);
    }),
  evu: v => {
    plis['ev' + v] = true;
    mut(() => {
      S.ev[v].s = S.n;
      log('La carte « ' + ev(S.ev[v].id).nom + ' » est jouée plus tôt que prévu.');
    });
    voir('ev' + v);
  },
  evw: v =>
    mut(() => {
      const x = S.ev[+v.split('|')[0]],
        i = id2(v),
        un = UN.includes(x.id);
      x.who = x.who?.includes(i) ? x.who.filter(y => y !== i) : un ? [i] : [...(x.who || []), i];
      if (['bourreau', 'bredin'].includes(x.id) && x.who.length)
        log(
          x.id === 'bourreau'
            ? 'Le village choisit ' + gn(i) + ' comme bourreau.'
            : gn(i) + ' devient le Méchant Bredin, allié secret des loups.',
        );
    }),
  bours: v =>
    mut(() => {
      const q = S.q.shift();
      S.ev[q.i].who = [id2(v)];
      log(gn(id2(v)) + ' devient bourreau à la place ' + de(gn(q.id)) + '.');
    }),
  mira: v =>
    mut(() => {
      const x = S.ev[+v.split('|')[0]],
        p = P(id2(v));
      if (!simple(p) && p.role) S.hors = [...(S.hors || []), p.role];
      log(G(p.name) + ' revient en vie, simple Villageois (Miraculée).');
      Object.assign(p, {
        dead: null,
        quand: '',
        role: 'villageois',
        nul: false,
        hit: false,
        bomb: false,
        noVote: false,
      });
      x.off = 1;
      S.q = S.q.filter(q => q.id !== p.id);
    }),
  chat: v => {
    mut(() => {
      const [a, b] = v.split('|').map(Number),
        x = S.ev[a],
        p = P(x.who[0]);
      x.off = 1;
      if (b) kill(b, 'Châtiment');
      else log('Le village défend ' + G(p.name) + ' et lui évite le Châtiment.');
    });
    top();
  },
  capo() {
    sel = sel === 'cap' ? null : 'cap';
    draw();
  },
  cap: v => {
    sel = null;
    mut(() => {
      S.cap = id2(v);
      S.capW = null;
      passe();
      log(gn(S.cap) + ' devient Capitaine.');
    });
  },
  succ: v =>
    mut(() => {
      const q = S.q.shift();
      S.cap = id2(v);
      S.capW = null;
      passe();
      log(gn(S.cap) + ' devient Capitaine, à la suite ' + de(gn(q.id)) + '.');
    }),
  acc() {
    sel = sel === 'acc' ? null : 'acc';
    draw();
  },
  aca: v =>
    mut(() => {
      voixDe = null;
      const i = id2(v),
        l = S.acc || [];
      S.acc = l.some(x => x.id === i) ? l.filter(x => x.id !== i) : [...l, { id: i, n: S.corbeau === i ? 2 : 0 }];
    }),
  acp: v => mut(() => S.acc[v].n++),
  acm: v => mut(() => S.acc[v].n--),
  acx: v =>
    mut(() => {
      voixDe = null;
      S.acc.splice(v, 1);
    }),
  acn(v) {
    const i = S.acc[v].id;
    voixDe = voixDe === i ? null : i;
    draw();
    document.querySelector('.nbs')?.scrollIntoView({ block: 'nearest' });
  },
  acv: v =>
    mut(() => {
      const [i, n] = v.split('|');
      S.acc[i].n = +n;
      voixDe = null;
    }),
  vsel(v) {
    piece = '';
    const i = id2(v);
    sel = sel === i ? null : i;
    selRole = '';
    draw();
  },
  vrole(x) {
    selRole = x;
    draw();
  },
  vote: () => {
    mut(() => {
      const p = P(sel);
      if (!p.role) p.role = selRole;
      const bc = boucV(p);
      if (bc) {
        voix();
        S.votes++;
        S.voted = true;
        T.run = 0;
        sel = null;
        selRole = '';
        kill(bc.id, 'à la place d’un voisin (Bouc Émissaire)', G(p.name));
        S.cond = [...(S.cond || []), bc.id];
        S.ban = [];
        S.q.push({ t: 'bouc', id: bc.id });
        return;
      }
      if (servantes(p.id).length) {
        S.q.push({ t: 'serv', id: p.id });
        sel = null;
        selRole = '';
      } else vote();
    });
    top();
  },
  servq: v => mut(() => (S.q[0].s = S.q[0].s === id2(v) ? null : id2(v))),
  servok: () => {
    mut(() => {
      const q = S.q.shift(),
        t = q.on && q.s && reprise(P(q.s), P(q.id));
      vote(q.id);
      if (t) log(t);
    });
    top();
  },
  lance() {
    piece = Math.random() < 0.5 ? 'Pile' : 'Face';
    draw();
  },
  grace: v => {
    mut(() => {
      const p = P(sel);
      voix();
      S.votes++;
      S.voted = true;
      T.run = 0;
      if (v === 'pacte') p.pacte = true;
      log(
        v === 'pacte'
          ? G(p.name) + ' signe le Pacte avec le Diable et échappe au vote.'
          : 'La pièce tombe sur Pile : ' + G(p.name) + ' échappe à la mort.',
      );
      sel = null;
      selRole = '';
    });
    top();
  },
  tous: () => {
    mut(() => {
      const l = cites();
      sel = null;
      selRole = '';
      l.forEach(i => {
        if (P(i).dead) return;
        if (servantes(i).length) S.q.push({ t: 'serv', id: i });
        else vote(i);
      });
    });
    top();
  },
  pv(v) {
    sel = sel === 'pv' + v ? null : 'pv' + v;
    draw();
  },
  egal: () => {
    mut(() => {
      voix();
      S.votes++;
      S.voted = true;
      T.run = 0;
      const b = live().find(p => p.role === 'bouc');
      if (!b || !ok(b)) log('Égalité au vote : personne ne meurt.');
      else {
        kill(b.id, 'égalité (Bouc Émissaire)');
        S.ban = [];
        S.q.push({ t: 'bouc', id: b.id });
      }
    });
    top();
  },
  novote: () => {
    mut(() => {
      voix();
      S.votes++;
      S.voted = true;
      T.run = 0;
      log(carteOn('deluge') ? 'Pas de vote aujourd’hui (Déluge).' : 'Le village n’élimine personne.');
    });
    top();
  },
  revote: () =>
    mut(() => {
      evOn().forEach(x => {
        if (['mecont', 'enthou'].includes(x.id)) x.fait = 1;
      });
      S.voted = false;
      S.cond = [];
      S.acc = [];
      log(
        'Le village vote une seconde fois (' +
          (evOn().find(x => ['mecont', 'enthou'].includes(x.id))?.id === 'enthou' ? 'Enthousiasme' : 'Mécontentement') +
          ').',
      );
    }),
  juge: () =>
    mut(() => {
      S.used.juge = 1;
      S.voted = false;
      S.cond = [];
      S.acc = [];
      log(SUJET('juge') + ' fait son signe : le village vote une seconde fois.');
    }),
  ban: v => mut(() => (S.ban = togL(S.ban, id2(v), 99))),
  tir: v =>
    mut(() => {
      const q = S.q.shift();
      kill(id2(v), 'Chasseur', G(nm(q.id)) + ' (Chasseur)');
    }),
  tirc: v =>
    mut(() => {
      const q = S.q.shift();
      kill(id2(v), 'Colosse', GC(P(q.id)));
    }),
  qrole: x =>
    mut(() => {
      const q = S.q.shift(),
        p = P(q.id);
      p.role = x;
      log('On retourne la carte ' + de(G(p.name)) + ' : ' + rn(x) + '.');
      after(p);
    }),
  quel: v =>
    mut(() => {
      const p = P(S.q.shift().id);
      p.role = v;
      if (p.pris) P(p.pris).role = v;
      log('On retourne la carte ' + de(G(p.name)) + ' : ' + rn(v) + '.');
    }),
  qdone: () => mut(() => S.q.shift()),
  chrono() {
    chrono = !chrono;
    draw();
  },
  pli(v) {
    plis[v] = document.querySelector(`#f-${v} .pli`)?.getAttribute('aria-expanded') !== 'true';
    draw();
  },
  tmin() {
    T.run ? (T.run -= 6e4) : (T.left = Math.max(60, T.left - 60));
    draw();
  },
  tplus() {
    T.run ? (T.run += 6e4) : (T.left += 60);
    draw();
  },
  trun() {
    if (T.run) {
      T.left = Math.max(0, (T.run - Date.now()) / 1000);
      T.run = 0;
    } else {
      try {
        T.ac = T.ac || new AudioContext();
      } catch {}
      T.run = Date.now() + (T.left || 300) * 1000;
    }
    draw();
  },
});
