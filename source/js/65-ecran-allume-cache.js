// Écran allumé pendant la partie, écran caché

const REG = KEY + '-reg';

let reg = { veille: true };

try {
  reg = { ...reg, ...JSON.parse(localStorage.getItem(REG)) };
} catch {}

// le téléphone ne se met pas en veille entre « Tout est prêt » et la fin de la partie
let verrou = null,
  demande = false;

const veut = () =>
  reg.veille &&
  !home &&
  (!['cartes', 'joueurs', 'fin'].includes(S.phase) || ($('dlg').open && $('dlg').classList.contains('victoire'))) &&
  document.visibilityState === 'visible';

async function veille() {
  if (!navigator.wakeLock || demande) return;
  if (!veut()) {
    const v = verrou;
    verrou = null;
    v?.release().catch(() => {});
    return;
  }
  if (verrou && !verrou.released) return;
  demande = true;
  try {
    verrou = await navigator.wakeLock.request('screen');
  } catch {}
  demande = false;
  if (verrou && !veut()) veille();
}

document.addEventListener('visibilitychange', veille);

// écran caché : rien de secret, il faut rester appuyé pour revenir
let appui = 0;

const FONDS = ['hd', 'nav', 'm', 'ft'];

const cache2 = () => {
  const c = $('cov'),
    day = ['aube', 'jour', 'election'].includes(S.phase);
  $('dlg').close();
  c.className = day ? 'jour' : '';
  c.innerHTML = `<div class="ci"></div><h2>${
    S.phase === 'election' ? 'Élection' : (day ? 'Jour ' : 'Nuit ') + S.n
  }</h2><p>${live().length} joueurs en vie</p>${
    T.run ? `<div class="big" id="cvt">${clock()}</div>` : ''
  }<button id="cvb">Reste appuyé pour revenir</button>`;
  c.hidden = false;
  FONDS.forEach(i => ($(i).inert = true));
  $('cvb').focus();
};

const montre2 = () => {
  lache();
  $('cov').hidden = true;
  $('cov').innerHTML = '';
  FONDS.forEach(i => ($(i).inert = false));
};

const lache = () => {
  clearTimeout(appui);
  $('cvb')?.classList.remove('on');
};

{
  const c = $('cov');
  c.addEventListener('pointerdown', e => {
    if (e.target.id !== 'cvb') return;
    lache();
    e.target.classList.add('on');
    appui = setTimeout(montre2, 700);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => c.addEventListener(t, lache, true));
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('keydown', e => {
    if (e.key === 'Enter') montre2();
  });
  c.addEventListener('click', e => {
    if (e.target.id === 'cvb' && e.detail === 0 && !e.pointerType) montre2();
  });
}
