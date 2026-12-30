// Bouton « ? » : aider un joueur en secret

const aideOk = () => ['pret', 'roles', 'nuit0', 'election', 'nuit'].includes(S.phase);

const aideListe = () => {
  $('dlg').className = 'evs';
  $('dlg').innerHTML =
    `<div class="row"><h2 class="g">Quelle carte ?</h2>${btn('close', 'Fermer', '', 'ghost')}</div><p class="dim">Touche sa carte : l’explication s’affiche en grand pour lui.</p><div class="grid duo2">${present()
      .map(x => btn('aide1', esc(x.nom), x.id))
      .join('')}</div>`;
  if (!$('dlg').open) $('dlg').showModal();
  $('dlg').scrollTop = 0;
};

const aideMot = id => {
  const x = role(id);
  plein(
    `<b class="mot">${esc(x.nom)}</b><span class="${mechant(x) ? 'me' : 'ge'}">${cote(x)
      .replace('Gentil, mais peut', 'Tu es gentil, mais tu peux')
      .replace('Méchant,', 'Tu es méchant,')
      .replace(/^Gentil$/, 'Tu es gentil')}</span><span class="ph">${esc(
      AIDE[id] || x.d || 'Demande au meneur.',
    )}</span>`,
  );
};
