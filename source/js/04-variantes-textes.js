// Les 13 variantes, et ce qu’elles changent à la compo

// ---------- variantes : règles résumées comme pour les rôles, et ce qu'elles changent à la compo
// q rôles obligatoires, x rôles retirés, m et M nombre de joueurs, l loups en plus
const VAR = [
  {
    id: 'moisson',
    nom: 'Fête de la moisson',
    g: 'p',
    d: 'Tous les pouvoirs sont déréglés, avec plus de loups que d’habitude.',
    l: 1,
    s: lp(21),
    r: [
      'Ces changements durent toute la partie.',
      'Loups : ils ne peuvent dévorer qu’un joueur assis à côté de l’un d’eux.',
      'Voyante : elle vise un joueur, et tu lui donnes sa carte et celles de ses deux voisins, sans dire laquelle est à qui.',
      'Salvateur : il ne protège que lui-même ou l’un de ses deux voisins.',
      'Chasseur : il tire forcément sur l’un de ses deux voisins.',
      'Petite Fille : elle se réveille trop tard et ne peut espionner que la Sorcière.',
      'Sorcière : une seule potion, au résultat imprévisible. Tu laisses tomber le couvercle et le fond de la boîte. Selon leur position, le joueur visé est guéri, guéri et simple villageois, guéri et loup, ou éliminé.',
      'Cupidon : en plus des deux amoureux, un troisième joueur devient l’amant de l’un des deux. L’autre est trompé : sa mort n’entraîne personne, alors que celle d’un amant entraîne les deux autres.',
      'Le trompé ne vote pas contre celui qui le trompe, mais l’inverse est permis. Les deux amants ne votent pas l’un contre l’autre.',
      'Joueur de Flûte : il ne charme qu’un joueur par nuit.',
      'Bouc Émissaire : il meurt à la place d’un voisin condamné par le vote, et plus en cas d’égalité.',
      'Voleur : s’il a gardé sa carte, il l’échange la première nuit avec celle du joueur de son choix, avec ton aide. Au matin, chacun revérifie sa carte.',
      'Capitaine : il vote seul, avant tous les autres.',
      'Idiot du Village : rien ne change.',
    ],
    f: [
      [
        'Combien de loups en plus ?',
        [
          [lp(21), 'Plus que d’habitude, sans donner de nombre.'],
          [AP, 'Un de plus.', 1],
        ],
      ],
      [
        'Quelle position de la boîte donne quel résultat ?',
        [
          [lp(21), RI],
          [AP, 'Tu choisis le résultat, ou l’appli le tire au sort.', 1],
        ],
      ],
    ],
    a: [
      'Les choix possibles des loups, du Salvateur, du Chasseur et du Joueur de Flûte sont limités tout seuls. Le reste est guidé ou rappelé au bon moment.',
    ],
  },
  {
    id: 'doubleje',
    nom: 'Double « je »',
    g: 'p',
    d: 'Un rôle visible et un camp caché pour chacun. De 7 à 9 joueurs.',
    q: ['voyante', 'chasseur', 'sorciere', 'cupidon', 'salvateur', 'ancien', 'bouc'],
    m: 7,
    M: 9,
    seul: 1,
    s: lp(21),
    r: [
      'De 7 à 9 joueurs. Au-delà, il faut les cartes d’un second jeu.',
      'Chacun reçoit une carte de rôle, visible de tous : Voyante, Chasseur, Sorcière, Cupidon, Salvateur, Ancien, Bouc Émissaire, et jusqu’à deux Villageois.',
      'Chacun reçoit aussi une carte cachée, qui donne son camp : 2 Loups-Garous, et des Villageois pour les autres. Elle reste secrète jusqu’à sa mort.',
      'Un joueur qui a une carte Loup joue avec les loups et garde le pouvoir de sa carte visible.',
      'Le Voleur, la Petite Fille, l’Idiot et le Joueur de Flûte ne sont pas joués.',
      'Version plus dure : les deux cartes sont mélangées et cachées. On peut être à la fois Sorcière et Voyante.',
    ],
    f: [
      [
        'Que découvre la Voyante ?',
        [
          [lp(21), RI],
          [AP, 'La carte cachée, puisque l’autre est déjà visible.', 1],
        ],
      ],
    ],
    a: [
      'En nuit 0, tu notes d’abord les deux joueurs qui ont une carte Loup cachée.',
      'La carte cachée est annoncée à chaque mort.',
      'La version plus dure n’est pas gérée.',
    ],
  },
  {
    id: 'fascin',
    nom: 'Fascination lycanthropique',
    g: 'p',
    d: 'Les victimes des loups restent en jeu, mais perdent leur pouvoir en secret.',
    s: lp(22),
    r: [
      'Les loups fascinent leur victime au lieu de la dévorer. Elle reste en jeu, mais perd tous ses pouvoirs.',
      'La nuit, elle garde les yeux fermés et tu lui touches discrètement la tête pour la prévenir.',
      'Au matin, le village sait qu’il y a une victime de plus, mais pas qui.',
      'Si le vote élimine un joueur fasciné, tous ceux qui l’ont été avant lui meurent aussi.',
      'Les loups gagnent quand il ne reste plus qu’un villageois non fasciné.',
    ],
    f: [
      [
        'Un joueur protégé, soigné ou qui résiste est-il fasciné ?',
        [
          [lp(22), RI],
          [
            AP,
            'Non : ni le protégé du Salvateur, ni celui que la Sorcière soigne, ni l’Ancien ou le Marionnettiste à la première attaque.',
            1,
          ],
        ],
      ],
      [
        'Les joueurs fascinés votent-ils ?',
        [
          [lp(22), RI],
          [AP, 'Oui, comme tout le monde.', 1],
        ],
      ],
    ],
  },
  {
    id: 'peste',
    nom: 'La peste noire',
    g: 'p',
    d: 'Aucun loup dans la partie, et toi seul le sais.',
    x: ['enfant', 'chienloup'],
    s: lp(22),
    r: [
      'Il n’y a aucun loup. Tu ne préviens pas les joueurs que c’est une variante, et tu appelles les loups chaque nuit comme si de rien n’était.',
      'La première nuit, c’est toi qui choisis la victime.',
      'Pendant le débat, tu préviens en secret le mort de la nuit : il n’a pas été dévoré, il a la peste. C’est lui qui te désigne la victime de la nuit suivante.',
      'Le débat et le vote se déroulent normalement.',
      'Le village gagne s’il comprend la supercherie : ceux qui connaissent la variante doivent annoncer que c’est la peste noire. Sinon, le village se vide.',
      'À jouer rarement, sinon tout le monde s’en doute.',
    ],
    a: [
      'Garde des Loups dans la compo : elle ne sert qu’à présenter les rôles. Dans ton paquet, remplace-les par des Villageois.',
      'L’Enfant Sauvage et le Chien-Loup sont retirés, car ils pourraient devenir de vrais loups.',
    ],
  },
  {
    id: 'lune',
    nom: 'Nouvelle Lune',
    g: 'p',
    d: 'Une carte Événement chaque matin, sauf le premier.',
    s: lp(22),
    r: [
      'Chaque matin, sauf le premier, on tire une des 36 cartes Événement et on l’applique.',
      'Avec une carte Spiritisme, le joueur à gauche du dernier éliminé pose la question. Le premier mort répond par oui ou par non.',
      'Avec la Gitane, tu gardes à part les 5 cartes Spiritisme : c’est elle qui les utilise.',
    ],
    dv: [
      [
        'Qui apporte la carte ?',
        [
          [lp(22), 'On la tire de la pioche, chaque matin.'],
          [
            lp(23),
            'Le Garde Champêtre, nommé par le Capitaine, reçoit quelques cartes avant la partie et choisit quand les annoncer.',
          ],
          [
            TB,
            'Le Tambour en donne quand il veut. Avec cette variante, l’appli rappelle en plus la carte du matin.',
            1,
          ],
        ],
      ],
    ],
    a: ['Chaque matin à partir du jour 2, tu notes la carte tirée ou tu laisses l’appli en tirer une.'],
  },
  {
    id: 'paslui',
    nom: '« C’est sûrement pas lui ! »',
    g: 'p',
    d: 'Au vote, on innocente les joueurs un par un. Le dernier debout meurt.',
    s: lp(20),
    r: [
      'Au moment du vote, tout le monde se lève.',
      'Le voisin de gauche du dernier éliminé désigne un joueur qu’il juge innocent. Celui-ci s’assied et en désigne un autre, et ainsi de suite.',
      'Le dernier debout est éliminé.',
      'Le livret conseille que les loups passent en dernier, et de ne jouer cette mini-variante que de temps en temps.',
    ],
  },
  {
    id: 'bougies',
    nom: 'Clair de lune',
    g: 'p',
    d: 'Une bougie allumée devant chaque joueur.',
    s: lp(20),
    r: [
      'On joue dehors, en cercle autour du meneur, avec une bougie allumée devant chaque joueur.',
      'Le matin, tu éteins la bougie de la victime des loups. Le soir, le condamné éteint la sienne.',
      'Version stressante : les loups éteignent eux-mêmes la bougie de leur victime. Si plus d’une bougie s’éteint, il n’y a pas de victime.',
    ],
  },
  {
    id: 'murs',
    nom: 'Murs-murs',
    g: 'p',
    d: 'Des messages anonymes chaque soir, et des joueurs qui changent de village.',
    s: lp(20),
    r: [
      'Il faut plusieurs villages, chacun avec son meneur et son jeu.',
      'Avant la nuit, chacun écrit un mot anonyme. Tu mélanges les papiers et tu les lis à voix haute.',
      'De jour, un joueur peut partir dans un autre village avec sa carte secrète, sauf s’il est désigné au vote. Il attend l’accord du meneur pour y entrer. Tu peux limiter les départs, à deux par village par exemple.',
      'Un village sans loup gagne, même si ses loups sont juste partis.',
      'Se combine avec d’autres variantes.',
    ],
    a: ['L’appli suit un seul village et ne gère pas les arrivées ni les départs.'],
  },
  {
    id: 'hameaux',
    nom: 'La communauté des hameaux',
    g: 'p',
    d: 'Plusieurs villages jouent en même temps.',
    s: lp(20),
    r: [
      'Un village par pièce, ou des groupes éloignés d’une vingtaine de mètres dehors.',
      'Chaque village a son jeu complet et, si possible, son meneur.',
      'Les nuits et les jours peuvent être synchronisés entre villages.',
    ],
    a: ['Un téléphone par village : chaque meneur suit le sien.'],
  },
  {
    id: 'doublure',
    nom: 'La doublure du Marionnettiste',
    g: 'a',
    d: 'Scénario pour découvrir le Marionnettiste. De 8 à 18 joueurs.',
    q: ['marionnettiste'],
    m: 8,
    M: 18,
    s: AS,
    r: ['De 8 à 18 joueurs.', 'Une partie construite autour du Marionnettiste et de son double en bois.'],
  },
  {
    id: 'sansegal',
    nom: 'Le Colosse sans égal',
    g: 'a',
    d: 'Scénario pour découvrir le Colosse. À partir de 9 joueurs.',
    q: ['colosse'],
    m: 9,
    s: AS,
    r: ['À partir de 9 joueurs.', 'Une partie construite autour du Colosse, qui choisit le loup qu’il emporte.'],
  },
  {
    id: 'menace',
    nom: 'La naissance d’une nouvelle menace',
    g: 'a',
    d: 'Scénario pour découvrir la Mère des Loups. De 8 à 18 joueurs.',
    q: ['mere'],
    m: 8,
    M: 18,
    s: AS,
    r: [
      'De 8 à 18 joueurs.',
      'Une partie construite autour de la Puissante Mère des Loups, pour se familiariser avec elle.',
    ],
  },
  {
    id: 'crocs',
    nom: 'La fête des Crocs-Brisés',
    g: 'a',
    d: 'Scénario avec les quatre nouveaux personnages. À partir de 8 joueurs.',
    q: ['mere', 'marionnettiste', 'singe', 'colosse'],
    m: 8,
    s: AS,
    r: [
      'À partir de 8 joueurs.',
      'Les quatre personnages de l’édition 25 ans sont réunis, avec des rôles du jeu de base.',
    ],
  },
];

