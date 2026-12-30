// Actions : nuit 0 et nuits

Object.assign(A, {
  toNuit0: () => {
    mut(() => (S.comp.voleur ? (S.phase = 'centre') : zero()));
    top();
  },
  // deux cartes au plus ; retoucher une carte déjà notée l'enlève, sauf s'il en existe une seconde
  mid: v =>
    mut(() => {
      const m = S.mid || [],
        q = m.filter(x => x === v).length;
      S.mid = m.length < 2 && q < S.comp[v] ? [...m, v] : q ? m.filter(x => x !== v) : [m[1], v];
    }),
  midx: i => mut(() => (S.mid = S.mid.filter((_, j) => j !== +i))),
  midok: () => {
    mut(() => {
      const v = P(S.a.voleur);
      if (v) v.role = 'voleur';
      if (!S.mid?.length) S.mid = null;
      S.center = S.mid && [...S.mid];
      inGame().forEach(r => {
        const l = held(r.id),
          c = r.id === 'ipl' ? iplN() : cap0(r.id);
        l.slice(Math.max(0, c)).forEach(p => (p.role = null));
      });
      zero();
    });
    top();
  },
  toMid: () => {
    mut(() => (S.phase = 'centre'));
    top();
  },
  next0: () => {
    mut(() => {
      const l = rows0(),
        i = l.indexOf(S.z);
      if (i < l.length - 1) S.z = l[i + 1];
      else go();
    });
    top();
  },
  prev0: () => {
    mut(() => {
      const l = rows0();
      S.z = l[l.indexOf(S.z) - 1];
    });
    top();
  },
  set0: v =>
    mut(() => {
      const k = v.split('|')[0],
        p = P(id2(v));
      if (cap0(k) <= 0) return;
      if (k === 'voleur' && S.a.voleur) {
        const v = P(S.a.voleur);
        S.a.voleur = null;
        v.role = null;
        S.center = S.mid ? [...S.mid] : null;
        if (v === p) return;
      }
      if (p.role === k) p.role = null;
      else {
        if (held(k).length >= cap0(k)) held(k)[0].role = null;
        p.role = k;
        if (S.a.loups === p.id) S.a.loups = null;
      }
    }),
  lover: v =>
    mut(() => {
      const i = id2(v);
      S.tri = null;
      if (S.lovers) {
        S.a.l1 = S.lovers.includes(i) ? S.lovers.find(x => x !== i) : i;
        S.lovers = null;
      } else if (S.a.l1 === i) S.a.l1 = null;
      else if (S.a.l1) {
        S.lovers = [S.a.l1, i];
        S.a.l1 = null;
      } else S.a.l1 = i;
    }),
  tri: v =>
    mut(() => {
      const k = v.split('|')[0],
        i = id2(v);
      S.tri = { ...S.tri };
      S.tri[k] = S.tri[k] === i ? null : i;
    }),
  dj: v =>
    mut(() => {
      const p = P(id2(v)),
        l = who0('dj');
      if (p.inf === 'd') {
        p.turned = false;
        p.inf = null;
      } else {
        if (l.length > 1) {
          l[0].turned = false;
          l[0].inf = null;
        }
        p.turned = true;
        p.inf = 'd';
      }
    }),
  vm: v =>
    mut(() => {
      const i = id2(v);
      S.vm = S.vm === i ? null : i;
    }),
  model: v => mut(() => tog(porte('enfant'), 'model', id2(v))),
  choice: v =>
    mut(() => {
      const p = porte('chienloup');
      p.choice = v;
      if (S.phase === 'nuit' && !p.turned) p.nl = v === 'loup' ? S.n - 1 : null;
    }),
  sect: v => mut(() => (S.sect = togL(S.sect, id2(v), 99))),
  vol: x =>
    mut(() => {
      const p = P(S.a.voleur) || held('voleur')[0];
      S.a.voleur = p.id;
      if (S.mid) {
        S.center = [...S.mid];
        if (x !== 'voleur') S.center[S.center.indexOf(x)] = 'voleur';
      }
      p.role = x;
    }),
  com: x =>
    mut(() => {
      [...DUR, 'soin', 'poison'].forEach(k => {
        if (!live().some(p => p.role === k)) delete S.a[k];
      });
      tog(S.a, 'comedien', x);
    }),
  com3: x => mut(() => (S.com3 = togL(S.com3, x, 3))),
  whoo() {
    sel = sel === 'who' ? null : 'who';
    draw();
  },
  who: v => {
    sel = null;
    mut(() => (P(id2(v)).role = v.split('|')[0]));
  },
  pick(v) {
    mut(() => {
      const k = v.split('|')[0];
      tog(S.a, k, id2(v));
      if (k === 'loups') {
        S.a.nt = null;
        S.a.spectre = null;
        S.a.soin = null;
        S.a.infect = null;
        S.a.faux = null;
        if (S.a.gml === S.a.loups) S.a.gml = null;
        if (!S.a.loups || S.a.loups2 === S.a.loups) S.a.loups2 = null;
      }
      if (k === 'loups2') {
        S.a.soin = null;
        if (S.a.gml === S.a.loups2) S.a.gml = null;
      }
      if (k === 'gml') S.a.soin = null;
      if (VIC.includes(k)) S.a.colosse = null;
      if (k === 'colosse' && S.a.colosse) {
        const a = S.a,
          c = P(a.colosse);
        if (colA()) a.gml = null;
        if (c.role === 'lgb' || a.lgb === c.id) a.lgb = null;
        if (c.role === 'mere' && colA()) a.mere = null;
        if (a.poison === c.id) a.poison = null;
        if (a.sorcM === c.id) a.sorcM = a.sorcR = null;
      }
      if (VIC.includes(k) || k === 'sorcM') {
        S.a.sorcR = null;
        if (k === 'sorcM') S.a.soin = S.a.poison = null;
        else S.a.sorcM = null;
      }
    });
  },
  infect: () =>
    mut(() => {
      S.a.infect = !S.a.infect;
      S.a.colosse = null;
    }),
  nt: () =>
    mut(() => {
      S.a.nt = S.a.loups;
      ['loups', 'loups2', 'soin', 'infect', 'faux', 'spectre', 'colosse'].forEach(k => (S.a[k] = null));
    }),
  espion: v => mut(() => (S.a.espion = togL(S.a.espion, id2(v), live().filter(isWolf).length))),
  flute: v => mut(() => (S.a.flute = togL(S.a.flute, id2(v), mois() ? 1 : 2))),
  singe(v) {
    mut(() => {
      const l = S.a.singe || [],
        i = id2(v);
      if (l.includes(i)) S.a.singe = l.filter(x => x !== i);
      else if (!l.some(x => loupVu(P(x)))) S.a.singe = [...l, i];
    });
  },
  renard(v) {
    mut(() => {
      S.a.flairR = null;
      const l = flair(),
        i = id2(v);
      S.a.renard = l.includes(i) ? l.filter(x => x !== i) : l.length < 3 ? [...l, i] : l;
    });
  },
  flairR: v => mut(() => (S.a.flairR = v)),
  sorcR: v =>
    mut(() => {
      const a = S.a,
        i = a.sorcM;
      a.sorcR = v || Object.keys(RES)[Math.floor(Math.random() * 4)];
      a.poison = a.sorcR === 'x' ? i : null;
      a.soin = a.sorcR !== 'x' && VIC.some(k => a[k] === i) ? i : null;
    }),
  potion: v =>
    mut(() => {
      if (S.used[v]) delete S.used[v];
      else S.plus = { ...S.plus, [v]: (S.plus?.[v] || 0) + 1 };
      log(
        LE('sorciere') +
          (held('sorciere')[0] ? ' (' + G(held('sorciere')[0].name) + ')' : '') +
          ' gagne une ' +
          (v === 'soin' ? 'potion de vie' : 'potion de mort') +
          ' (Cueillette sylvestre).',
      );
      evOn().forEach(x => {
        if (x.id === 'cueil') x.fait = 1;
      });
    }),
  goto(v) {
    sel = null;
    mut(() => (S.step = v));
    top();
  },
  next() {
    sel = null;
    mut(() => {
      const l = steps(),
        o = all(),
        k = S.step;
      const nx = l.find(x => o.indexOf(x) > o.indexOf(k));
      if (nx) S.step = nx;
      else dawn();
    });
    top();
  },
  spare: v =>
    mut(() => {
      log('Le meneur épargne ' + gn(S.dawn.d[v].id) + '.');
      S.dawn.d.splice(v, 1);
    }),
  apply() {
    sel = null;
    T = { left: 300, run: 0 };
    mut(() => {
      const d = S.dawn.d,
        o = suite().ours;
      S.ours = o;
      S.dawn = null;
      S.phase = 'jour';
      plis = {};
      S.cond = [];
      const w = 'Nuit ' + S.n;
      if (d.length) lever(d);
      else {
        S.log.push({ w, m: 1, t: 'Personne ne meurt cette nuit.' });
        lever(d);
      }
      const om = held('ours').find(p => !p.dead);
      if (om && S.ours)
        S.log.push({
          w,
          m: 1,
          t:
            S.ours === 1
              ? `L’ours ${de(G(om.name))} grogne : ` +
                (isWolf(om)
                  ? 'son propre montreur est devenu loup.'
                  : 'un loup est assis à côté' +
                    (l => (l.length ? ' (' + ET(l.map(p => G(p.name))) + ')' : ''))(
                      [near(om.id, -1), near(om.id, 1)].filter((p, i, l) => isWolf(p) && l.indexOf(p) === i),
                    ) +
                    '.')
              : S.ours === 3
                ? `L’ours ${de(G(om.name))} reste calme : ${G(om.name)} n’a plus de pouvoir.`
                : `L’ours ${de(G(om.name))} reste calme : aucun loup à côté.`,
        });
      chrono = false;
      S.acc = S.corbeau && !P(S.corbeau).dead ? [{ id: S.corbeau, n: 2 }] : [];
    });
    top();
  },
  show: v => montre(P(+v)),
  trois: v => montre3(P(+v)),
  vis: v => visuel(v.split('|')[0], id2(v)),
});
