#!/usr/bin/env node
// Relit tout le code sans l'exécuter :  node outils/verifie.js
// noms inconnus, noms jamais utilisés, valeurs lues avant d'exister, boutons sans action, actions sans bouton, styles inutilisés
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const trouve = nom => {
  for (const d of ['', '/opt/node-tools/node_modules/', '/opt/npm-tools/node_modules/']) try { return require(d + nom); } catch {}
  return null;
};
const F = fs.readdirSync('source/js').sort(), code = F.map(f => fs.readFileSync('source/js/' + f, 'utf8'));
let n = 0;
const dire = (quoi, l) => { if (l.length) { n += l.length; console.log(quoi + '\n  ' + l.join('\n  ')); } };

// ---------- noms : tous les fichiers partagent le même bloc, ils sont donc relus ensemble
const eslint = trouve('eslint');
if (eslint) {
  const debut = []; let ligne = 2;
  for (const c of code) { debut.push(ligne); ligne += c.split('\n').length; }
  const ou = l => { const i = debut.findLastIndex(d => d <= l); return `${F[i]}:${l - debut[i] + 1}`; };
  const libres = 'document window localStorage navigator location history setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame addEventListener matchMedia scrollTo scrollY innerWidth innerHeight devicePixelRatio alert confirm fetch URL Blob File FileReader Image Path2D OffscreenCanvas AudioContext createImageBitmap atob btoa Event CSS structuredClone performance getComputedStyle screen queueMicrotask console LISTE_IMAGES'.split(' ');
  const R = new eslint.Linter({ configType: 'flat' }).verify('{\n' + code.join('\n') + '\n}', [{
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: Object.fromEntries(libres.map(x => [x, 'readonly'])) },
    rules: {
      'no-undef': 2, 'no-unused-vars': [2, { args: 'after-used', caughtErrors: 'none' }], 'no-use-before-define': [2, { functions: false, variables: false, classes: false }],
      'no-dupe-keys': 2, 'no-const-assign': 2, 'no-unreachable': 2, 'no-dupe-else-if': 2, 'no-self-assign': 2, 'no-duplicate-case': 2,
    },
  }]);
  dire('Code', R.map(m => `${ou(m.line)}  ${m.message}`));
} else console.log('(eslint absent : les noms ne sont pas vérifiés)');

// ---------- actions : A.<nom> est appelée par data-a="<nom>"
const acorn = trouve('acorn');
if (acorn) {
  const A = new Set(), cites = new Set(), poses = new Set();
  const va = (x, f) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(y => va(y, f)); if (x.type) f(x); for (const k in x) if (k !== 'loc') va(x[k], f); };
  code.forEach((c, i) => va(acorn.parse(c, { ecmaVersion: 'latest' }), x => {
    if (x.type === 'CallExpression' && x.callee.object?.name === 'Object' && x.arguments[0]?.name === 'A') x.arguments[1].properties.forEach(p => A.add(p.key.name || p.key.value));
    if (x.type === 'Literal' && typeof x.value === 'string') cites.add(x.value);
    if (x.type === 'MemberExpression' && x.object.name === 'A' && !x.computed) cites.add(x.property.name);
    if (x.type === 'CallExpression' && x.callee.name === 'btn' && x.arguments[0].type === 'Literal') poses.add(x.arguments[0].value);
    if (x.type === 'TemplateElement') for (const m of x.value.raw.matchAll(/data-a="(\w+)"/g)) { poses.add(m[1]); cites.add(m[1]); }
  }));
  dire('Boutons sans action', [...poses].filter(x => !A.has(x)));
  dire('Actions jamais appelées', [...A].filter(x => !cites.has(x)));
}

// ---------- styles : une classe absente du code et de la page ne sert plus
const tout = code.join('\n') + fs.readFileSync('source/page.html', 'utf8'), style = fs.readFileSync('source/style.css', 'utf8').replace(/\/\*.*?\*\//gs, '').replace(/url\([^)]*\)/g, '');
const classes = new Set([...style.replace(/\{[^{}]*\}/g, '{}').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
// n-<x> : écrites par note(x, …)
dire('Styles inutilisés', [...classes].filter(c => !/^n-/.test(c) && !new RegExp(`(?<![\\w-])${c}(?![\\w-])`).test(tout)).map(c => '.' + c));

console.log(n ? `${n} remarque(s)` : 'code : rien à signaler');
process.exit(n ? 1 : 0);
