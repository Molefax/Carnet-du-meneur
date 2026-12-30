// Onglet Village et correction d’un joueur

const tags = p =>
  [
    !p.dead && absents().includes(p.id) && 'Absent',
    !p.dead && carteOn('bourreau')?.who?.includes(p.id) && 'Bourreau',
    bredin() === p.id && 'Allié des loups',
    p.pacte && 'Pacte signé',
    p.ex && 'Ancienne Servante',
    p.pris && 'Carte prise par la Servante',
    p.metier,
    S.cap === p.id && 'Capitaine',
    S.tamb === p.id && 'Tambour',
    S.lovers?.includes(p.id) && 'Amoureux',
    p.turned && (p.inf === 'd' ? 'Loup (carte cachée)' : 'Devenu loup'),
    p.fasc && 'Fasciné',
    S.tri?.a && S.tri.c === p.id && 'Amant',
    p.role === 'chienloup' && p.choice,
    p.charmed && 'Charmé',
    p.noVote && 'Ne vote pas',
    p.hit && (p.role === 'marionnettiste' ? 'Ne parle plus' : 'A perdu sa 1re vie'),
    p.bomb && !p.dead && 'Bombe',
    p.role === 'renard' && S.used.renard && 'Flair perdu',
    p.nul && 'Pouvoir perdu',
    S.lastSalv === p.id && 'Protégé cette nuit',
    S.players.some(e => e.role === 'enfant' && e.model === p.id) && 'Modèle',
    S.sect?.includes(p.id) && 'Cible du Sectaire',
    p.note,
  ].filter(Boolean);

function sheet(id) {
  const p = P(id);
  $('dlg').className = '';
  $('dlg').innerHTML =
    `<form id="fs" data-v="${id}"><label>Prénom<input id="s_n" value="${esc(p.name)}"></label><label>Carte<select id="s_r">${opts(inGame(), p.role, 'À identifier')}</select></label>${
      p.role ? `<p class="dim">${esc(role(p.role).d)}</p>` : ''
    }
<label>Métier ou charge<select id="s_m">${opts(
      MET.map(m => ({ id: m, nom: m })),
      p.metier,
      'Aucun',
    )}</select></label>
${[
  ['c', 'Capitaine', S.cap === id],
  ['t', 'Devenu loup', p.turned],
  ['h', 'Charmé', p.charmed],
  ['l', 'Amoureux', S.lovers?.includes(id)],
  ['v', 'Ne vote pas', p.noVote],
  ['p', 'Pouvoir perdu', p.nul],
  ['b', 'Bombe posée', p.bomb],
  ...(p.role === 'renard' ? [['f', 'Flair perdu', S.used.renard]] : []),
]
  .map(([k, t, v]) => `<label class="row"><input type="checkbox" id="s_${k}" ${v ? 'checked' : ''}> ${t}</label>`)
  .join('')}
<label>Note<input id="s_o" value="${esc(p.note || '')}"></label><div class="row"><button class="main g">Enregistrer</button>${btn(
      'close',
      'Fermer',
      '',
      'ghost',
      'type="button"',
    )}</div>
${
  S.n
    ? `<p>${btn(
        p.dead ? 'revive' : 'mkill',
        p.dead ? 'Ramener en vie' : 'Éliminer ce joueur',
        id,
        'ghost',
        'type="button" style="width:100%"',
      )}</p>`
    : ''
}</form>`;
  $('dlg').showModal();
}
