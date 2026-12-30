// Les parties enregistrées avant le récit, traduites à l’affichage

// ---------- les parties enregistrées avant le récit : leurs lignes courtes sont traduites à l'affichage
const relire = g => {
  const L = g.log.map(l => String(l.t)),
    Q = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    N = g.ps
      .map(p => p.n)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length),
    est = n => N.includes(n);
  if (L.some(t => t.includes(GR))) return g.log;
  // la carte qu'avait un joueur au moment de cette ligne
  const carteA = (n, i) => {
    for (let j = i + 1; j < L.length; j++) {
      if (L[j].startsWith(n + ' (Servante) récupère la carte ')) return 'Servante Dévouée';
      if (L[j].startsWith(n + ' est guéri et devient simple')) return '';
      if (L[j].startsWith(n + ' revient en vie, simple')) {
        for (let k = j; k >= 0; k--) {
          const m = L[k].startsWith(n + ' (') && L[k].match(/\((.+?)\) est éliminé/);
          if (m) return m[1];
        }
        return '';
      }
    }
    const r = g.ps.find(p => p.n === n)?.rn;
    return r === 'Carte non notée' ? '' : r;
  };
  const NC = (n, i) => {
      const c = carteA(n, i);
      return G(n) + (c ? ' (' + c + ')' : '');
    },
    noms = t => t.split(', ').filter(est),
    qui = (k, i) => {
      const l = g.ps
        .filter(
          p =>
            carteA(p.n, i) === rn(k) && !L.slice(0, i).some(t => t.startsWith(p.n + ' (') && t.includes('est éliminé')),
        )
        .map(p => G(p.n));
      return LE(k) + (l.length === 1 ? ' (' + l[0] + ')' : '');
    };
  const gras = t => {
    const re = new RegExp('(^|[^\\p{L}\\p{N}])(' + N.map(Q).join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
    return N.length ? t.replace(re, (_, a, n) => a + G(n)) : t;
  };
  const etape = (k, v, i) => {
    const s = qui(k, i) + ' ',
      l = noms(v),
      y = l[0];
    if (k === 'voyante') return y && s + DIT.voyante(G(y), carteA(y, i)) + '.';
    if (k === 'salvateur' && s.includes(G(y))) return s + 'se protège lui-même.';
    if (['salvateur', 'corbeau', 'pyromane', 'artificier', 'gitane'].includes(k)) return y && s + DIT[k](G(y)) + '.';
    if (['lgb', 'gml'].includes(k)) return y && s + DIT[k](NC(y, i)) + '.';
    if (k === 'mere') return y && s + DIT.mere(NC(y, i), /^Villageois/.test(carteA(y, i))) + '.';
    if (k === 'flute') return l.length && s + DIT.flute(l.map(G)) + '.';
    if (k === 'singe') return l.length && s + DIT.singe(l.map(n => NC(n, i))) + '.';
    if (k === 'renard') {
      const m = v.match(/^(.+?)(?: : (oui|non))?$/);
      return s + DIT.renard(noms(m[1]).map(G), m[2], []) + (m[2] === 'non' ? '. Il perd son flair' : '') + '.';
    }
    if (k === 'sorciere') {
      const a = v.match(/sauve (.+?)(?:, tue |$)/)?.[1],
        b = v.match(/tue (.+)$/)?.[1];
      return (a || b) && s + DIT.sorciere(a && G(a), b && NC(b, i)) + '.';
    }
    if (k === 'enfant') {
      const m = v.match(/^modèle (.+)$/)?.[1];
      return m && s + DIT.enfant(NC(m, i)) + '.';
    }
    if (k === 'chienloup') return s + DIT.chienloup(/^loup/.test(v) ? 'loup' : 'chien') + '.';
    return '';
  };
  const id = n => R0.find(r => r[1] === n)?.[0];
  return g.log.flatMap((l, i) => {
    const t = L[i],
      o = t => [{ ...l, t }],
      re_ = t => [{ ...l, t, ...(/^Nuit/.test(l.w) && { m: 1 }) }];
    let m;
    if ((m = t.match(/^Les loups : (.+?)\.$/))) {
      const v = m[1],
        y = N.find(n => v.startsWith(n));
      if (!y) return o(gras(t));
      const z = v.match(/, ([^,]+)$/)?.[1];
      return [
        { ...l, t: `Les loups attaquent ${NC(y, i)}${z && est(z) ? ' et ' + NC(z, i) : ''}.` },
        ...(v.includes('(infecté)')
          ? [{ ...l, t: `L’Infect Père des Loups infecte ${G(y)}, qui rejoint la meute en secret.` }]
          : v.includes('(infection ratée)')
            ? [{ ...l, t: `L’Infect Père des Loups veut infecter ${G(y)}, sans succès : l’infection est perdue.` }]
            : []),
      ];
    }
    if ((m = t.match(/^([^:]+?) : (.+)\.$/))) {
      const k = id(m[1]);
      if (k) {
        const x = etape(k, m[2], i);
        if (x) return o(x);
      }
    }
    if ((m = t.match(/^(.+) \((.+?)\) est éliminé : (.+?)\.(?: (.+))?$/)))
      if (est(m[1]))
        return re_(
          mortDite(Object.keys(TUE).find(c => Maj(c) === m[3]) || m[3], G(m[1]) + ' (' + m[2] + ')') +
            (m[4] ? ' ' + m[4] : ''),
        );
    if (
      / (infecté, il est maintenant loup|a une bombe chez lui|\(Renard\) a perdu son flair|a perdu son pouvoir \(Mère des Loups\)|a son bâtiment incendié|sauvé par la Sorcière, il survit)\.$/.test(
        t,
      )
    )
      return [];
    if ((m = t.match(/^(.+) protégé par le Salvateur, il survit\.$/)))
      return o(`La protection du Salvateur sauve ${G(m[1])}.`);
    if ((m = t.match(/^(.+) \(Ancien\) attaqué, il lui reste une vie\.$/)))
      return o(`${G(m[1])} (Ancien) survit à cette première attaque.`);
    if ((m = t.match(/^(.+) \(Servante\) récupère la carte (.+?) de (.+)\.$/)))
      return o(`La Servante Dévouée (${G(m[1])}) prend la carte ${de(G(m[3]))} et devient ${m[2]}.`);
    if ((m = t.match(/^(.+) est élu Capitaine\.$/))) return o(`Le village choisit ${G(m[1])} comme Capitaine.`);
    if ((m = t.match(/^Amoureux : (.+)\.$/))) return o(gras('Cupidon unit ' + m[1] + '.'));
    if ((m = t.match(/^Voix : (.+)\.$/)))
      return o(
        'Au vote : ' +
          ET(
            m[1]
              .split(', ')
              .map((x, j) => x.replace(/^(.+) (\d+)$/, (_, n, k) => k + (j ? '' : ' voix') + ' contre ' + G(n))),
          ) +
          '.',
      );
    if (t === 'Aucun mort au réveil.') return re_('Personne ne meurt cette nuit.');
    if ((m = t.match(/^Victoire : (.+)\.$/)))
      return o(m[1] + (/^Les /.test(m[1]) ? ' gagnent' : /^Personne/.test(m[1]) ? '' : ' gagne') + ' la partie.');
    return o(gras(t));
  });
};
