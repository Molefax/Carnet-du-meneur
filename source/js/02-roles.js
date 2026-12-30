// Les rôles : identifiant, nom, camp, pouvoir en une phrase

// id, nom, camp (v village, l loup, s solitaire, a ambigu), pouvoir
const R0 = [
  ['loup', 'Loup-Garou', 'l', 'Dévore une victime chaque nuit avec la meute.'],
  ['gml', 'Grand Méchant Loup', 'l', 'Dévore une 2e victime tant qu’aucun loup n’est mort.'],
  ['ipl', 'Infect Père des Loups', 'l', 'Une fois : transforme la victime en loup au lieu de la tuer.'],
  ['lgb', 'Loup-Garou Blanc', 'l', 'Une nuit sur deux, peut tuer un loup. Gagne s’il reste seul.'],
  ['mere', 'Puissante Mère des Loups', 'l', 'Les nuits 1 et 2, retire en secret son pouvoir à un villageois.'],
  ['villageois', 'Villageois', 'v', 'Aucun pouvoir.'],
  ['vv', 'Villageois-Villageois', 'v', 'Sa carte prouve à tous qu’il est villageois.'],
  ['voyante', 'Voyante', 'v', 'Découvre une carte chaque nuit.'],
  ['sorciere', 'Sorcière', 'v', 'Une potion de vie et une de mort.'],
  ['chasseur', 'Chasseur', 'v', 'En mourant, élimine un joueur.'],
  ['cupidon', 'Cupidon', 'v', 'Unit deux amoureux la première nuit.'],
  ['fille', 'Petite Fille', 'v', 'Peut espionner les loups. Le Salvateur ne la protège pas.'],
  ['salvateur', 'Salvateur', 'v', 'Protège un joueur, jamais le même deux nuits de suite.'],
  [
    'ancien',
    'Ancien',
    'v',
    'Survit à la 1re attaque des loups. Tué par le village, il prive les villageois de leurs pouvoirs.',
  ],
  ['bouc', 'Bouc Émissaire', 'v', 'Meurt en cas d’égalité, puis choisit qui votera le lendemain.'],
  ['idiot', 'Idiot du Village', 'v', 'Gracié s’il est voté, mais ne vote plus.'],
  ['soeurs', 'Deux Sœurs', 'v', 'Se connaissent et se concertent parfois.', 2],
  ['freres', 'Trois Frères', 'v', 'Se connaissent et se concertent parfois.', 3],
  ['renard', 'Renard', 'v', 'Flaire 3 joueurs voisins. Perd son flair s’il n’y a aucun loup.'],
  ['ours', 'Montreur d’Ours', 'v', 'L’ours grogne le matin si un voisin est loup.'],
  ['juge', 'Juge Bègue', 'v', 'Une fois, provoque un second vote.'],
  [
    'chevalier',
    'Chevalier à l’Épée Rouillée',
    'v',
    'Dévoré, il condamne le premier loup à sa gauche la nuit suivante.',
  ],
  ['singe', 'Singe Savant', 'v', 'Une seule nuit, visite autant de joueurs qu’il veut. Meurt s’il tombe sur un loup.'],
  ['colosse', 'Colosse', 'v', 'Dévoré par les loups, il emporte le loup de son choix.'],
  [
    'marionnettiste',
    'Marionnettiste',
    'v',
    'Survit à la 1re attaque des loups, puis ne peut plus parler. Il vote toujours.',
  ],
  ['artificier', 'Artificier', 'v', 'Pose une bombe les nuits 2 et 3. Elles explosent quand il meurt.'],
  ['corbeau', 'Corbeau', 'v', 'Donne deux voix contre un joueur.'],
  ['pyromane', 'Pyromane', 'v', 'Une fois, incendie un bâtiment.'],
  ['gitane', 'Gitane', 'v', 'Fait poser une question aux morts (cartes Spiritisme).'],
  ['voleur', 'Voleur', 'a', 'Peut échanger sa carte avec une des 2 cartes au centre.'],
  ['comedien', 'Comédien', 'a', 'Chaque nuit, emploie le pouvoir d’une des 3 cartes exposées.'],
  ['chienloup', 'Chien-Loup', 'a', 'Choisit son camp la première nuit.'],
  ['enfant', 'Enfant Sauvage', 'a', 'Devient loup si son modèle meurt.'],
  ['servante', 'Servante Dévouée', 'a', 'Peut prendre la carte d’un joueur éliminé par le vote.'],
  ['flute', 'Joueur de Flûte', 's', 'Charme 2 joueurs par nuit. Gagne si tous les survivants sont charmés.'],
  ['ange', 'Ange', 's', 'Gagne s’il est éliminé au premier tour (vote, loups ou poison). Ensuite, simple villageois.'],
  ['sectaire', 'Abominable Sectaire', 's', 'Gagne quand le groupe opposé au sien a disparu.'],
];

const CAMP = { v: 'Village', l: 'Loups', a: 'Ambigus', s: 'Solitaires' };

const MET = [
  'Fermier',
  'Confesseur',
  'Barbier',
  'Tavernier',
  'Boulanger',
  'Rebouteux',
  'Institutrice',
  'Châtelain',
  'Bailli',
  'Vagabond',
];

// tous les rôles, rôles maison compris ; refait seulement quand S.custom change (on y ajoute, on n'y modifie rien)
const ROLES = { liste: [], parId: new Map(), de: null, n: -1 };
const roles = () => {
  if (ROLES.de !== S.custom || ROLES.n !== S.custom.length) {
    const liste = [
      ...R0.map(([id, nom, camp, d, k]) => ({ id, nom, camp, d, k: k || 1 })),
      ...S.custom.map(c => ({ ...c, k: 1 })),
    ];
    Object.assign(ROLES, { liste, parId: new Map(liste.map(r => [r.id, r])), de: S.custom, n: S.custom.length });
  }
  return ROLES.liste;
};

const role = id => (roles(), ROLES.parId.get(id));

const rn = id => role(id)?.nom || 'Rôle inconnu';

const wolfCard = r => role(r)?.camp === 'l';

const mechant = r => r.camp === 'l' || r.camp === 's';

const cote = r =>
  r.camp === 'l'
    ? 'Méchant, camp des loups'
    : r.camp === 's'
      ? 'Méchant, joue seul'
      : ['enfant', 'chienloup'].includes(r.id)
        ? 'Gentil, mais peut devenir méchant'
        : 'Gentil';