VAR.filter(v => v.g === 'a').forEach(
  v =>
    (v.a = [
      'L’appli ajoute les personnages du scénario. La compo exacte du livret n’est pas connue : complète avec les rôles de ton choix.',
    ]),
);

// ---------- variante présentée aux joueurs avec les rôles, avant la nuit 0. La peste noire reste secrète.
// une ligne qui commence par un rôle n'apparaît que si ce rôle est dans la compo
const VAJ = {
  moisson: [
    'vv',
    [
      'Tous les pouvoirs sont déréglés, pendant toute la partie.',
      'Les loups ne peuvent dévorer qu’un joueur assis à côté de l’un d’eux.',
      [
        'voyante',
        'La Voyante découvre trois cartes d’un coup : le joueur visé et ses deux voisins, sans savoir à qui est chacune.',
      ],
      ['salvateur', 'Le Salvateur ne protège que lui-même ou l’un de ses deux voisins.'],
      ['sorciere', 'La Sorcière n’a qu’une potion, et elle peut se tromper de flacon.'],
      ['fille', 'La Petite Fille ne peut espionner que la Sorcière.'],
      ['cupidon', 'L’un des deux amoureux trompe l’autre avec un troisième joueur.'],
      ['chasseur', 'Le Chasseur tire sur l’un de ses deux voisins.'],
      ['bouc', 'Le Bouc Émissaire meurt à la place d’un voisin condamné par le vote.'],
      ['flute', 'Le Joueur de Flûte ne charme qu’un joueur par nuit.'],
      ['voleur', 'Si le Voleur garde sa carte, il l’échange avec celle d’un joueur. Chacun revérifiera la sienne.'],
      'Le Capitaine vote seul, avant tous les autres.',
    ],
  ],
  doubleje: [
    'comedien',
    [
      'Chacun a deux cartes : un rôle visible de tous, et une carte cachée qui donne son camp.',
      'Deux joueurs ont une carte Loup cachée. Ils se réveillent avec les loups et gardent le pouvoir de leur rôle.',
      'Quand un joueur meurt, sa carte cachée est dévoilée.',
    ],
  ],
  fascin: [
    'loups',
    [
      'Les loups ne tuent pas leur victime : ils la fascinent.',
      'Si je te touche la tête pendant la nuit, tu es fasciné. Tu restes en jeu, mais tu perds ton pouvoir.',
      'Si le village élimine un joueur fasciné, tous ceux qui l’ont été avant lui meurent aussi.',
      'Les loups gagnent quand il ne reste plus qu’un villageois non fasciné.',
    ],
  ],
  lune: ['aube', ['Chaque matin, sauf le premier, une carte Événement change les règles du jour ou de la nuit.']],
  paslui: [
    'vote',
    [
      'Au moment du vote, tout le monde se lève.',
      'Celui que je désigne innocente un joueur, qui s’assied et en innocente un autre, et ainsi de suite.',
      'Le dernier debout est éliminé.',
    ],
  ],
  bougies: ['soeurs', ['Chacun a une bougie allumée devant lui.', 'Elle s’éteint quand il meurt.']],
  murs: [
    'corbeau',
    [
      'Plusieurs villages jouent en même temps.',
      'Avant chaque nuit, chacun écrit un mot anonyme, que je lis à voix haute.',
      'Le jour, on peut partir dans un autre village avec sa carte, si le meneur est d’accord.',
      'Un village sans loup gagne.',
    ],
  ],
  hameaux: ['election', ['Plusieurs villages jouent en même temps, chacun de son côté.']],
  doublure: ['marionnettiste', ['Un scénario autour du Marionnettiste et de son double en bois.']],
  sansegal: ['colosse', ['Un scénario autour du Colosse, qui emporte un loup avec lui.']],
  menace: ['mere', ['Un scénario autour de la Puissante Mère des Loups, qui vole les pouvoirs.']],
  crocs: [
    'idiot',
    ['Un scénario qui réunit le Marionnettiste, le Singe Savant, le Colosse et la Puissante Mère des Loups.'],
  ],
};
