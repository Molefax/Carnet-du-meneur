// Fiches de règles des rôles, avec leurs sources

// ---------- règles : résumé des livrets, versions qui se contredisent et version suivie par l'appli
// s source, r règle, d versions différentes, f points que les livrets ne précisent pas, a ce que fait l'appli. Une version suivie par l'appli finit par 1.
const lp = p => 'Le Pacte, p. ' + p;

const bo = p => 'Best of, p. ' + p;

const TB = 'Ta table';

const AP = 'L’appli';

const AS = 'Asmodee, édition 25 ans';

const RI = 'Rien d’écrit là-dessus.';

const INFSALV = [
  'L’infection passe-t-elle si le Salvateur protège la victime ?',
  [
    [lp(10), 'Oui. Sa protection n’arrête pas l’infection : la victime devient loup.'],
    [TB, 'Non. L’infection échoue, et l’Infect Père a perdu son pouvoir.', 1],
  ],
];

const INFANC = [
  'L’Ancien peut-il être infecté ?',
  [
    [bo(15), 'Non, l’Infect Père n’a aucun effet sur lui.'],
    [lp(10), 'Pas à la première morsure, à laquelle il résiste.'],
    [TB, 'Seulement quand il a déjà perdu sa première vie. Une infection tentée avant est perdue.', 1],
  ],
];

const INFMAR = [
  'Le Marionnettiste peut-il être infecté ?',
  [
    ['Livrets', RI],
    [TB, 'Pas tant qu’il a sa marionnette. L’infection est perdue.', 1],
  ],
];

const GMLQ = [
  'Quelles morts font perdre au Grand Méchant Loup sa seconde victime ?',
  [
    [
      lp(8),
      'Celle d’un Loup-Garou, de l’Enfant Sauvage ou du Chien-Loup, sans dire si ces deux-là doivent être devenus loups.',
    ],
    ['Best of', 'Celle d’un autre Loup-Garou. L’Enfant Sauvage et le Chien-Loup ne sont pas cités.'],
    [
      TB,
      'Seulement un mort du camp des loups : infecté, Enfant Sauvage transformé ou Chien-Loup qui a choisi loup compris.',
      1,
    ],
  ],
];

const SINGEQ = [
  'Qui fait mourir le Singe Savant, en plus des cartes Loup ?',
  [
    [AS, 'Parle d’un Loup-Garou, sans citer l’Enfant Sauvage, le Chien-Loup ni un infecté.'],
    [
      AP,
      'L’Enfant Sauvage transformé et le Chien-Loup qui a choisi loup. Pas un infecté. À confirmer : ta table n’a pas encore tranché.',
      1,
    ],
  ],
];

const MORTQ = (l, t) => [
  'Que dit-on à sa mort ?',
  [
    [lp(14), 'Conseil au meneur : garder le secret sur ' + l + ' peut être drôle.'],
    [TB, t, 1],
  ],
];

const RENQ = [
  'Le Renard passe-t-il avant ou après les loups ?',
  [
    [lp(24), 'Avant, juste après la Voyante.'],
    [bo(23), 'Après, à la suite de la Sorcière.', 1],
  ],
];

const BOUCQ = [
  'Égalité avec un Capitaine et un Bouc Émissaire en vie : qui décide ?',
  [
    [lp(12), 'Le Capitaine départage.'],
    [lp(10), 'Le Bouc Émissaire meurt à la place des joueurs à égalité.'],
    [AP, 'Les deux sont possibles : tu choisis le condamné, ou tu touches « Égalité, le Bouc meurt ».', 1],
  ],
];

const SERVQ = [
  'Si elle prend un rôle qui agit la première nuit ?',
  [
    [lp(13), 'Elle joue sa nouvelle carte comme si c’était la première nuit. Aucun de ces rôles n’est cité.'],
    [
      AP,
      'La nuit suivante, l’Enfant Sauvage choisit un modèle, le Chien-Loup son camp, et le Juge Bègue te montre un signe. Pour Cupidon, le premier couple reste et il n’y en a pas de second.',
      1,
    ],
  ],
];

