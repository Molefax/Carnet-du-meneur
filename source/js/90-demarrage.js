// Écoute des appuis et démarrage

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled) A[b.dataset.a](b.dataset.v);
});

// réduit la photo avant de l'enregistrer
async function reduire(fi) {
  const b = await createImageBitmap(fi),
    k = Math.min(1, 640 / Math.max(b.width, b.height)),
    c = document.createElement('canvas');
  c.width = Math.round(b.width * k);
  c.height = Math.round(b.height * k);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.76);
}

async function prendre(l) {
  for (const fi of l)
    try {
      attente.push(await reduire(fi));
    } catch {
      pherr = 'Une image n’a pas pu être lue. Essaie avec une autre.';
    }
  draw();
  top();
}

document.addEventListener('change', e => {
  if (['ph1', 'ph2'].includes(e.target.id)) {
    prendre([...e.target.files]);
    return;
  }
  if (e.target.id === 'svf') {
    e.target.files[0]
      ?.text()
      .then(t => {
        recu = lire(t);
      })
      .catch(() => {
        recu = null;
        svDit = 'Ce fichier n’est pas une sauvegarde du carnet.';
      })
      .then(() => {
        draw();
        top();
      });
    return;
  }
  const c = e.target.dataset.c;
  if (c) C[c](e.target.dataset.v, e.target.value, e.target);
});

document.addEventListener('input', e => {
  const zt = e.target.dataset?.t;
  if (zt) {
    S[zt] = e.target.value;
    save();
  }
  if (e.target.id === 'toq') {
    $('tor').innerHTML = ongRes(e.target.value);
    majTout();
  }
  if (e.target.id === 'evq') {
    $('evr').innerHTML = evRes(e.target.value);
    $('dlg').scrollTop = 0;
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.id;
  if (f === 'tof') {
    $('toq').blur();
    return;
  }
  if (f === 'evf') {
    const l = $('evr').querySelectorAll('[data-a=evp]:not([disabled])');
    if (l.length === 1) l[0].click();
    else $('evq').blur();
    return;
  }

  if (f === 'fcp') {
    edLu();
    const n = ed.n.trim(),
      t = ed.t.trim();
    if (!n) return $('cpnom').focus();
    if (!Object.keys(ed.c).length) return;
    const x = {
      id: ed.id || Date.now(),
      n,
      c: ed.c,
      m: ed.m.filter(r => ed.c[r.id]),
      ...(ed.v && { v: ed.v }),
      ...(t && { t }),
    };
    if (ed.id) perso.compos = perso.compos.map(c => (c.id === ed.id ? x : c));
    else {
      const o = perso.compos.find(c => plat(c.n) === plat(n));
      if (o?.t && !t) x.t = o.t;
      perso.compos = [x, ...perso.compos.filter(c => c !== o)];
      if (S.phase === 'cartes' && memeCompo(x.c, S.comp)) S.cpi = x.id;
    }
    ed = null;
    savePerso();
    $('dlg').close();
    draw();
    return;
  }
  if (f === 'fa') {
    const v = $('na').value;
    if (v.trim()) mut(() => names(v));
    $('na').focus();
  }
  if (f === 'fr') {
    const nom = $('rn').value.trim();
    if (!nom) return $('rn').focus();
    const o = { id: 'x' + Date.now(), nom, d: $('rd').value.trim(), camp: $('rc').value, when: $('rw').value };
    mut(() => {
      S.custom.push(o);
      S.comp[o.id] = 1;
    });
  }
  if (f === 'fs') {
    const id = +e.target.dataset.v,
      g = k => $('s_' + k),
      d = {
        name: g('n').value.trim(),
        role: g('r').value || null,
        metier: g('m').value,
        note: g('o').value.trim(),
        turned: g('t').checked,
        charmed: g('h').checked,
        noVote: g('v').checked,
        nul: g('p').checked,
        bomb: g('b').checked,
      },
      fl = g('f')?.checked,
      cap = g('c').checked,
      lo = g('l').checked;
    $('dlg').close();
    mut(() => {
      const p = P(id);
      if (!d.name) delete d.name;
      Object.assign(p, d);
      if (fl !== undefined) {
        if (fl) S.used.renard = 1;
        else delete S.used.renard;
      }
      if (cap) S.cap = id;
      else if (S.cap === id) S.cap = null;
      const L = S.lovers || [];
      if (lo !== L.includes(id)) {
        S.lovers = lo ? [...L, id] : L.filter(x => x !== id);
        if (!S.lovers.length) S.lovers = null;
      }
    });
  }
});

let gx = null;

$('dlg').addEventListener('touchstart', e => (gx = e.touches[0].clientX), { passive: true });

$('dlg').addEventListener(
  'touchend',
  e => {
    const d = e.changedTouches[0].clientX - gx;
    if ($('dlg').classList.contains('dia') && $('dlg').querySelector('[data-a=dia],[data-a=diat]') && Math.abs(d) > 60)
      diapo(dia + (d < 0 ? 1 : -1), diaT);
  },
  { passive: true },
);

setInterval(() => {
  if (!T.run) return;
  const t = $('tm');
  if (t) t.textContent = clock();
  if ($('cvt')) $('cvt').textContent = clock();
  if (Date.now() >= T.run) {
    T.run = 0;
    T.left = 0;
    try {
      const o = T.ac.createOscillator(),
        g = T.ac.createGain();
      g.gain.value = 0.2;
      o.frequency.value = 520;
      o.connect(g).connect(T.ac.destination);
      o.start();
      o.stop(T.ac.currentTime + 0.9);
    } catch {}
    if (t) draw();
  }
}, 500);

let loc = null;

try {
  loc = JSON.parse(localStorage.getItem(KEY));
} catch {}

const start = d => {
  load(loc || d);
  draw();
};

const hot = window.claude?.hot;

hot?.snapshot?.(() => ({ S, H: H.slice(-15) }));

if (hot?.ready) hot.ready(start);
else start(hot?.data);
