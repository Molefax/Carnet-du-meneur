// Les 32 cartes du Tambour (Nouvelle Lune)

// cartes Événement de Nouvelle Lune : id, nom, type (p permanent, i immédiat, d différé), effet
const EV = [
  ['somn', 'Somnambulisme', 'p', 'La Voyante fait annoncer le rôle qu’elle a vu, sans dire à qui il est.'],
  ['toucher', 'Toucher mortel', 'p', 'Un loup doit toucher la victime, sinon il n’y a pas de mort.'],
  ['bourreau', 'Bourreau', 'p', 'Le village élit un bourreau, seul à connaître la carte des condamnés.'],
  ['ensev', 'Ensevelissement', 'p', 'Les cartes des victimes des loups ne sont plus révélées.'],
  ['bredin', 'Méchant Bredin', 'p', 'Un villageois apprend en secret qui sont les loups et devient leur allié.'],
  ['petiot', 'Le Petiot', 'd', 'Le plus jeune s’absente, revient le lendemain matin et vote triple.'],
  [
    'flamme',
    'Retour de flamme',
    'd',
    'La nuit suivante, un simple villageois attaqué devient loup. Sinon la victime survit et le premier loup à sa gauche meurt.',
  ],
  ['mecont', 'Mécontentement', 'd', 'Si le prochain éliminé au vote n’est pas un loup, on revote aussitôt.'],
  ['enthou', 'Enthousiasme', 'd', 'Si le prochain éliminé au vote est un loup, on revote aussitôt.'],
  ['infl', 'Influences', 'd', 'Le prochain vote se fait chacun son tour, en désignant du doigt.'],
  [
    'nuitfous',
    'Nuit des fous',
    'd',
    'La nuit suivante, les loups espionnent comme la Voyante. Chasseur, Sorcière et Voyante font une victime ensemble.',
  ],
  ['spectre', 'Le Spectre', 'd', 'La prochaine victime devient loup et élimine un des anciens loups.'],
  [
    'cauch',
    'Cauchemar',
    'i',
    'Sans débat, chacun accuse un joueur. Les plus cités sont éliminés, même à égalité. Remplace le vote.',
  ],
  ['pile', 'Pile ou face', 'i', 'Une pièce décide si le condamné du jour est gracié.'],
  ['eclipse', 'Éclipse', 'i', 'Le débat se fait dos à dos. Celui qui se retourne ne vote pas.'],
  [
    'mefiance',
    'Grande méfiance',
    'i',
    'Chacun désigne ses deux amis en même temps. Qui n’a aucune voix est éliminé. Remplace le vote.',
  ],
  ['chatiment', 'Châtiment', 'i', 'Le dernier éliminé désigne un joueur, sauvé seulement si deux autres le défendent.'],
  [
    'pacte',
    'Pacte avec le Diable',
    'i',
    'Le condamné peut échapper au vote. S’il finit dans le camp perdant, il ne joue pas la partie suivante.',
  ],
  [
    'jourfous',
    'Jour des fous',
    'i',
    'Sorcière et Voyante, Chasseur et Petite Fille, Salvateur et Ancien échangent leurs pouvoirs. Les amoureux votent l’un contre l’autre.',
  ],
  ['chasse', 'Qui va à la chasse', 'i', 'Les hommes partent jusqu’à l’aube : ni vote, ni danger.'],
  ['cueil', 'Cueillette sylvestre', 'i', 'Les femmes s’absentent et ne votent pas. La Sorcière gagne une potion.'],
  ['philippe', 'Saint Philippe', 'i', 'Le village élit un nouveau Capitaine.'],
  ['miracle', 'Miraculée', 'i', 'La dernière victime revient en vie, simple villageoise.'],
  ['manieres', 'Bonnes manières', 'i', 'On parle chacun son tour. Couper la parole fait perdre son vote.'],
  ['nimoi', 'Ni moi ni loup', 'i', 'Dire « moi » ou « loup » fait perdre son vote.'],
  ['deluge', 'Déluge', 'i', 'Pas de vote aujourd’hui. Les loups peuvent faire deux victimes.'],
  ['repas', 'Repas des anciens', 'i', 'La moitié la plus âgée s’absente et ne vote pas.'],
  ['bal', 'Bal du samedi soir', 'i', 'La moitié la plus jeune s’absente : pas de vote, protégée des loups.'],
  ['moissons', 'Fin des moissons', 'i', 'Journée normale, sauf si tu ajoutes une variante.'],
  ['dimanche', 'Radieux dimanche', 'i', 'Journée normale, sauf si tu ajoutes une variante.'],
  ['lundi', 'Sombre lundi', 'i', 'Journée normale, sauf si tu ajoutes une variante.'],
  ['spirit', 'Spiritisme', 'i', 'Un joueur pose une question à la première victime, qui répond par oui ou non.', 5],
].map(([id, nom, ty, d, k]) => ({ id, nom, ty, d, k: k || 1 }));

const TY = { i: 'Effet immédiat', d: 'Effet différé', p: 'Effet permanent' };

const ev = id => EV.find(e => e.id === id);
