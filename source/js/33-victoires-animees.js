// Les sept victoires animées

// ---------- victoires animées : repère 200 x 430, tout dépend seulement du temps t (en secondes)
const ANIM = (() => {
  const TAU = Math.PI * 2,
    br = x => Math.max(0, Math.min(1, x)),
    ph = (t, a, b) => br((t - a) / (b - a)),
    lis = x => x * x * (3 - 2 * x),
    dou = x => 1 - Math.pow(1 - x, 3),
    reb = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2));
  const ha = (i, k = 0) => {
      const v = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453;
      return v - Math.floor(v);
    },
    en = (i, k, a, b) => a + (b - a) * ha(i, k),
    mo = (a, b) => ((a % b) + b) % b;
  // évènements qui reviennent sans régularité : [numéro, temps écoulé depuis son début], à partir de t0, tous les a à b secondes
  const hasard = (t, k, t0, a, b) => {
    let s = t0,
      i = 0;
    if (t < s) return [-1, -1];
    for (; ; i++) {
      const d = en(i, k, a, b);
      if (t < s + d) return [i, t - s];
      s += d;
    }
  };
  const filante = (c, t, k, t0, a, b, y0, y1) => {
    const [i, u] = hasard(t, k, t0, a, b);
    if (i < 0 || u > 0.95) return;
    const m = ha(i, k + 1) < 0.5 ? -1 : 1,
      x = en(i, k + 2, 40, 160),
      y = en(i, k + 3, y0, y1),
      q = u / 0.95,
      X = x + m * 88 * q,
      Y = y + 34 * q,
      o = Math.sin(Math.PI * q);
    c.save();
    const g = c.createLinearGradient(X, Y, X - m * 30 * o, Y - 11.6 * o);
    g.addColorStop(0, `rgba(255,255,255,${0.95 * o})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = g;
    c.lineWidth = 1.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(X, Y);
    c.lineTo(X - m * 30 * o, Y - 11.6 * o);
    c.stroke();
    halo(c, X, Y, 5, '255,255,255', 0.8 * o);
    c.restore();
  };
  const toile = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  let K = {};
  const cache = (k, f) => (K[k] ??= f());
  const P = (() => {
    const m = {};
    return d => (m[d] ??= new Path2D(d));
  })();
  // halo lumineux doux
  const halo = (c, x, y, r, rgb, a, m = 'lighter') => {
    if (a <= 0) return;
    const s = cache('h' + rgb, () => {
      const q = toile(128, 128),
        z = q.getContext('2d'),
        g = z.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [o, v] of [
        [0, 1],
        [0.18, 0.72],
        [0.42, 0.34],
        [0.7, 0.1],
        [1, 0],
      ])
        g.addColorStop(o, `rgba(${rgb},${v})`);
      z.fillStyle = g;
      z.fillRect(0, 0, 128, 128);
      return q;
    });
    c.save();
    c.globalCompositeOperation = m;
    c.globalAlpha *= a;
    c.drawImage(s, x - r, y - r, 2 * r, 2 * r);
    c.restore();
  };
  // rayons qui tournent
  const rayons = (c, x, y, n, R, rgb, a, rot, w = 0.055) => {
    if (a <= 0) return;
    const s = cache('r' + n + rgb + w, () => {
      const q = toile(512, 512),
        z = q.getContext('2d');
      z.translate(256, 256);
      const g = z.createRadialGradient(0, 0, 0, 0, 0, 256);
      g.addColorStop(0, `rgba(${rgb},.9)`);
      g.addColorStop(0.3, `rgba(${rgb},.6)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      z.fillStyle = g;
      z.filter = 'blur(2.500px)';
      for (let i = 0; i < n; i++) {
        const b = (i * TAU) / n;
        z.beginPath();
        z.moveTo(0, 0);
        z.arc(0, 0, 256, b - w, b + w);
        z.fill();
      }
      return q;
    });
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= a;
    c.translate(x, y);
    c.rotate(rot);
    c.drawImage(s, -R, -R, 2 * R, 2 * R);
    c.restore();
  };
  // brume teintée qui défile sans raccord
  const brume = (c, im, rgb, y, h, a, dx) => {
    if (!im) return;
    const w = im.width,
      s = cache('b' + rgb, () => {
        const q = toile(w * 2, im.height),
          z = q.getContext('2d');
        z.drawImage(im, 0, 0);
        z.drawImage(im, w, 0);
        z.globalCompositeOperation = 'source-in';
        z.fillStyle = `rgb(${rgb})`;
        z.fillRect(0, 0, w * 2, im.height);
        return q;
      });
    c.save();
    c.globalAlpha *= a;
    c.drawImage(s, (mo(-dx, 200) / 200) * w, 0, w, im.height, -4, y, 208, h);
    c.restore();
  };
  const bas = (c, rgb, y) => {
    const g = c.createLinearGradient(0, y, 0, 434);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.32, `rgba(${rgb},.82)`);
    g.addColorStop(1, `rgb(${rgb})`);
    c.fillStyle = g;
    c.fillRect(-20, y, 240, 460 - y);
  };
  const trait = (c, d, col, w) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(P(d));
  };
  const en_ = (c, x, y, r, k, f, ky = k) => {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(k, ky);
    f(c);
    c.restore();
  };
  const im = (c, i, b) => i && c.drawImage(i, b[0], b[1], b[2] - b[0], b[3] - b[1]);
  // --- silhouettes
  const CORPS = 'M-4-30Q-6-22-5-13L-5.500 0H-1.500L0-12 1.500 0H5.500L5-13Q6-22 4-30Z',
    CHAP = 'M-9.500-35.500Q0-39.500 9.500-35.500L5-37.500Q4.500-44 0-43.500-4.500-44-5-37.500Z';
  const gens = (c, x, y, k, col, ch, t, i, joie, ola = 0) => {
    const s = Math.abs(Math.sin(t * 2.9 + i * 1.7)) + 3.4 * ola,
      v = Math.sin(t * 5.8 + i * 2.3);
    en_(c, x, y - s * 3.4 * k * joie, v * 0.035 * joie, k, c => {
      c.fillStyle = col;
      c.fill(P(CORPS));
      c.beginPath();
      c.arc(0, -34.5, 4, 0, TAU);
      c.fill();
      if (ch) c.fill(P(CHAP));
      for (const m of [-1, 1]) {
        c.save();
        c.translate(4 * m, -28);
        c.rotate(m * (0.95 * (1 - joie) * 1.8 + 0.16 * Math.sin(t * 6.2 + i * 1.3 + m) * joie));
        trait(c, m < 0 ? 'M0 0L-5-10-3-18' : 'M0 0L6-10 5-19', col, 2.5);
        c.restore();
      }
    });
  };
  const TRONC =
      'M-10 14Q-13 6-8-1-5-7-2.500-11Q1-14.500 5-12.500 8.500-10 8-4 7.800-2 7.500 0L8.500 14H5L4 4Q2 8 1 9L2 14Z',
    TETE =
      'M-4-6L-2.800-11-4.300-15.500 .2-14Q2.200-15.200 4-18L7.500-25.500 9.500-25 8.800-20.500 8.600-15Q8.200-10 5.500-6.500 .5-3.500-4-6Z',
    MACH = 'M7.600-19.500L10.200-22.300 11.100-21.200Q10-15.500 7.500-11.500L5.500-13Z';
  // r : 0 regarde devant, 1 hurle
  const loup = (c, x, y, k, m, col, r, t, i) =>
    en_(
      c,
      x,
      y,
      0,
      k * m,
      c => {
        c.save();
        c.translate(-12, 11);
        c.rotate(0.16 * Math.sin(t * 1.3 + i));
        trait(c, 'M0 0q-7 0-7-7', col, 2.2);
        c.restore();
        const b = 1 + 0.012 * Math.sin(t * 2.1 + i);
        c.save();
        c.translate(0, 14);
        c.scale(1, b);
        c.translate(0, -14);
        c.fillStyle = col;
        c.fill(P(TRONC));
        c.translate(1.5, -9.5);
        c.rotate((1 - r) * 0.74);
        c.translate(-1.5, 9.5);
        c.fill(P(TETE));
        c.translate(7.5, -15);
        c.rotate((1 - Math.min(1, r * 1.15)) * -0.24);
        c.translate(-7.5, 15);
        c.fill(P(MACH));
        c.restore();
      },
      k,
    );
  const ondes = (c, x, y, m, t, n, rgb) => {
    for (let i = 0; i < n; i++) {
      const u = t / 1.5 - i * 0.22;
      if (u <= 0 || u >= 1) continue;
      c.save();
      c.translate(x, y);
      c.scale(m, 1);
      c.rotate(-1.18);
      c.strokeStyle = `rgba(${rgb},${0.85 * (1 - u) * Math.min(1, u * 6)})`;
      c.lineWidth = 2.3 * (1 - u * 0.4);
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, 0, 5 + u * 46, -0.52, 0.52);
      c.stroke();
      c.restore();
    }
  };
  const yeux = (c, x, y, k, t, i, t0, rgb = '255,74,26', col = '#ffc070') => {
    const a = reb(ph(t, t0, t0 + 0.35));
    if (a <= 0) return;
    const cy = mo(t + ha(i, 3) * 5, 3.6 + ha(i, 4) * 3),
      f = cy < 0.16 ? Math.abs(cy / 0.08 - 1) : 1;
    halo(c, x - 4 * k, y, 6.5 * k, rgb, 0.8 * a * f);
    halo(c, x + 4 * k, y, 6.5 * k, rgb, 0.8 * a * f);
    en_(
      c,
      x,
      y,
      0,
      k * a,
      c => {
        c.fillStyle = col;
        c.fill(P('M-7.500-2L-2 1.300-4.500 2.200ZM7.500-2L2 1.300 4.500 2.200Z'));
      },
      k * Math.max(0.05, f * a),
    );
  };
  const PLUME = 'M0-14Q5-6 3 5L0 12-3 5Q-5-6 0-14Z';
  const plume = (c, x, y, r, k, a, col, b) => {
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= a;
    en_(c, x, y, r, k, c => {
      c.fillStyle = b;
      c.save();
      c.scale(1.14, 1.06);
      c.fill(P(PLUME));
      c.restore();
      c.fillStyle = col;
      c.fill(P(PLUME));
      trait(c, 'M0-10V17', b, 0.7);
    });
    c.restore();
  };
  const S = {
    // ---- Le village : l'aube se lève, la foule saute, chapeaux et confettis
    village: {
      im: ['xb_village', 'xm_village', 'xx_brume'],
      f(c, t, [B, M, X]) {
        const e = dou(ph(t, 0, 2.2)),
          sy = 178 + 82 * (1 - e),
          joie = lis(ph(t, 0.8, 1.6));
        im(c, B, [0, 0, 200, 430]);
        c.fillStyle = `rgba(20,14,34,${0.62 * (1 - e)})`;
        c.fillRect(-20, -20, 240, 470);
        rayons(c, 100, sy, 19, 330, '255,236,190', 0.19 * e * (1 + 0.12 * Math.sin(t * 1.1)), t * 0.035);
        halo(c, 100, sy, 175, '255,220,150', 0.4 * e);
        c.save();
        const g = c.createRadialGradient(100, sy, 0, 100, sy, 37);
        g.addColorStop(0, '#fffdf0');
        g.addColorStop(0.7, '#ffeeb4');
        g.addColorStop(1, '#ffcf80');
        c.fillStyle = g;
        c.beginPath();
        c.arc(100, sy, 37, 0, TAU);
        c.fill();
        c.restore();
        brume(c, X, '226,190,176', 30, 95, 0.34, t * 2.2);
        for (let i = 0; i < 7; i++) {
          const u = mo(t * en(i, 1, 6, 11) + en(i, 2, 0, 260), 260) - 30,
            y = en(i, 3, 34, 104) + 4 * Math.sin(t * 0.8 + i),
            k = en(i, 4, 0.45, 0.85),
            w = Math.sin(t * en(i, 5, 7, 10) + i * 2) * 3.2;
          c.save();
          c.translate(u, y);
          c.scale(k, k);
          c.strokeStyle = '#5a4650';
          c.lineWidth = 1.7;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-9, -w);
          c.quadraticCurveTo(-4, -3 - w * 0.5, 0, 1);
          c.quadraticCurveTo(4, -3 - w * 0.5, 9, -w);
          c.stroke();
          c.restore();
        }
        im(c, M, [0, 168.25, 200, 430]);
        // guirlande au vent
        c.strokeStyle = '#2a1a12';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(22, 262);
        c.lineTo(22, 120);
        c.moveTo(178, 262);
        c.lineTo(178, 120);
        c.stroke();
        const fl = 36 + 2.5 * Math.sin(t * 1.3);
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(22, 122);
        c.quadraticCurveTo(100 + 3 * Math.sin(t * 0.9), 122 + fl, 178, 122);
        c.stroke();
        for (let i = 0; i < 9; i++) {
          const u = (i + 0.7) / 9.4,
            x = 22 + 156 * u + 1.5 * Math.sin(t * 0.9) * 4 * u * (1 - u),
            y = 122 + 2 * fl * u * (1 - u),
            q = 0.24 * Math.sin(t * 3.1 - i * 0.8);
          c.save();
          c.translate(x, y - 0.8);
          c.transform(1, 0, q, 1, 0, 0);
          c.fillStyle = ['#c8302c', '#f0b840', '#2a7a8a'][i % 3];
          c.beginPath();
          c.moveTo(-6, 0);
          c.lineTo(6, 0);
          c.lineTo(0, 13 + Math.sin(t * 3.1 - i * 0.8));
          c.fill();
          c.restore();
        }
        // la foule, et parfois une ola
        const [, oU] = hasard(t, 252, 8, 11, 21),
          olaA = x => {
            if (oU < 0 || oU > 2.6) return 0;
            const q = ((oU / 2.2) * 250 - 25 - x) / 24;
            return Math.abs(q) < 1 ? Math.pow(Math.cos((q * Math.PI) / 2), 2) : 0;
          };
        for (let i = 0; i < 11; i++) {
          const x = -2 + (204 * (i + en(i, 7, -0.2, 0.2))) / 10;
          gens(c, x, 280 + en(i, 8, -2, 3), en(i, 9, 0.8, 0.98), '#2a1a14', ha(i, 10) < 0.45, t, i, joie, olaA(x));
        }
        for (const [i, x] of [
          [0, 34],
          [1, 168],
        ]) {
          const s = Math.abs(Math.sin(t * 2.9 + i * 2)) * 5 * joie;
          c.save();
          c.translate(x, 250 - s);
          c.rotate(0.07 * Math.sin(t * 2.9 + i));
          trait(c, 'M0 48V0M-6 10V-6M6 10V-6M-6 10H6', '#120b08', 2.2);
          c.restore();
        }
        for (let i = 0; i < 8; i++) {
          const j = i + 20,
            [hn, u] = hasard(t, 260 + i, 1.6 + ha(i, 14) * 2.5, 3.5, 12),
            v = hn >= 0 && ha(i, 13) < 0.7 && u < 1.3,
            x = -2 + (204 * (i + en(j, 7, -0.2, 0.2))) / 7,
            y = 304 + en(j, 8, -2, 3),
            k = en(j, 9, 1.15, 1.38);
          gens(c, x, y, k, '#120b08', !v && ha(i, 13) < 0.7, t, j, joie, olaA(x));
          if (v) {
            const z = u / 1.3,
              hy = y - 37 * k - 150 * z * (1 - z);
            en_(c, x + en(i, 15, -9, 9) * z, hy + 37 * k, 0, k, c => {
              c.translate(0, -37);
              c.rotate(TAU * z * (hn % 2 ? 1 : -1));
              c.translate(0, 37);
              c.fillStyle = '#120b08';
              c.fill(P(CHAP));
            });
          }
        }
        // confettis : deux salves, puis une pluie
        const CO = ['#c8302c', '#f0b840', '#2a7a8a', '#f4ead0', '#d86a9a'],
          con = (x, y, r, i, a) => {
            if (a <= 0) return;
            c.save();
            c.globalAlpha = a;
            c.translate(x, y);
            c.rotate(r);
            c.scale(1, Math.cos(t * en(i, 20, 4, 9) + i));
            c.fillStyle = CO[i % 5];
            c.fillRect(-1.8, -1.1, 3.6, 2.2);
            c.restore();
          };
        for (let i = 0; i < 110; i++) {
          const v = en(i, 21, 9, 19),
            y = mo(en(i, 22, 0, 330) + t * v, 330) - 14;
          con(
            mo(en(i, 23, 0, 214) + 7 * Math.sin(t * 0.9 + i), 214) - 7,
            y,
            t * en(i, 24, -2, 2) + i,
            i,
            0.92 * ph(t, 1.5 + ha(i, 25) * 2, 2.3 + ha(i, 25) * 2) * (1 - ph(y, 270, 312)),
          );
        }
        // salves : à l'arrivée, puis de temps en temps, d'un côté, de l'autre ou des deux
        const [sn, sU] = hasard(t, 250, 1.25, 6.5, 14);
        if (sn >= 0 && sU < 4)
          for (let i = 0; i < 70; i++) {
            const m = i % 2 ? 1 : -1,
              cote = sn ? ha(sn, 253) : 1;
            if (sn && ((cote < 0.3 && m < 0) || (cote > 0.7 && cote < 1 && m > 0))) continue;
            const j = i + sn * 70,
              u = sU - ha(j, 31) * 0.18;
            if (u < 0 || u > 3.4) continue;
            const vx = en(j, 32, 26, 96),
              vy = en(j, 33, 150, 265),
              f = 1 - Math.exp(-u * 1.5);
            con(
              (m > 0 ? 14 : 186) + ((m * vx * f) / 1.5) * 1.2,
              262 - (vy * f) / 1.5 + 11 * u * u,
              u * en(j, 34, -6, 6),
              j,
              1 - ph(u, 2.3, 3.4),
            );
          }
        // feux d'artifice dans le ciel du matin
        for (const k of [0, 1]) {
          const [n, u] = hasard(t, 255 + k, 4.2 + k * 3.3, 4, 10);
          if (n < 0 || u > 2.5) continue;
          const x = en(n, 257 + k, 28, 172),
            y = en(n, 259 + k, 30, 96),
            rgb = ['236,150,20', '214,40,50', '20,128,150', '214,60,130'][(n + k * 2) % 4];
          if (u < 0.6) {
            const q = u / 0.6;
            halo(c, x, 250 - (250 - y) * dou(q), 5, '255,236,190', 0.9);
            c.strokeStyle = 'rgba(255,236,190,.5)';
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(x, 250 - (250 - y) * dou(q));
            c.lineTo(x, 250 - (250 - y) * dou(q) + 14 * (1 - q));
            c.stroke();
            continue;
          }
          const v = u - 0.6;
          halo(c, x, y, 46, rgb, 0.75 * Math.exp(-v * 5));
          c.save();
          for (let i = 0; i < 34; i++) {
            const an = (i * TAU) / 34 + n,
              R = en(i + n * 40, 262, 0.72, 1.05) * 30 * (1 - Math.exp(-v * 3)),
              o = (1 - ph(v, 0.5, 1.85)) * (0.6 + 0.4 * Math.sin(t * 22 + i * 3)),
              X = x + Math.cos(an) * R,
              Y = y + Math.sin(an) * R + 7 * v * v;
            if (o <= 0) continue;
            c.strokeStyle = `rgba(${rgb},${0.95 * o})`;
            c.lineWidth = 1.5;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(X, Y);
            c.lineTo(X - Math.cos(an) * R * 0.17, Y - Math.sin(an) * R * 0.17);
            c.stroke();
            if (i % 2) {
              c.fillStyle = `rgba(255,246,214,${0.9 * o})`;
              c.beginPath();
              c.arc(x + Math.cos(an) * R * 0.55, y + Math.sin(an) * R * 0.55 + 4 * v * v, 0.7, 0, TAU);
              c.fill();
            }
          }
          c.restore();
        }
        bas(c, '12,8,6', 290);
      },
    },
    // ---- Les loups-garous : la lune de sang monte, la meute hurle
    loups: {
      im: ['xb_loups', 'xl_loups', 'xf_loups', 'xm_loups', 'xx_brume'],
      f(c, t, [B, L, F, M, X]) {
        const e = dou(ph(t, 0, 2.3)),
          oy = 86 * (1 - e),
          [cn, cu] = hasard(t, 201, 2, 10.5, 17),
          cri = j => {
            const re = cn > 0 ? 0.45 + 0.05 * Math.sin(t * 0.7 + j * 2) : 0;
            if (cn < 0) return [0, -1];
            const seul = [0, 1, 2].every(q => ha(cn, 220 + q) >= 0.72);
            if (cn > 0 && !(ha(cn, 220 + j) < 0.72 || (seul && j === cn % 3))) return [re, -1];
            const z = cu - (cn ? en(cn, 210 + j, 0, 2.4) : [0, 1.5, 1.9][j]),
              L = 3.6 + (cn ? en(cn, 215 + j, -0.6, 1.4) : 0);
            if (z < 0) return [re, -1];
            return [
              z < 0.75
                ? re + (1 - re) * lis(z / 0.75)
                : z < L
                  ? 1 + 0.018 * Math.sin(z * 26)
                  : 1 - (0.55 + 0.05 - 0.05 * Math.sin(t * 0.7 + j * 2) - 0.05) * lis(ph(z, L, L + 1.1)),
              z < L + 0.4 ? z - 0.75 : -1,
            ];
          },
          [r1, z1] = cri(0),
          [r2, z2] = cri(1),
          [r3, z3] = cri(2),
          tr = z1 > 0 && z1 < 1.2 ? (1 - z1 / 1.2) * 0.7 : 0;
        c.save();
        c.translate(tr * Math.sin(t * 71), tr * Math.cos(t * 63));
        const zo = 1.05 - 0.05 * lis(ph(t, 0, 3));
        c.translate(100, 200);
        c.scale(zo, zo);
        c.translate(-100, -200);
        im(c, B, [0, 0, 200, 430]);
        const pu = 1 + 0.1 * Math.sin(t * 1.2) + (z1 > 0 && z1 < 2.8 ? 0.22 * Math.sin((Math.PI * z1) / 2.8) : 0);
        halo(c, 100, 130 + oy, 170, '255,96,48', 0.62 * e * pu);
        c.save();
        c.translate(0, oy);
        im(c, L, [31.25, 61.25, 168.75, 198.75]);
        c.restore();
        halo(c, 100, 130 + oy, 80, '255,150,90', 0.16 * pu);
        // une nuée de chauves-souris passe devant la lune
        {
          const [n, u] = hasard(t, 230, 7.5, 12, 24);
          if (n >= 0 && u < 5.5) {
            const m = ha(n, 231) < 0.5 ? -1 : 1,
              y0 = en(n, 232, 84, 150);
            for (let i = 0; i < 11; i++) {
              const j = i + n * 11,
                q = u / en(j, 233, 3.7, 5.2) - i * 0.018;
              if (q < 0 || q > 1) continue;
              const x = 100 + m * (-128 + 256 * q),
                y = y0 + en(j, 234, -24, 24) - 26 * Math.sin(Math.PI * q) + 4 * Math.sin(t * 5 + j),
                k = en(j, 235, 0.34, 0.72);
              en_(
                c,
                x,
                y,
                0.12 * Math.sin(t * 4 + j),
                k,
                c => {
                  c.fillStyle = '#0a0305';
                  c.fill(P('M-10-3Q-5-6 0-1 5-6 10-3 5-2.500 1.500 1.500L0 4-1.500 1.500Q-5-2.500-10-3Z'));
                },
                k * (0.35 + 0.85 * Math.abs(Math.sin(t * en(j, 236, 9, 13) + j))),
              );
            }
          }
        }
        brume(c, X, '14,4,6', 6, 120, 0.72, t * 4.2);
        brume(c, X, '14,4,6', 84, 74, 0.5, -t * 3 + 70);
        c.save();
        c.translate(0, oy * 0.08);
        im(c, F, [0, 169.25, 200, 430]);
        c.restore();
        brume(c, X, '200,74,48', 168, 70, 0.4, t * 5);
        im(c, M, [0, 116.5, 200, 430]);
        loup(c, 40, 240, 1.75, 1, '#0a0305', r2, t, 1);
        loup(c, 162, 244, 1.75, -1, '#0a0305', r3, t, 2);
        loup(c, 96, 188, 2.7, 1, '#0a0305', r1, t, 0);
        if (z1 > 0) ondes(c, 96 + 8.5 * 2.7, 188 - 25 * 2.7, 1, mo(z1, 1.5), 4, '255,196,150');
        if (z2 > 0) ondes(c, 40 + 8.5 * 1.75, 240 - 25 * 1.75, 1, mo(z2, 1.5) * 0.9, 3, '255,170,120');
        if (z3 > 0) ondes(c, 162 - 8.5 * 1.75, 244 - 25 * 1.75, -1, mo(z3, 1.5) * 0.9, 3, '255,170,120');
        brume(c, X, '60,14,12', 262, 80, 0.42, -t * 4);
        [
          [100, 312, 1.5],
          [24, 306, 1.3],
          [176, 306, 1.3],
          [72, 290, 1],
          [128, 294, 1.15],
          [50, 326, 1],
          [152, 328, 1],
        ].forEach((a, i) => yeux(c, ...a, t, i, 0.7 + i * 0.21));
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 64; i++) {
          const v = en(i, 41, 9, 24),
            y = 318 - mo(en(i, 42, 0, 220) + t * v, 220),
            a = Math.sin(Math.PI * br((318 - y) / 220)) * (0.55 + 0.45 * Math.sin(t * en(i, 43, 3, 8) + i));
          if (a <= 0) continue;
          c.globalAlpha = a * ph(t, 0.4, 1.6);
          c.fillStyle = '#ff9a4a';
          c.beginPath();
          c.arc(mo(en(i, 44, 0, 210) + 9 * Math.sin(t * 0.7 + i) + t * 3, 210) - 5, y, en(i, 45, 0.35, 1), 0, TAU);
          c.fill();
        }
        c.restore();
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        bas(c, '8,3,4', 292);
      },
    },
    // ---- L'Ange : elle s'élève des nuages, déploie ses ailes noires
    ange: {
      im: ['xb_ange', 'xa_ange', 'xc_ange', 'xn_ange', 'xm_ange'],
      f(c, t, [B, A, C, N, M]) {
        const e = dou(ph(t, 0.1, 2)),
          oy0 = 74 * (1 - e) + 2.6 * Math.sin((t - 2) * 1.95) * ph(t, 2, 3),
          o = reb(ph(t, 1.25, 2.15)),
          bat = Math.sin((t - 2.15) * 1.95 + 0.7) * ph(t, 2.15, 3.2),
          th0 = (1 - o) * 0.98 + bat * 0.115,
          sx = 0.52 + 0.48 * o - 0.035 * (1 + bat) * ph(t, 2.15, 3),
          [gn, gu] = hasard(t, 270, 7, 8, 16),
          ga =
            gn >= 0 && gu < 2.2
              ? Math.sin(Math.PI * ph(gu, 0, 0.55)) * -0.16 + Math.sin(Math.PI * ph(gu, 0.45, 1.3)) * 0.52
              : 0,
          el = gn >= 0 ? -9 * Math.sin(Math.PI * ph(gu, 0.55, 2.7)) : 0,
          fl =
            (t > 1.3 ? Math.exp(-(t - 1.3) * 1.7) * ph(t, 1.3, 1.55) : 0) +
            (gn >= 0 && gu > 0.8 ? 0.42 * Math.exp(-(gu - 0.8) * 2) * ph(gu, 0.8, 0.95) : 0);
        const th = th0 + ga,
          oy = oy0 + el;
        im(c, B, [0, 0, 200, 430]);
        filante(c, t, 275, 6, 9, 21, 14, 70);
        c.fillStyle = `rgba(3,5,12,${0.55 * (1 - e)})`;
        c.fillRect(-20, -20, 240, 470);
        for (let i = 0; i < 26; i++) {
          const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * en(i, 51, 0.8, 2.4) + i * 4));
          c.globalAlpha = a * 0.9;
          c.fillStyle = '#f4ead0';
          c.beginPath();
          c.arc(en(i, 52, 2, 198), en(i, 53, 4, 120), en(i, 54, 0.35, 0.9), 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
        rayons(c, 100, 157 + oy, 24, 335, '255,226,160', (0.2 + 0.04 * Math.sin(t * 1.4)) * o + 0.42 * fl, t * 0.045);
        halo(c, 100, 155 + oy, 165, '255,214,140', 0.3 * o + 0.75 * fl);
        for (let i = 0; i < 9; i++) {
          const T = en(i, 65, 9, 14),
            u = mo(t + T * ha(i, 66), T) / T,
            y = -24 + 330 * u,
            s = Math.sin(t * 1.1 + i * 2.1);
          plume(
            c,
            en(i, 67, 6, 194) + 15 * s,
            y + 3 * Math.cos(t * 2.2 + i),
            0.9 * Math.cos(t * 1.1 + i * 2.1) + 0.4,
            en(i, 68, 0.75, 1.25),
            ph(t, 3, 4.2) * (1 - ph(u, 0.8, 0.96)),
            '#10121a',
            '#8a9ab8',
          );
        }
        for (const m of [-1, 1]) {
          c.save();
          c.translate(100, oy);
          c.scale(m, 1);
          c.translate(6, 189.4);
          c.rotate(th);
          c.scale(sx, 1);
          c.translate(-106, -189.4);
          im(c, A, [100, 88, 186.25, 219]);
          c.restore();
        }
        c.save();
        c.translate(0, oy);
        im(c, C, [44.75, 129.75, 155.25, 288.75]);
        const h = 0.8 + 0.2 * Math.sin(t * 2.3);
        halo(c, 100, 156, 40, '255,206,96', 0.55 * h * ph(t, 0.7, 1.5) + 0.6 * fl);
        c.strokeStyle = '#ffd872';
        c.lineWidth = 3.2;
        c.beginPath();
        c.ellipse(100, 156 - 1.2 * Math.sin(t * 1.95), 19, 5, 0, 0, TAU);
        c.stroke();
        c.strokeStyle = 'rgba(255,250,225,.85)';
        c.lineWidth = 1.1;
        c.beginPath();
        const q = t * 1.6;
        c.ellipse(100, 156 - 1.2 * Math.sin(t * 1.95), 19, 5, 0, q, q + 1.1);
        c.stroke();
        c.restore();
        c.save();
        c.translate(5 * Math.sin(t * 0.32), 0);
        im(c, N, [-12, 233, 212, 322]);
        c.restore();
        c.save();
        c.translate(-7 * Math.sin(t * 0.25 + 1), 1.5 * Math.sin(t * 0.5));
        im(c, M, [-14, 255, 214, 358]);
        c.restore();
        // plumes : une gerbe à l'ouverture des ailes et à chaque grand battement, puis elles tombent en se balançant
        if (gn >= 0)
          for (let i = 0; i < 11; i++) {
            const j = i + 100 + gn * 11,
              m = i % 2 ? 1 : -1,
              u = gu - 0.75 - ha(j, 61) * 0.2;
            if (u < 0 || u > 4.6) continue;
            const f = 1 - Math.exp(-u * 1.9),
              an = en(j, 62, -0.3, 1.05),
              R = en(j, 63, 54, 112);
            plume(
              c,
              100 + m * (26 + Math.cos(an) * R * f) + 5 * Math.sin(u * 2 + j),
              174 - Math.sin(an) * R * f + 15 * u + 3 * u * u,
              m * (an + 0.6) + Math.sin(u * 2.2 + j) * 0.7,
              en(j, 64, 0.5, 0.95),
              1 - ph(u, 3.2, 4.6),
              '#10121a',
              '#8a9ab8',
            );
          }
        for (let i = 0; i < 20; i++) {
          const m = i % 2 ? 1 : -1,
            u = t - 1.5 - ha(i, 61) * 0.25;
          if (u < 0 || u > 4.6) continue;
          const f = 1 - Math.exp(-u * 1.9),
            an = en(i, 62, -0.2, 1.15),
            R = en(i, 63, 60, 128);
          plume(
            c,
            100 + m * (24 + Math.cos(an) * R * f) + 5 * Math.sin(u * 2 + i),
            176 - Math.sin(an) * R * f + 15 * u + 3 * u * u,
            m * (an + 0.6) + Math.sin(u * 2.2 + i) * 0.7,
            en(i, 64, 0.55, 1.05),
            1 - ph(u, 3.2, 4.6),
            '#10121a',
            '#8a9ab8',
          );
        }
        bas(c, '8,13,21', 294);
      },
    },
    // ---- Le Loup-Garou Blanc : une bourrasque passe, il hurle sous l'aurore
    lgb: {
      im: ['xb_lgb', 'xl_lgb', 'xf_lgb', 'xm_lgb', 'xp_lgb', 'xx_brume'],
      f(c, t, [B, L, F, M, A, X]) {
        const e = lis(ph(t, 0.2, 2.2)),
          [hn, z] = hasard(t, 240, 2.3, 10, 18),
          re = hn > 0 ? 0.45 : 0,
          HL = 3.9 + (hn > 0 ? en(hn, 242, -0.8, 1.3) : 0),
          r =
            hn < 0
              ? 0
              : z < 0.8
                ? re + (1 - re) * lis(z / 0.8)
                : z < HL
                  ? 1 + 0.016 * Math.sin(z * 24)
                  : 1 - (0.55 - 0.05 * Math.sin(t * 0.8) * ph(z, HL + 1.1, HL + 2)) * lis(ph(z, HL, HL + 1.1)),
          v = lis(ph(t, 0.5, 1.7));
        im(c, B, [0, 0, 200, 430]);
        for (let i = 0; i < 70; i++) {
          c.globalAlpha = (0.3 + 0.7 * Math.max(0, Math.sin(t * en(i, 51, 0.7, 2.2) + i * 5))) * 0.9 * e;
          c.fillStyle = '#eef6ff';
          c.beginPath();
          c.arc(en(i, 52, 1, 199), en(i, 53, 3, 128), en(i, 54, 0.3, 0.85), 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
        // aurore : des voiles de lumière qui ondulent
        const voile = (rgb, y0, h, a, v1, k) => {
            const q = cache('v' + rgb, () => {
              const q = toile(8, 128),
                g = q.getContext('2d'),
                l = g.createLinearGradient(0, 0, 0, 128);
              l.addColorStop(0, `rgba(${rgb},0)`);
              l.addColorStop(0.62, `rgba(${rgb},.62)`);
              l.addColorStop(0.86, `rgba(${rgb},.9)`);
              l.addColorStop(1, `rgba(${rgb},0)`);
              g.fillStyle = l;
              g.fillRect(0, 0, 8, 128);
              return q;
            });
            c.save();
            c.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 72; i++) {
              const x = -4 + i * 2.95,
                s = x * 0.034 * k,
                y = y0 + 15 * Math.sin(s + t * v1) + 8 * Math.sin(s * 2.3 - t * v1 * 1.5 + k),
                H = h * (0.72 + 0.28 * Math.sin(s * 3.1 + t * v1 * 2.2)),
                I = 0.38 + 0.32 * Math.sin(s * 1.9 - t * v1 * 1.2) + 0.22 * Math.sin(x * 0.42 + t * 1.3 * k);
              if (I <= 0.02) continue;
              c.globalAlpha = Math.min(1, I) * a * e;
              c.drawImage(q, x, y - H, 3.6, H);
            }
            c.restore();
          },
          cr = z > 0 && z < HL ? Math.sin((Math.PI * z) / HL) : 0,
          vie = k => 0.78 + 0.3 * Math.sin(t * 0.13 * k + k) + 0.16 * Math.sin(t * 0.31 + k * 2);
        filante(c, t, 245, 6, 8, 20, 10, 60);
        voile('70,120,255', 104, 78, 0.4 * vie(1) + 0.12 * cr, 0.33, 1.3);
        voile('48,232,190', 122, 74, 0.52 * vie(1.7) + 0.2 * cr, 0.42, 1);
        voile('150,110,255', 86, 58, 0.24 * vie(2.3) + 0.1 * cr, 0.27, 1.8);
        halo(c, 52, 96, 118, '220,240,255', (0.5 + 0.06 * Math.sin(t * 1.1)) * e);
        im(c, L, [17.25, 61.25, 86.75, 130.75]);
        im(c, F, [0, 179.5, 200, 430]);
        brume(c, X, '190,220,238', 178, 66, 0.42, t * 4);
        im(c, M, [0, 235.25, 200, 430]);
        halo(c, 112, 176, 88, '150,214,255', (0.34 + 0.14 * cr) * v); // dessiné à part, puis éclairé d'un seul tenant
        {
          const T = c.getTransform(),
            k = T.a,
            q = cache('lb', () => toile(8, 8)),
            w = Math.ceil(138 * k),
            h = Math.ceil(172 * k),
            z = q.getContext('2d');
          if (q.width !== w || q.height !== h) {
            q.width = w;
            q.height = h;
          } else {
            z.setTransform(1, 0, 0, 1, 0, 0);
            z.clearRect(0, 0, w, h);
          }
          z.globalCompositeOperation = 'source-over';
          z.setTransform(k, 0, 0, k, -28 * k, -90 * k);
          loup(z, 106, 200, 3.5, 1, '#eaf3fa', r, t, 0);
          z.globalCompositeOperation = 'source-atop';
          let g = z.createLinearGradient(0, 104, 0, 252);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.35, '#eef6fc');
          g.addColorStop(1, '#9fbfd6');
          z.fillStyle = g;
          z.fillRect(20, 80, 160, 200);
          g = z.createLinearGradient(66, 0, 150, 0);
          g.addColorStop(0, 'rgba(74,126,168,.34)');
          g.addColorStop(0.5, 'rgba(74,126,168,0)');
          g.addColorStop(1, 'rgba(255,255,255,.22)');
          z.fillStyle = g;
          z.fillRect(20, 80, 160, 200);
          c.save();
          c.globalAlpha = v;
          c.drawImage(q, 28, 90, w / k, h / k);
          c.restore();
        }
        // sa buée, puis les ondes de son hurlement
        if (z > 0.6 && z < HL + 0.7) {
          for (let i = 0; i < 16; i++) {
            const b = (z - 0.7) / 1.9 - i * 0.115;
            if (b <= 0 || b >= 1) continue;
            halo(
              c,
              138 + b * en(i, 71, 8, 34) + 3 * Math.sin(b * 6 + i),
              112 - b * en(i, 72, 16, 46),
              8 + b * 20,
              '232,245,255',
              0.52 * Math.sin(Math.PI * b),
              'source-over',
            );
          }
          if (z < HL) ondes(c, 138, 112, 1, mo(z - 0.75, 1.5), 4, '210,238,255');
        }
        [
          [60, 292, 1],
          [150, 294, 1],
        ].forEach((a, i) => yeux(c, ...a, t, i + 3, 2.1 + i * 0.35, '74,192,255', '#d8f4ff'));
        im(c, A, [0, 210.5, 200, 353]);
        const neige = (n, k0, k1, v0, v1, a, de) => {
          c.fillStyle = '#eef6fc';
          for (let i = 0; i < n; i++) {
            const j = i + de,
              vy = en(j, 73, v0, v1),
              y = mo(en(j, 74, 0, 350) + t * vy, 350) - 10,
              x =
                mo(
                  en(j, 75, 0, 212) +
                    t * en(j, 76, 3, 10) +
                    8 * Math.sin(t * 0.8 + j) +
                    (1 - ph(t, 0.6, 2.4)) * t * 150,
                  212,
                ) - 6;
            c.globalAlpha = a * en(j, 77, 0.5, 1);
            c.beginPath();
            c.arc(x, y, en(j, 78, k0, k1), 0, TAU);
            c.fill();
          }
          c.globalAlpha = 1;
        };
        neige(80, 0.35, 0.8, 11, 20, 0.75, 0);
        neige(34, 0.9, 1.7, 24, 38, 0.85, 100);
        // la bourrasque du début, puis d'autres, plus légères
        {
          const [n, q] = hasard(t, 247, 9.5, 13, 27);
          if (n >= 0 && q < 4.6) {
            const a = Math.sin((Math.PI * q) / 4.6) * en(n, 248, 0.32, 0.62);
            brume(c, X, '224,238,248', en(n, 249, 40, 130), 190, a, q * 150);
            brume(c, X, '238,246,252', 170, 170, a * 0.8, q * 205 + 70);
          }
        }
        const w = 1 - ph(t, 0.9, 2.4);
        if (w > 0) {
          brume(c, X, '224,238,248', -30, 230, 0.95 * w, t * 190);
          brume(c, X, '238,246,252', 110, 220, 0.95 * w, t * 260 + 60);
        }
        bas(c, '6,12,20', 288);
      },
    },
    // ---- Les amoureux : ils se rejoignent, la lune se met à battre
    amoureux: {
      im: ['xb_amoureux', 'xm_amoureux', 'xx_brume'],
      f(c, t, [B, M, X]) {
        const e = lis(ph(t, 0.1, 1.7)),
          a = lis(ph(t, 0.35, 2.15)),
          ma = 1 - ph(t, 1.9, 2.25),
          T0 = 2.25,
          u = t - T0,
          b = u < 0 ? 0 : mo(u, 1.5),
          pou = x => (x > 0 && x < 0.42 ? Math.sin((Math.PI * x) / 0.42) : 0),
          bt = u < 0 ? 0 : pou(b) + 0.55 * pou(b - 0.3),
          C = 'M0 9Q-11 1-10-5-8-11-3-9-1-8 0-5 1-8 3-9 8-11 10-5 11 1 0 9Z',
          sol = x => 230 + Math.pow((x - 100) / 100, 2) * 37;
        im(c, B, [0, 0, 200, 430]);
        for (let i = 0; i < 54; i++) {
          c.globalAlpha = (0.3 + 0.7 * Math.max(0, Math.sin(t * en(i, 51, 0.7, 2.2) + i * 5))) * 0.9;
          c.fillStyle = '#ffe8e4';
          c.beginPath();
          c.arc(en(i, 52, 1, 199), en(i, 53, 3, 122), en(i, 54, 0.3, 0.9), 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
        filante(c, t, 285, 5, 8, 21, 12, 70);
        halo(c, 100, 142, 165, '255,150,150', (0.42 + 0.3 * bt) * e);
        if (u > 0)
          for (const d of [0, 0.75]) {
            if (u < d || mo(u - d, 3) > 1.7) continue;
            const w = mo(u - d, 3) / 1.7;
            c.save();
            c.translate(100, 138);
            const k = 6.7 + w * 6;
            c.scale(k, k);
            c.globalAlpha = 0.42 * (1 - w);
            trait(c, C, '#ffc4bc', (1.5 / k) * (1 + w));
            c.restore();
          }
        c.save();
        c.translate(100, 138 + 16 * (1 - e));
        const k = 6.6 * (0.92 + 0.08 * e) * (1 + 0.045 * bt);
        c.scale(k, k);
        c.globalAlpha = 0.25 + 0.75 * e;
        const g = c.createRadialGradient(-1.7, -3, 0, -1.7, -3, 14);
        g.addColorStop(0, '#fff0ea');
        g.addColorStop(0.6, '#ffc4bc');
        g.addColorStop(1, '#e07a8a');
        c.fillStyle = g;
        c.fill(P(C));
        c.restore();
        c.globalAlpha = 1;
        brume(c, X, '40,18,40', 4, 110, 0.42, t * 3);
        brume(c, X, '255,190,186', 150, 64, 0.2, -t * 3.4);
        im(c, M, [0, 170.25, 200, 430]);
        // les deux silhouettes marchent l'une vers l'autre, puis se penchent
        const pe = lis(ph(t, 2.3, 3.2)) * (0.86 + 0.16 * Math.sin(t * 0.37) + 0.1 * Math.sin(t * 0.83)),
          N = '#14080e',
          pas = t * 9.5;
        {
          const x = 30 + 56 * a,
            y = sol(x) + 1;
          en_(
            c,
            x,
            y - Math.abs(Math.sin(pas)) * 1.7 * ma,
            0.045 * Math.sin(pas) * ma + 0.05 * pe + 0.012 * Math.sin(t * 1.2) * pe,
            1.9,
            c => {
              c.fillStyle = N;
              c.save();
              c.fill(P('M-4-30Q-6-22-5-13L5-13Q6-22 4-30Z'));
              for (const m of [-1, 1]) {
                c.save();
                c.translate(m * 2.6, -13);
                c.rotate(m * 0.3 * Math.sin(pas) * ma);
                c.fill(P('M-2.600-1H2.600L2.200 13H-2.300Z'));
                c.restore();
              }
              c.restore();
              c.save();
              c.translate(0, -30);
              c.rotate(0.1 * pe);
              c.translate(0, 30);
              c.beginPath();
              c.arc(0, -34.5, 4, 0, TAU);
              c.fill();
              c.fill(P(CHAP));
              c.restore();
              c.save();
              c.translate(4, -28);
              c.rotate(-0.35 * (1 - ph(t, 1.9, 2.3)) + 0.0);
              trait(c, 'M0 0L4.600 10.300', N, 2.5);
              c.restore();
            },
          );
        }
        {
          const x = 170 - 57 * a,
            y = sol(x) + 1;
          en_(
            c,
            x,
            y - Math.abs(Math.sin(pas + 1)) * 1.5 * ma,
            0.04 * Math.sin(pas + 1) * ma - 0.055 * pe - 0.012 * Math.sin(t * 1.2) * pe,
            1.8,
            c => {
              c.fillStyle = N;
              c.fill(P('M-3.500-30Q-6-22-5-16L-9 0H9L5-16Q6-22 3.500-30Z'));
              c.save();
              c.translate(0, -30);
              c.rotate(-0.13 * pe);
              c.translate(0, 30);
              c.beginPath();
              c.arc(0, -34.5, 4, 0, TAU);
              c.fill();
              c.fill(P('M-4.500-36Q-5-40 0-40 5-40 4.500-36L6-27H3L3.500-34H-3.500L-3-27H-6Z'));
              c.restore();
              c.save();
              c.translate(-4, -28);
              c.rotate(0.35 * (1 - ph(t, 1.9, 2.3)));
              trait(c, 'M0 0L-3.200 11.200', N, 2.5);
              c.restore();
            },
          );
        }
        // pétales, et petits cœurs qui s'envolent
        const PE = ['#e8405a', '#ff8a9a', '#ffd0d0'];
        const pet = (x, y, r, i, o, k = 1) => {
          if (o <= 0) return;
          c.save();
          c.globalAlpha = o;
          c.translate(x, y);
          c.rotate(r);
          c.scale(k, k * (0.35 + 0.65 * Math.abs(Math.cos(t * en(i, 81, 1.2, 3) + i))));
          c.fillStyle = PE[i % 3];
          c.beginPath();
          c.ellipse(0, 0, 2.7, 1.6, 0, 0, TAU);
          c.fill();
          c.restore();
        };
        for (let i = 0; i < 64; i++) {
          const v = en(i, 82, 9, 19),
            y = mo(en(i, 83, 0, 322) + t * v, 322) - 10;
          pet(
            mo(en(i, 84, 0, 216) + 13 * Math.sin(t * 0.7 + i) + t * 3, 216) - 8,
            y,
            t * en(i, 85, -1.2, 1.2) + i,
            i,
            0.88 * ph(t, 1.2 + ha(i, 86) * 2, 2.2 + ha(i, 86) * 2) * (1 - ph(y, 262, 306)),
            en(i, 87, 0.7, 1.25),
          );
        }
        // les pétales jaillissent quand ils se rejoignent, puis de temps en temps
        {
          const [n, q] = hasard(t, 280, T0, 8.5, 17);
          if (n >= 0 && q < 4)
            for (let i = 0; i < (n ? 26 : 44); i++) {
              const j = i + n * 44,
                w = q - ha(j, 88) * 0.15;
              if (w < 0 || w > 3.6) continue;
              const an = en(j, 89, -Math.PI, 0),
                f = 1 - Math.exp(-w * 1.6),
                R = en(j, 90, 40, 120);
              pet(
                100 + Math.cos(an) * R * f,
                176 + Math.sin(an) * R * f + 10 * w + 2.5 * w * w,
                w * en(j, 85, -4, 4),
                j,
                1 - ph(w, 2.3, 3.6),
                1.15,
              );
            }
        }
        if (u > 0)
          for (let i = 0; i < 7; i++) {
            const D = 4.2,
              w = u - i * 0.6;
            if (w < 0) continue;
            const q = mo(w, D) / D;
            c.save();
            const N_ = i + 7 * Math.floor(w / D);
            c.translate(
              100 + en(N_, 91, -13, 13) + en(N_, 92, 5, 22) * q * Math.sin(q * 5 + N_ * 2) + 4 * Math.sin(q * 5 + i),
              166 - 112 * q,
            );
            const z = (0.2 + 0.42 * q) * en(N_, 93, 0.7, 1.25);
            c.scale(z, z);
            c.rotate(0.25 * Math.sin(q * 7 + i));
            c.globalAlpha = 0.9 * Math.sin(Math.PI * Math.min(1, q * 1.08));
            c.fillStyle = i % 2 ? '#ff6a80' : '#e8304e';
            c.fill(P(C));
            c.restore();
          }
        c.globalAlpha = 1;
        bas(c, '12,6,12', 286);
      },
    },
    // ---- Le Joueur de Flûte : la spirale tourne, les notes s'envolent, les rats accourent
    flute: {
      im: ['xb_flute', 'xm_flute', 'xc_flute', 'xx_brume'],
      f(c, t, [B, M, C, X]) {
        const e = dou(ph(t, 0, 1.9)),
          J = lis(ph(t, 1.3, 2.2)),
          bat = Math.sin(t * 3.1),
          [pn, pu] = hasard(t, 291, 8, 10, 19),
          tour = pn < 0 ? 0 : pn + lis(ph(pu, 0, 2.6)),
          saut = pn < 0 || pu > 1.9 ? 0 : Math.abs(Math.sin(Math.PI * ph(pu, 0.1, 1.9) * 2));
        im(c, B, [0, 0, 200, 430]);
        for (let i = 0; i < 46; i++) {
          c.globalAlpha = (0.3 + 0.7 * Math.max(0, Math.sin(t * en(i, 51, 0.7, 2.2) + i * 5))) * 0.9;
          c.fillStyle = '#f0e6ff';
          c.beginPath();
          c.arc(en(i, 52, 1, 199), en(i, 53, 3, 118), en(i, 54, 0.3, 0.85), 0, TAU);
          c.fill();
        }
        c.globalAlpha = 1;
        filante(c, t, 295, 7, 9, 22, 10, 60);
        const oy = 46 * (1 - e);
        halo(c, 100, 140 + oy, 165, '190,140,255', (0.46 + 0.06 * bat * J) * e);
        c.save();
        c.translate(100, 140 + oy);
        const g = c.createRadialGradient(-10, -18, 0, -10, -18, 92);
        g.addColorStop(0, '#fbf4ff');
        g.addColorStop(0.65, '#e4d4fa');
        g.addColorStop(1, '#a088cc');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, 64, 0, TAU);
        c.fill();
        const sp = cache('spi', () => {
          let d = '';
          for (let i = 0; i < 230; i++) {
            const a = i * 0.13,
              r = 3 + i * 0.46;
            d += `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
          }
          return d;
        });
        c.rotate(-t * 0.85 * (0.35 + 0.65 * J) + (1 - J) * 0.6 - tour * TAU);
        const k = 1 + 0.018 * bat * J;
        c.scale(k, k);
        trait(c, sp, 'rgba(138,90,216,.38)', 5.2);
        c.restore();
        brume(c, X, '22,14,44', 10, 104, 0.46, t * 3.2);
        brume(c, X, '180,150,236', 152, 62, 0.24, -t * 3.6);
        im(c, M, [0, 172.25, 200, 430]);
        // le joueur se balance en jouant
        c.save();
        c.translate(100, 242 - 7 * saut);
        c.rotate(0.045 * Math.sin(t * 1.55) * J + (0.03 * Math.sin(t * 0.61) + 0.02 * Math.sin(t * 0.97)) * J);
        c.scale(1, 1 + 0.01 * bat * J);
        c.translate(-100, -242);
        im(c, C, [58.5, 114, 141, 242.75]);
        c.restore();
        // les notes sortent de la flûte et suivent la spirale
        if (J > 0)
          for (let i = 0; i < 13; i++) {
            const D = 6.5,
              w = t - 1.7 - i * 0.5;
            if (w < 0) continue;
            const q = mo(w, D) / D,
              N_ = i + 13 * Math.floor(w / D),
              an = 2.33 + q * en(N_, 97, 4.3, 6.6),
              R = 57 + en(N_, 96, 24, 54) * q,
              x = 100 + Math.cos(an) * R * (1 - 0.12 * q),
              y = 138 + Math.sin(an) * R,
              o = Math.sin(Math.PI * Math.min(1, q * 1.04));
            c.save();
            c.translate(x, y);
            c.rotate(0.28 * Math.sin(t * 2.6 + i));
            const z = 0.7 + 1.05 * q + 0.08 * bat;
            c.scale(z, z);
            c.globalAlpha = 0.95 * o;
            halo(c, -1, 0, 11, '214,170,255', 0.45);
            c.fillStyle = '#f4e6ff';
            c.save();
            c.translate(-3, 4);
            c.rotate(-0.35);
            c.beginPath();
            c.ellipse(0, 0, 2.6, 1.9, 0, 0, TAU);
            c.fill();
            c.restore();
            trait(c, N_ % 3 ? 'M-.7 3.500V-7Q3-6 4.500-2.500' : 'M-.7 3.500V-7', '#f4e6ff', 1.25);
            if (N_ % 3 === 0) {
              c.save();
              c.translate(4.4, 3);
              c.rotate(-0.35);
              c.beginPath();
              c.ellipse(0, 0, 2.5, 1.8, 0, 0, TAU);
              c.fill();
              c.restore();
              trait(c, 'M6.600 2.500V-8L-.7-7', '#f4e6ff', 1.4);
            }
            c.restore();
          }
        // les rats : ils arrivent en courant, puis dansent
        const RAT = 'M-13-2Q-11-6-6-7-6-10-3.500-9.500-2-9-2.500-7Q5-11 10-5 12-2 11 0H-9Q-12-.5-13-2Z';
        [
          [62, 271, 1],
          [140, 271, 1],
          [36, 281, 1.1],
          [164, 282, 1.1],
          [86, 286, 1.2],
          [118, 288, 1.2],
          [14, 296, 1.25],
          [186, 297, 1.25],
          [56, 300, 1.25],
          [146, 302, 1.25],
        ].forEach(([X0, y, k], i) => {
          const g_ = X0 < 100,
            D = 1.3 + ha(i, 95) * 0.7,
            q = dou(ph(t, 1.5 + i * 0.16, 1.5 + i * 0.16 + D)),
            x = X0 + (g_ ? -1 : 1) * (1 - q) * (g_ ? X0 + 34 : 234 - X0),
            co = 1 - ph(q, 0.93, 1),
            h = co > 0 ? Math.abs(Math.sin(t * 15 + i)) * 2.2 * co : Math.abs(Math.sin(t * 3.1 + i * 0.9)) * 1.7;
          if (t < 1.5 + i * 0.16) return;
          c.save();
          c.translate(x, y - h);
          c.scale(g_ ? -k : k, k);
          c.rotate(co > 0 ? 0.09 * Math.sin(t * 15 + i) : 0.1 + 0.07 * Math.sin(t * 3.1 + i * 0.9));
          c.save();
          c.translate(10, -1);
          c.rotate(0.22 * Math.sin(t * (co > 0 ? 12 : 3.1) + i));
          trait(c, 'M0 0Q7 2 10-2T17-4', '#33244e', 1.25);
          c.restore();
          c.fillStyle = '#2b1e44';
          c.fill(P(RAT));
          halo(c, -8.5, -4, 4, '255,90,58', 0.7);
          c.fillStyle = '#ff7a4e';
          c.beginPath();
          c.arc(-8.5, -4, 0.85, 0, TAU);
          c.fill();
          c.restore();
        });
        // un rat pressé traverse la colline de temps en temps
        for (const k of [0, 1]) {
          const [n, u] = hasard(t, 297 + k, 6.5 + k * 4, 6, 15);
          if (n < 0) continue;
          const D = en(n, 299 + k, 2.6, 4.2),
            q = u / D;
          if (q >= 1) continue;
          const m = ha(n, 301 + k) < 0.5 ? -1 : 1,
            x = 100 + m * (-126 + 252 * q),
            y = en(n, 303 + k, 276, 304) + Math.pow((x - 100) / 100, 2) * 9;
          c.save();
          c.translate(x, y - Math.abs(Math.sin(t * 16 + k)) * 2.6);
          c.scale(-m * 1.2, 1.2);
          c.rotate(0.1 * Math.sin(t * 16 + k));
          c.save();
          c.translate(10, -1);
          c.rotate(0.26 * Math.sin(t * 13));
          trait(c, 'M0 0Q7 2 10-2T17-4', '#3a2a58', 1.25);
          c.restore();
          c.fillStyle = '#33244e';
          c.fill(P(RAT));
          halo(c, -8.5, -4, 4, '255,90,58', 0.8);
          c.fillStyle = '#ff7a4e';
          c.beginPath();
          c.arc(-8.5, -4, 0.85, 0, TAU);
          c.fill();
          c.restore();
        }
        brume(c, X, '90,60,150', 262, 70, 0.2, t * 5);
        bas(c, '8,5,16', 294);
      },
    },
    // ---- L'Abominable Sectaire : le cercle se trace, l'œil s'ouvre et regarde autour de lui
    sectaire: {
      im: ['xb_sectaire', 'xx_brume'],
      f(c, t, [B, X]) {
        const M = '#ff5a9a',
          tr = lis(ph(t, 0.2, 1.7)),
          o0 = reb(ph(t, 1.75, 2.35)),
          [bn, bu] = hasard(t, 303, 3.6, 2.2, 7),
          cli = u => (u >= 0 && u < 0.24 ? Math.abs(u / 0.12 - 1) : 1),
          ci = bn < 0 ? 1 : Math.min(cli(bu), ha(bn, 306) < 0.3 ? cli(bu - 0.32) : 1),
          [qn, qu] = hasard(t, 304, 8.5, 11, 21),
          ri = qn < 0 || qu > 3.4 ? 0 : Math.sin((Math.PI * qu) / 3.4),
          o = Math.max(0.015, o0 * ci * (1 + 0.03 * Math.sin(t * 1.7))),
          fl = (t > 1.8 ? Math.exp(-(t - 1.8) * 1.9) : 0) + 0.55 * ri,
          pu = 1 + 0.1 * Math.sin(t * 1.9),
          // son regard passe d'un point à l'autre, sans hâte
          [gn, gu] = hasard(t, 302, 3, 0.9, 3.6),
          re = n => (n < 1 || ha(n, 307) < 0.22 ? [0, 0] : [en(n, 300, -1, 1), en(n, 301, -0.45, 0.8)]),
          f = lis(ph(gu, 0, 0.26)),
          r0 = re(gn - 1),
          r1 = re(gn),
          dx = gn < 0 ? 0 : r0[0] + (r1[0] - r0[0]) * f,
          dy = gn < 0 ? 0 : r0[1] + (r1[1] - r0[1]) * f;
        im(c, B, [0, 0, 200, 430]);
        halo(c, 100, 132, 175, '255,42,122', (0.16 + 0.34 * tr) * pu + 0.4 * fl);
        rayons(c, 100, 132, 16, 275, '255,90,154', 0.17 * tr + 0.4 * fl, t * 0.05);
        c.save();
        c.translate(100, 132);
        c.fillStyle = 'rgba(18,6,14,.86)';
        c.beginPath();
        c.arc(0, 0, 82, 0, TAU);
        c.fill();
        c.shadowColor = M;
        c.shadowBlur = 10 * (0.7 + 0.3 * Math.sin(t * 1.9));
        c.strokeStyle = M;
        c.lineCap = 'round';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + TAU * tr);
        c.stroke();
        c.lineWidth = 1.3;
        c.beginPath();
        c.arc(0, 0, 64, -Math.PI / 2, -Math.PI / 2 - TAU * tr, true);
        c.stroke();
        c.shadowBlur = 0;
        for (let i = 0; i < 24; i++) {
          const a = (i * TAU) / 24 + t * 0.13,
            v = ph(tr, i / 26, i / 26 + 0.12);
          if (v <= 0) continue;
          c.save();
          c.globalAlpha = v * Math.min(1, 0.72 + 0.28 * Math.sin(t * 2.3 - i * 0.8) + 0.5 * ri);
          c.rotate(a);
          c.translate(72, 0);
          c.rotate(Math.PI / 2);
          trait(
            c,
            ['M-2-4V4M-2-1L2-4M-2 2L2-1', 'M0-4V4M-3-1L0-4 3-1', 'M-2-4L2 0-2 4M2-4V4', 'M0-4V4M-3 0H3'][i % 4],
            M,
            1.3,
          );
          c.restore();
        }
        c.save();
        c.rotate(-t * 0.075);
        c.globalAlpha = 0.72 * ph(t, 1, 1.8);
        trait(c, 'M0-64L55.400 32H-55.400ZM0 64L-55.400-32H55.400Z', M, 1.1);
        c.restore();
        // l'œil
        const h = 47 * o,
          oeil = () => {
            c.beginPath();
            c.moveTo(-44, 0);
            c.quadraticCurveTo(0, -h, 44, 0);
            c.quadraticCurveTo(0, h, -44, 0);
          };
        c.globalAlpha = ph(t, 1.2, 1.7);
        oeil();
        c.fillStyle = '#1a0812';
        c.fill();
        c.save();
        oeil();
        c.clip();
        const ix = dx * 13,
          iy = dy * 7;
        halo(c, ix, iy, 36, '255,192,64', 0.85 * o0);
        const g = c.createRadialGradient(ix, iy, 0, ix, iy, 16.5);
        g.addColorStop(0, '#fff6b8');
        g.addColorStop(0.55, '#ffb42a');
        g.addColorStop(1, '#b04c08');
        c.fillStyle = g;
        c.beginPath();
        c.arc(ix, iy, 16.5, 0, TAU);
        c.fill();
        c.save();
        c.translate(ix, iy);
        c.rotate(t * 0.1);
        c.strokeStyle = 'rgba(120,46,4,.45)';
        c.lineWidth = 0.6;
        c.beginPath();
        for (let i = 0; i < 30; i++) {
          const a = (i * TAU) / 30;
          c.moveTo(6 * Math.cos(a), 6 * Math.sin(a));
          c.lineTo(15 * Math.cos(a), 15 * Math.sin(a));
        }
        c.stroke();
        c.restore();
        c.fillStyle = '#1a0812';
        c.beginPath();
        c.ellipse(ix * 1.08, iy * 1.08, 3.6 * (1 + 0.55 * fl) + 0.8 * Math.sin(t * 1.9) * 0.6, 14, 0, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(255,252,235,.85)';
        c.beginPath();
        c.arc(ix - 5, iy - 6, 2.2, 0, TAU);
        c.fill();
        c.restore();
        c.shadowColor = M;
        c.shadowBlur = 8;
        c.strokeStyle = M;
        c.lineWidth = 2.6;
        oeil();
        c.stroke();
        c.shadowBlur = 0;
        c.restore();
        // les fidèles s'inclinent et leurs yeux s'allument
        const CG = 'M-15 0Q-14-22-8-32-7-44 0-47 7-44 8-32 14-22 15 0Z';
        [
          [100, 302, 2.7, '#d83a7a', '255,192,64', 2.35],
          [46, 302, 1.9, '#8a2450', '255,176,42', 2.7],
          [154, 302, 1.9, '#8a2450', '255,176,42', 2.9],
          [12, 306, 1.5, '#5a1836', '255,176,42', 3.15],
          [188, 306, 1.5, '#5a1836', '255,176,42', 3.35],
        ].forEach(([x, y, k, b, rgb, T], i) => {
          const s = lis(ph(t, 0.3 + i * 0.12, 1.5 + i * 0.12)),
            q = Math.sin(t * 1.15 - i * 0.7);
          en_(
            c,
            x,
            y + 24 * (1 - s) + 5 * ri * (i ? 1 : 0.4),
            0.016 * q,
            k,
            c => {
              c.fillStyle = '#080306';
              c.fill(P(CG));
              trait(c, 'M-15 0Q-14-22-8-32-7-44 0-47 7-44 8-32 14-22 15 0', b, 0.7);
              c.fillStyle = '#050305';
              c.fill(P('M-5-31Q-5-41 0-42.500 5-41 5-31 3-26 0-25-3-26-5-31Z'));
              const a = reb(ph(t, T, T + 0.3)),
                cy = mo(t + i * 1.7, 4.7),
                l = cy < 0.18 ? Math.abs(cy / 0.09 - 1) : 1;
              if (a > 0)
                for (const m of [-2.2, 2.2]) {
                  halo(c, m, -33.5, 3.4 + 2.6 * ri, rgb, 0.95 * a * l);
                  c.fillStyle = '#fff4c0';
                  c.beginPath();
                  c.ellipse(m, -33.5, 0.9, 0.9 * Math.max(0.06, l * a), 0, 0, TAU);
                  c.fill();
                }
            },
            k * (1 + 0.012 * q),
          );
        });
        brume(c, X, '120,24,70', 250, 80, 0.26, t * 5);
        // bougies
        [
          [28, 302, 24],
          [72, 304, 18],
          [128, 304, 18],
          [172, 302, 24],
        ].forEach(([x, y, h], i) => {
          const a = reb(ph(t, 0.5 + i * 0.22, 0.9 + i * 0.22)),
            v = Math.sin(t * 9 + i * 3) * 0.5 + Math.sin(t * 14.3 + i * 5) * 0.5,
            g = c.createLinearGradient(0, y - h, 0, y);
          g.addColorStop(0, '#fff1cf');
          g.addColorStop(1, '#b98f62');
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(x - 3.5, y);
          c.lineTo(x - 3.5, y - h);
          c.quadraticCurveTo(x, y - h - 2.5, x + 3.5, y - h);
          c.lineTo(x + 3.5, y);
          c.fill();
          trait(c, `M${x} ${y - h - 1}v-3`, '#3a2418', 1);
          if (a <= 0) return;
          halo(c, x, y - h - 8, 18 + 1.5 * v, '255,179,71', 0.8 * a);
          en_(
            c,
            x + 0.3 * v,
            y - h - 5,
            0.06 * v,
            0.64 * a,
            c => {
              c.fillStyle = '#f0742f';
              c.fill(P('M0-20Q8-9 7-2 5 5 0 5-5 5-7-2-7-9 0-20Z'));
              c.fillStyle = '#ffc34d';
              c.fill(P('M0-14Q5-6 4.500 0 3 4 0 4-3 4-4.500 0-4-6 0-14Z'));
              c.fillStyle = '#fff3c4';
              c.fill(P('M0-7Q2.500-2 2 1 1 3 0 3-1.500 3-2 1-2-2 0-7Z'));
            },
            0.64 * a * (1 + 0.1 * v),
          );
        });
        bas(c, '10,4,8', 296);
      },
    },
  };
  // lance l'animation dans une toile plein écran ; url(nom) donne l'adresse d'un morceau
  const lance = async (cv, k, url) => {
    const s = S[k];
    if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const I = await Promise.all(
      s.im.map(
        n =>
          new Promise(r => {
            const i = new Image();
            i.onload = () => r(i);
            i.onerror = () => r(null);
            i.src = url(n);
          }),
      ),
    );
    if (!I[0] || !cv.isConnected) return false;
    const c = cv.getContext('2d'),
      t0 = performance.now();
    const pas = n => {
      if (!cv.isConnected || !cv.clientWidth) {
        K = {};
        return;
      }
      image(c, k, I, (n - t0) / 1e3);
      requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
    return true;
  };
  const image = (c, k, I, t) => {
    const cv = c.canvas,
      d = Math.min(2, devicePixelRatio || 1),
      w = Math.round(cv.clientWidth * d),
      h = Math.round(cv.clientHeight * d);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const s = Math.max(w / 200, h / 430);
    c.setTransform(s, 0, 0, s, (w - 200 * s) * 0.5, (h - 430 * s) * 0.4);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    S[k].f(c, t, I);
    const n = 1 - ph(t, 0, 0.55);
    if (n > 0) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = `rgba(0,0,0,${n})`;
      c.fillRect(0, 0, w, h);
    }
  };
  return { S, lance, image };
})();

// écran de victoire, à montrer à toute la table : animé, ou image fixe si le téléphone réduit les animations
const victoire = () => {
  const w = S.win,
    l = S.players.filter(gagne),
    x = /^Les /.test(w);
  const G = GAGNE[w],
    fixe = () => $('dlg').classList.remove('anim');
  $('dlg').className = 'victoire anim';
  $('dlg').innerHTML =
    `<button data-a="close" style="background-image:${urlI('v-' + G).replaceAll('"', "'")}"><canvas aria-hidden="true"></canvas><i></i><b>${esc(w)}</b><span class="vg">${x ? 'gagnent' : 'gagne'} la partie</span>${
      l.length ? `<span class="ph">${l.map(p => esc(p.name)).join(', ')}</span>` : ''
    }<span class="dim">Toucher pour fermer</span></button>`;
  if (!$('dlg').open) $('dlg').showModal();
  veille();
  $('dlg').addEventListener('close', veille, { once: true });
  const cv = $('dlg').querySelector('canvas');
  ANIM.lance(cv, G, n => new URL(image(n), document.baseURI).href)
    .then(ok => {
      if (!ok && cv.isConnected) fixe();
    })
    .catch(fixe);
};