const RG = {
  gen: {
    s: lp('6 à 12'),
    r: [
      'Un joueur éliminé montre sa carte et ne communique plus avec les autres. Tout le monde a le droit de mentir, mais pas de montrer sa carte.',
      'Le Capitaine est élu par ceux qui votent, avec le plus de voix. Il ne peut pas refuser. Son vote compte double et il départage les égalités.',
      'Quand le Capitaine meurt, il désigne son successeur.',
      'Le village gagne quand il n’y a plus de loup. Les loups gagnent quand il ne reste qu’eux.',
      'Si tout le monde est mort, personne ne gagne (p. 10).',
    ],
    d: [
      [
        'Égalité au vote, sans Capitaine',
        [
          ['Boîte de base, p. 4', 'On revote entre les joueurs à égalité. Encore égalité : personne ne meurt.'],
          [bo(7), 'Pareil : un second vote, puis personne.'],
          [lp(10), 'Le Bouc Émissaire meurt, s’il est en jeu.'],
          [AP, 'C’est toi qui conclus : un joueur, le Bouc Émissaire ou personne.', 1],
        ],
      ],
      BOUCQ,
      [
        'Quand élire le Capitaine ?',
        [
          [bo(21), 'Au début ou en cours de partie, si tu le proposes.'],
          [TB, 'À la fin de la nuit 0.', 1],
        ],
      ],
      [
        'Quand son successeur est-il désigné ?',
        [
          [lp(12), 'Tout de suite, avant de mourir.'],
          [TB, 'S’il meurt de jour, au réveil suivant. S’il meurt la nuit, au réveil.', 1],
        ],
      ],
      [
        'Combien de loups ?',
        [
          [bo(23), 'Un quart des joueurs au plus.'],
          [lp(8), 'Pas de nombre fixe : ça dépend des joueurs et des variantes.'],
          [TB, 'Un tiers de méchants en tout. Les compos proposées mettent environ un quart de loups.', 1],
        ],
      ],
      [
        'Dans quel ordre appeler les rôles ?',
        [
          [
            lp(24),
            'Comédien, Voyante, Renard, Corbeau, Pyromane, Salvateur, loups, Loup-Garou Blanc, Infect Père, Grand Méchant Loup, Sorcière, Gitane, Joueur de Flûte.',
          ],
          [
            bo(23),
            'Voyante, loups, Loup-Garou Blanc, Infect Père, Grand Méchant Loup, Sorcière, Renard, Joueur de Flûte.',
          ],
          [
            'Paradoxe Temporel, test de l’édition 25 ans',
            'Comédien, Singe Savant, Voyante, loups, Mère des Loups, Sorcière.',
          ],
          [AP, '@ORDRE', 1],
        ],
      ],
    ],
    a: [
      'Quand il reste autant de loups que d’autres joueurs, la partie continue. Un bouton permet de donner la victoire aux loups si vous préférez arrêter là.',
    ],
  },
  loup: {
    s: lp(8),
    r: [
      'Son but : éliminer tous les autres habitants.',
      'Chaque nuit, la meute se met d’accord en silence sur une seule victime. Elle ne peut pas dévorer un loup.',
      'Le jour, il se fait passer pour un villageois.',
    ],
    a: ['Un infecté, un Enfant Sauvage transformé et un Chien-Loup qui a choisi loup jouent et gagnent avec la meute.'],
  },
  gml: {
    s: lp(8),
    r: [
      'Il dévore d’abord avec la meute.',
      'Il se réveille ensuite seul et choisit une seconde victime, qui ne peut pas être un loup.',
      'Il perd ce second tour dès qu’un des siens est mort.',
    ],
    d: [GMLQ],
    f: [
      [
        'Le Salvateur protège-t-il aussi de cette seconde attaque ?',
        [
          ['Livrets', RI],
          [TB, 'Oui.', 1],
        ],
      ],
    ],
    a: ['Si un loup est mort sans que le village le sache, l’appli te dit de l’appeler quand même, sans effet.'],
  },
  ipl: {
    s: lp(8),
    r: [
      'Il se réveille et dévore avec la meute.',
      'Une seule fois dans la partie, il peut infecter la victime au lieu de la dévorer.',
      'L’infecté devient loup tout de suite, en secret. S’il avait un pouvoir de nuit, il le garde et se réveille aussi avec la meute.',
      'La potion de vie ne soigne pas l’infection (Best of, p. 15).',
      'Un Joueur de Flûte ou un Sectaire infecté oublie son but et joue pour les loups (p. 15 et 16).',
    ],
    d: [
      INFSALV,
      INFANC,
      [
        'Quand fait-il son signe ?',
        [
          [lp(24), 'Quand tu l’appelles seul, après le tour de la meute.'],
          [TB, 'Pendant le tour des loups. Tu ne sais pas forcément lequel c’est.', 1],
        ],
      ],
    ],
    f: [INFMAR],
    a: ['À la mort d’un infecté, on annonce qu’il l’était (règle de ta table).'],
  },
  lgb: {
    s: lp(15),
    d: [
      [
        'Dans quel camp est-il ?',
        [
          [lp(15), 'Solitaire.'],
          [AP, 'Rangé avec les loups, mais il ne gagne que seul.', 1],
        ],
      ],
    ],
    r: [
      'Il joue seul : il ne gagne que s’il est le dernier en vie.',
      'Chaque nuit, il se réveille et dévore avec la meute, comme un loup ordinaire.',
      'Une nuit sur deux, il se réveille aussi seul. Il peut alors éliminer un loup, mais rien ne l’y oblige.',
    ],
    f: [
      [
        'Quelles nuits agit-il seul ?',
        [
          [lp(15), 'Une sur deux, sans dire laquelle est la première.'],
          [AP, 'Les nuits 2, 4, 6…', 1],
        ],
      ],
    ],
  },
  mere: {
    s: AS,
    r: [
      'Elle dévore chaque nuit avec la meute.',
      'Les deux premières nuits, elle se réveille aussi seule et désigne un joueur.',
      'Si c’est un villageois avec un pouvoir, il le perd sur-le-champ et devient simple villageois.',
      'Sans effet sur un loup. Un amoureux touché reste amoureux.',
      'Seuls elle et le joueur touché sont au courant.',
    ],
    f: [
      [
        'Un Ambigu (Comédien, Servante…) perd-il aussi son pouvoir ?',
        [
          [AS, 'Parle seulement des villageois avec un pouvoir.'],
          [AP, 'Oui.', 1],
        ],
      ],
    ],
    a: [
      'Le joueur qui a perdu son pouvoir est toujours appelé, sans effet, pour ne rien dévoiler (règle de ta table).',
    ],
  },
  villageois: {
    s: lp(9),
    r: ['Il n’a aucun pouvoir et ne se réveille jamais.', 'Ses armes : observer, convaincre et voter.'],
  },
  vv: {
    s: lp(9),
    r: [
      'Sa carte montre un villageois des deux côtés. Tout le monde sait donc qu’il est innocent.',
      'Pas de pouvoir la nuit. Le livret le conseille comme Capitaine de confiance.',
    ],
  },
  voyante: {
    s: lp(9),
    r: [
      'Chaque nuit, elle désigne un joueur et tu lui montres sa carte.',
      'À elle d’aider le village sans se faire repérer par les loups.',
    ],
    f: [
      [
        'Que voit-elle chez un infecté, un Enfant Sauvage transformé ou un Chien-Loup ?',
        [
          [lp(9), 'La carte du joueur. Ces cas ne sont pas abordés.'],
          [AP, 'Sa carte, telle quelle. Rien ne lui dit qu’il est devenu loup.', 1],
        ],
      ],
    ],
  },
  sorciere: {
    s: lp(9),
    r: [
      'Tu lui montres la victime des loups.',
      'La potion de vie sauve cette victime, même si c’est elle. La potion de mort élimine le joueur de son choix.',
      'Chaque potion sert une seule fois. Elle peut utiliser les deux la même nuit.',
      'La potion de vie ne soigne ni l’infection ni le charme du Joueur de Flûte (Best of, p. 15 et 21).',
      'Un Ancien qu’elle soigne n’a plus qu’une vie (p. 10).',
    ],
    a: [
      'Si la victime est infectée, l’appli ne la présente pas à la Sorcière comme une victime.',
      'Elle ne peut sauver ni le Colosse, ni le loup qu’il emporte (règle de ta table).',
    ],
  },
  chasseur: {
    s: lp(10),
    r: [
      'Quand il est éliminé, il élimine aussitôt un joueur de son choix.',
      'S’il meurt de chagrin d’amour, il tire aussi avant de partir.',
      'Son tir peut tuer le dernier survivant. Personne ne gagne alors.',
    ],
    d: [
      [
        'Tire-t-il quelle que soit la cause de sa mort ?',
        [
          [lp(10), 'Cite les loups et le vote du village.'],
          ['Boîte de base, p. 4', 'Ajoute le poison de la Sorcière.'],
          [bo(17), 'Oui, toutes les causes.', 1],
        ],
      ],
    ],
    a: ['Il ne tire pas si son pouvoir est perdu (mort de l’Ancien ou Mère des Loups).'],
  },
  cupidon: {
    s: lp(9),
    r: [
      'La première nuit, il désigne deux amoureux. Il peut se choisir.',
      'Tu touches les deux amoureux, qui se réveillent et se reconnaissent.',
      'Si l’un est éliminé, l’autre meurt aussitôt de chagrin.',
      'Un amoureux ne peut ni voter contre l’autre ni lui nuire, même pour donner le change.',
      'Un villageois amoureux d’un loup ou du Joueur de Flûte : leur but change, ils doivent être les deux derniers en vie.',
    ],
    a: ['Deux amoureux du même camp gagnent avec leur camp.'],
  },
  fille: {
    s: lp(10),
    r: [
      'Pendant le tour des loups, et seulement là, elle peut entrouvrir les yeux.',
      'Si un loup la surprend, la meute peut la dévorer sur-le-champ à la place de sa victime.',
      'Elle n’a pas le droit d’ouvrir grand les yeux pour passer pour un loup.',
      'Le Salvateur ne la protège pas.',
    ],
    a: ['Si elle est surprise, note-la comme victime des loups.'],
  },
  salvateur: {
    s: lp(10),
    r: [
      'Chaque nuit, il choisit un joueur, qui survit à l’attaque des loups.',
      'Il peut se choisir. Jamais le même joueur deux nuits de suite.',
      'Sans effet sur la Petite Fille, ni contre le charme du Joueur de Flûte.',
    ],
    d: [
      INFSALV,
      [
        'Quand l’appeler ?',
        [
          [lp(24), 'Juste avant les loups.'],
          [TB, 'En premier, au début de la nuit.', 1],
        ],
      ],
    ],
    f: [
      [
        'Protège-t-il aussi de la seconde attaque du Grand Méchant Loup ?',
        [
          ['Livrets', RI],
          [TB, 'Oui.', 1],
        ],
      ],
      [
        'Un Ancien protégé perd-il une vie ?',
        [
          ['Livrets', RI],
          [TB, 'Non.', 1],
        ],
      ],
    ],
  },
  ancien: {
    s: lp(10),
    r: [
      'Il survit à la première attaque des loups. Tu ne montres pas sa carte. La seconde le tue.',
      'Le vote du village, le poison et le tir du Chasseur le tuent du premier coup. Les villageois perdent alors tous leurs pouvoirs, jusqu’à la fin.',
      'Soigné par la Sorcière, il n’a plus qu’une vie.',
      'S’il meurt de chagrin d’amour, les villageois gardent leurs pouvoirs (Best of, p. 15).',
    ],
    d: [
      INFANC,
      [
        'L’Idiot du Village déjà révélé meurt-il avec lui ?',
        [
          [lp(10), 'Oui, mais seulement dans une variante « pour les courageux ».'],
          [AP, 'Non.', 1],
        ],
      ],
    ],
    f: [
      [
        'Les Ambigus perdent-ils aussi leur pouvoir ?',
        [
          [lp(10), 'Parle seulement des Villageois.'],
          [AP, 'Non, seulement le camp du village.', 1],
        ],
      ],
      [
        'Protégé par le Salvateur, perd-il une vie ?',
        [
          ['Livrets', RI],
          [TB, 'Non.', 1],
        ],
      ],
    ],
  },
  bouc: {
    s: lp(10),
    r: [
      'En cas d’égalité au vote, il meurt à la place des joueurs à égalité.',
      'En partant, il décide qui aura le droit de voter le lendemain.',
      'S’il ne laisse voter qu’une personne, les loups risquent de la dévorer, et il n’y aura pas de vote.',
    ],
    d: [BOUCQ],
    a: ['Tu touches ceux qui ne voteront pas le lendemain.'],
  },
  idiot: {
    s: lp(11),
    r: [
      'Si le village vote contre lui, il montre sa carte et il est gracié. Personne d’autre n’est éliminé ce jour-là.',
      'Il ne vote plus jusqu’à la fin.',
      'Les loups et le tir du Chasseur le tuent normalement.',
      'S’il était Capitaine, la charge disparaît, sans successeur.',
    ],
    f: [
      [
        'Et si le village vote contre lui une seconde fois ?',
        [
          [lp(11), RI],
          [AP, 'Il est éliminé.', 1],
        ],
      ],
    ],
    a: ['Si son pouvoir est perdu (mort de l’Ancien ou Mère des Loups), le vote l’élimine.'],
  },
  soeurs: {
    s: lp(11),
    r: [
      'La première nuit, elles se réveillent ensemble et se reconnaissent. Elles peuvent donc se faire confiance.',
      'Ensuite, si tu veux, tu les réveilles de temps en temps pour qu’elles se concertent sans bruit.',
    ],
    f: [
      [
        'Quelles nuits ?',
        [
          [lp(11), 'Comme tu veux, une sur deux par exemple.'],
          [AP, 'La nuit 0, puis les nuits 3, 5, 7…', 1],
        ],
      ],
    ],
  },
  freres: {
    s: lp(11),
    r: [
      'La première nuit, ils se réveillent ensemble et se reconnaissent.',
      'Ensuite, si tu veux, tu les réveilles de temps en temps pour qu’ils se concertent sans bruit.',
      'Le livret les réserve aux grands villages. On peut y ajouter les Deux Sœurs.',
    ],
    f: [
      [
        'Quelles nuits ?',
        [
          [lp(11), 'Comme tu veux, comme pour les Deux Sœurs.'],
          [AP, 'La nuit 0, puis les nuits 3, 5, 7…', 1],
        ],
      ],
    ],
  },
  renard: {
    s: lp(11),
    r: [
      'Chaque nuit, s’il le veut, il montre un joueur : son flair porte sur lui et ses deux voisins encore en vie.',
      'Tu réponds seulement s’il y a au moins un loup parmi les trois. Il ne voit aucune carte.',
      'S’il y en a un, il pourra recommencer la nuit suivante.',
      'S’il n’y en a aucun, il perd son flair pour toujours, mais il sait que les trois sont innocents.',
    ],
    d: [RENQ],
    a: ['Comme il passe après les loups, un joueur infecté cette nuit compte déjà comme loup.'],
  },
  ours: {
    s: lp(12),
    r: [
      'Il ne fait rien la nuit. Chaque matin, juste après l’annonce des morts, tu grognes si l’un de ses deux voisins est un loup.',
      'Seuls les voisins encore en vie comptent. Fais s’écarter les morts pour que ce soit clair.',
      'S’il est lui-même infecté, tu grognes tous les matins jusqu’à sa mort.',
    ],
    a: [
      'Un infecté, l’Enfant Sauvage transformé et le Chien-Loup qui a choisi loup font grogner l’ours.',
      'S’il a perdu son pouvoir, tu annonces l’ours calme tous les matins, pour ne rien dévoiler.',
    ],
  },
  juge: {
    s: lp(12),
    r: [
      'La première nuit, il te montre un signe secret.',
      'Une fois dans la partie, il refait ce signe pendant un vote. Juste après l’élimination, le village revote tout de suite, sans débat.',
      'Surveille-le bien pendant les votes pour ne pas rater son signe.',
    ],
    a: ['Le bouton du second vote apparaît une fois le vote passé.'],
  },
  chevalier: {
    s: lp(12),
    r: [
      'S’il est dévoré, il meurt, mais son épée contamine le premier loup assis à sa gauche.',
      'Ce loup vit encore toute la journée qui suit.',
      'Les joueurs assis entre les deux sont donc innocents.',
    ],
    d: [
      [
        'Quand meurt le loup contaminé ?',
        [
          [lp(12), 'Au début de la nuit suivante. On l’annonce le matin d’après.'],
          [
            TB,
            'À la fin de cette nuit. Il joue encore et croit utiliser son pouvoir, mais ce pouvoir n’a aucun effet.',
            1,
          ],
        ],
      ],
    ],
    f: [
      [
        'Et si le Chevalier est sauvé, ou meurt autrement ?',
        [
          [lp(12), 'Parle seulement du cas où il est dévoré.'],
          [TB, 'Personne n’est contaminé.', 1],
        ],
      ],
    ],
  },
  singe: {
    s: AS,
    r: [
      'Il n’agit qu’une nuit dans la partie, celle de son choix.',
      'Cette nuit-là, il découvre la carte d’un joueur. Si c’est un villageois, il peut continuer avec un autre, autant de fois qu’il veut, ou s’arrêter.',
      'S’il tombe sur un loup, il meurt. La Sorcière ne peut pas le sauver (test du site Undecent).',
    ],
    f: [SINGEQ],
    a: ['Tu l’appelles chaque nuit, même quand il a déjà agi.'],
  },
  colosse: {
    s: AS,
    r: [
      'Si les loups l’éliminent pendant la nuit, il emporte un loup avec lui.',
      'Tu lui montres qui sont les loups et il choisit lequel.',
    ],
    d: [
      [
        'Quand choisit-il ?',
        [
          ['Blog de G. Ghrenassia, édition 25 ans', 'En fin de nuit, quand tu l’appelles.'],
          [TB, 'Tout de suite. Les loups restent éveillés, il en choisit un, puis tout le monde se rendort.', 1],
        ],
      ],
    ],
    f: [
      [
        'Et s’il meurt autrement (vote, poison) ?',
        [
          [AS, RI],
          [AP, 'Il n’emporte personne.', 1],
        ],
      ],
      [
        'La Sorcière peut-elle sauver le Colosse ou le loup qu’il emporte ?',
        [
          [AS, RI],
          [TB, 'Non, ni l’un ni l’autre.', 1],
        ],
      ],
    ],
    a: [
      'Protégé par le Salvateur ou infecté, il survit et n’emporte personne.',
      'S’il emporte un loup pendant le tour de la meute, le Grand Méchant Loup n’a plus de seconde victime.',
    ],
  },
  marionnettiste: {
    s: AS,
    r: [
      'La première fois que les loups le désignent, sa marionnette meurt à sa place. Il retourne sa carte devant tous et reste en jeu.',
      'Il ne peut plus parler, mais il fait des gestes et il vote.',
      'Une seconde attaque des loups ou le vote du village l’élimine pour de bon.',
    ],
    f: [INFMAR],
  },
  artificier: {
    s: 'Rôle de ta table, aucun livret n’en parle',
    r: [
      'Il est dans le camp du village.',
      'Les nuits 2 et 3, il pose une bombe chez un joueur.',
      'Quand il meurt, quelle que soit la cause, les bombes explosent et les joueurs piégés encore en vie meurent aussi.',
    ],
    a: ['Les bombes n’explosent pas si son pouvoir est perdu (mort de l’Ancien ou Mère des Loups).'],
  },
  corbeau: {
    s: lp(19),
    r: [
      'La nuit, il peut désigner un joueur, qui commence le vote suivant avec deux voix contre lui.',
      'Avec l’extension Le Village, il colle son affiche sur la maison du joueur. Il ne peut pas viser un Vagabond.',
    ],
    d: [
      [
        'Avant ou après les loups ?',
        [
          [lp(19), 'Après, en fin de nuit, une fois les loups rendormis.'],
          [lp(24), 'Avant, dans la liste des appels.', 1],
        ],
      ],
      [
        'Faut-il les bâtiments du Village ?',
        [
          [lp(19), 'Oui.'],
          [AP, 'Non, les deux voix vont directement au joueur.', 1],
        ],
      ],
    ],
  },
  pyromane: {
    s: lp(18),
    r: [
      'Une seule fois, la nuit, il met le feu à un bâtiment (extension Le Village).',
      'Au matin, le bâtiment est retiré pour toujours. Son occupant ne meurt pas : il devient Vagabond.',
      'Si c’est la maison de la victime des loups, elle survit, et le premier loup à sa droite meurt.',
    ],
    d: [
      [
        'Quand le feu touche la maison de la victime',
        [
          [lp(18), 'La victime survit et un loup meurt.'],
          [
            AP,
            'À faire à la main : « Épargner » la victime au réveil, puis éliminer le loup depuis l’onglet Village.',
            1,
          ],
        ],
      ],
    ],
  },
  gitane: {
    s: lp(23),
    r: [
      'Elle demande les cartes Événement de Nouvelle Lune : tu gardes en main les 5 cartes Spiritisme.',
      'Chaque nuit, si elle le veut, elle valide une question et désigne le joueur qui la posera au réveil.',
      'Le premier mort de la partie répond par oui ou par non, sans mentir. La carte est ensuite défaussée.',
    ],
  },
  voleur: {
    s: lp(13),
    r: [
      'On ajoute deux Simples Villageois au paquet. Après la distribution, deux cartes restent au centre, cachées.',
      'La première nuit, il les regarde et peut échanger la sienne contre l’une des deux.',
      'Si ce sont deux loups, il est obligé d’en prendre un.',
      'Il joue ensuite ce rôle jusqu’à la fin.',
    ],
    a: [
      'Les cartes restées au centre sont appelées quand même, sans effet, pour ne rien dévoiler (règle de ta table).',
    ],
  },
  comedien: {
    s: lp(13),
    r: [
      'Avant la partie, tu poses au centre trois cartes à pouvoir, visibles de tous. Jamais des loups.',
      'Chaque nuit, il peut en montrer une et utiliser son pouvoir jusqu’à la nuit suivante. La carte sort ensuite du jeu.',
      'Avec le Voleur, pose d’abord ses deux cartes, puis les trois du Comédien.',
    ],
    a: ['Un pouvoir qui sert de jour est à appliquer à la main.'],
  },
  chienloup: {
    s: lp(14),
    r: [
      'La première nuit, il choisit son camp : simple villageois ou loup. C’est définitif.',
      'S’il choisit loup, il se réveille et dévore avec la meute chaque nuit, et gagne avec elle.',
      'S’il choisit villageois, il dort la nuit et joue comme un simple villageois.',
    ],
    d: [MORTQ('le camp qu’il avait choisi', 'On annonce s’il avait choisi chien ou loup.'), GMLQ],
    f: [SINGEQ],
    a: ['S’il a choisi loup, il compte comme loup pour le Renard et le Montreur d’Ours.'],
  },
  enfant: {
    s: lp(14),
    r: [
      'La première nuit, il choisit un joueur modèle.',
      'Tant que son modèle est en vie, il est villageois, même si ce modèle est un loup.',
      'Si son modèle est éliminé, il devient loup : il se réveille avec la meute dès la nuit suivante et gagne avec elle.',
      'Il a le droit de voter contre son modèle.',
    ],
    d: [MORTQ('ce qu’il était devenu', 'On annonce s’il était transformé ou non.'), GMLQ],
    f: [SINGEQ],
    a: ['Une fois transformé, il compte comme loup pour le Renard et le Montreur d’Ours.'],
  },
  servante: {
    s: lp(13),
    r: [
      'Après un vote, avant qu’on retourne la carte du condamné, elle peut se montrer et prendre cette carte, sans la dévoiler. Laisse-lui un instant pour se décider.',
      'Elle joue ce rôle dès la nuit suivante, avec un pouvoir tout neuf.',
      'Elle ne récupère pas l’état du mort (infecté, amoureux, charmé, Capitaine). Elle perd aussi le charme et la charge de Capitaine qu’elle avait, mais reste infectée si elle l’était.',
      'Amoureuse, elle ne peut pas utiliser son pouvoir.',
      'Si elle devient Joueur de Flûte, dis-lui qui est déjà charmé.',
    ],
    f: [SERVQ],
    a: ['La carte prise n’a aucun effet à la mort de son premier propriétaire (pas de tir du Chasseur, par exemple).'],
  },
  flute: {
    s: lp(15),
    r: [
      'Il joue seul. Chaque nuit, après les autres, il charme deux nouveaux joueurs, jamais lui-même.',
      'Tu touches les charmés, puis ils se réveillent pour se reconnaître.',
      'Il gagne dès que tous les autres survivants sont charmés, peu importe qui a tué les autres.',
      'Les charmés gardent leur pouvoir et leur camp. Les loups peuvent être charmés. Un amoureux charmé ne charme pas l’autre.',
      'Ni le Salvateur ni la Sorcière n’y peuvent rien.',
      'Infecté, il devient loup et ne charme plus.',
    ],
  },
  ange: {
    s: lp(15),
    r: [
      'Il joue seul. S’il est éliminé au premier tour, par le vote, les loups ou le poison, il gagne et la partie s’arrête.',
      'Sinon, il devient simple villageois.',
      'Rappelle au village qu’il est dans la partie : les débats du premier jour n’en seront que plus vifs.',
    ],
    d: [
      [
        'Quand commence le premier tour ?',
        [
          [lp(15), 'Avec l’Ange, la partie s’ouvre sur un débat et un vote, avant la première nuit.'],
          [AP, 'Pas de vote avant la nuit 1. Le premier tour, c’est la nuit 1 et le vote qui suit.', 1],
        ],
      ],
      [
        'Et s’il est amoureux ?',
        [
          [lp(15), RI],
          [bo(21), 'Il oublie son but et cherche à survivre avec l’autre.', 1],
        ],
      ],
    ],
  },
  sectaire: {
    s: lp('15 et 16'),
    r: [
      'Il joue seul et n’a pas de pouvoir.',
      'Avant la partie, tu partages le village en deux groupes, selon un critère visible annoncé à voix haute (lunettes, barbe…). Ils n’ont pas besoin d’être égaux.',
      'Il gagne seul quand tous les joueurs du groupe opposé au sien sont éliminés.',
      'Infecté, il devient loup.',
    ],
    a: ['Il doit être encore en vie pour gagner.'],
  },
};

const LIVRET = 'https://cdn.svc.asmodee.net/production-asmodeeca/uploads/2023/07/WerewolvesThePact_FR_Rules.pdf';

const ART25 =
  'https://www.asmodee.fr/tout-savoir-sur-les-nouveaux-personnages-des-loups-garous-de-thiercelieux-a-decouvrir-dans-ledition-collector-25-ans/';
