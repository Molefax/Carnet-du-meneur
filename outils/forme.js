#!/usr/bin/env node
// Met le code en forme (prettier), sans changer ce qu'il fait :  node outils/forme.js [fichier…]
// Les longues chaînes HTML sont coupées à l'intérieur des ${ }, où un retour à la ligne ne change rien à l'écran.
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const trouve = nom => {
  for (const d of ['', '/opt/node-tools/node_modules/', '/opt/npm-tools/node_modules/']) try { return require(d + nom); } catch {}
  console.log(nom + ' est absent : rien n’est mis en forme'); process.exit(0);
};
const acorn = trouve('acorn'), prettier = trouve('prettier');
const va = (n, f) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => va(x, f)); if (n.type) f(n); for (const k in n) va(n[k], f); };
const aere = js => {
  const ici = new Set();
  va(acorn.parse(js, { ecmaVersion: 'latest' }), n => {
    if (n.type !== 'TemplateLiteral' || n.end - n.start < 100) return;
    n.expressions.forEach((e, i) => {
      let dedans = false; va(e, x => (dedans ||= x.type === 'TemplateLiteral' && x.end - x.start > 30));
      if (e.end - e.start >= 44 || dedans) { ici.add(n.quasis[i].end + 2); ici.add(n.quasis[i + 1].start - 1); }
    });
  });
  let o = '', p = 0;
  for (const k of [...ici].sort((a, b) => a - b)) { o += js.slice(p, k) + '\n'; p = k; }
  return o + js.slice(p);
};
const O = { parser: 'babel', printWidth: 120, singleQuote: true, trailingComma: 'all', arrowParens: 'avoid', objectWrap: 'collapse', embeddedLanguageFormatting: 'off' };
(async () => {
  let n = 0;
  for (const f of process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync('source/js').map(f => 'source/js/' + f)) {
    const a = fs.readFileSync(f, 'utf8'), b = await prettier.format(aere(a), O);
    if (a !== b) { fs.writeFileSync(f, b); n++; console.log('  ' + f); }
  }
  console.log(n + ' fichier(s) remis en forme');
})();
