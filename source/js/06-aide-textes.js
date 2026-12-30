// Explications montrées à un joueur qui n’a pas compris sa carte

// explications montrées en secret à un joueur qui n'a pas compris sa carte
const AIDE = {
  villageois: 'Tu n’as pas de pouvoir. Le jour, débats et vote pour éliminer les loups.',
  vv: 'Tu n’as pas de pouvoir, mais ta carte montre un villageois des deux côtés : tout le monde sait que tu es gentil.',
  loup: 'Chaque nuit, tu te réveilles avec les autres loups pour choisir une victime. Le jour, fais semblant d’être un villageois.',
  gml: 'Tu chasses avec les loups. Tant qu’aucun loup n’est mort, tu te réveilles une seconde fois, seul, pour dévorer un autre joueur.',
  ipl: 'Tu chasses avec les loups. Une seule fois dans la partie, pendant leur tour, fais-moi signe : la victime devient loup au lieu de mourir.',
  lgb: 'Tu chasses avec les loups, mais tu joues pour toi seul. Une nuit sur deux, tu peux éliminer un loup. Tu gagnes si tu es le dernier survivant.',
  mere: 'Tu chasses avec les loups. Les nuits 1 et 2, tu te réveilles aussi seule pour retirer son pouvoir à un joueur.',
  voyante:
    'Chaque nuit, tu désignes un joueur et je te montre sa carte. Aide le village sans te faire repérer par les loups.',
  sorciere:
    'Tu as deux potions, une seule fois chacune. L’une sauve la victime des loups, l’autre élimine le joueur de ton choix.',
  chasseur: 'Quand tu meurs, tu élimines aussitôt un joueur de ton choix.',
  cupidon: 'Cette première nuit, tu désignes deux amoureux. Si l’un meurt, l’autre meurt aussi. Tu peux te choisir.',
  fille: 'Tu peux entrouvrir les yeux pendant le tour des loups pour les espionner. Ne te fais pas prendre.',
  salvateur:
    'Chaque nuit, tu protèges un joueur de l’attaque des loups. Tu peux te protéger, mais jamais la même personne deux nuits de suite.',
  ancien:
    'Tu survis à la première attaque des loups. Mais si le village t’élimine, les villageois perdent leurs pouvoirs.',
  bouc: 'S’il y a égalité au vote du village, c’est toi qui meurs. Tu choisis alors qui pourra voter le lendemain.',
  idiot: 'Si le village vote contre toi, tu montres ta carte et tu restes en vie. Mais tu ne votes plus.',
  soeurs: 'Vous êtes deux sœurs. Vous vous reconnaissez la nuit et vous pouvez vous faire confiance.',
  freres: 'Vous êtes trois frères. Vous vous reconnaissez la nuit et vous pouvez vous faire confiance.',
  renard:
    'La nuit, tu désignes trois joueurs voisins et je te dis s’il y a un loup parmi eux. S’il n’y en a aucun, tu perds ton flair.',
  ours: 'Tu ne te réveilles pas. Chaque matin, je grogne si l’un de tes deux voisins est un loup.',
  juge: 'Cette première nuit, montre-moi un signe secret. Une fois dans la partie, refais-le le jour pour imposer un second vote.',
  chevalier: 'Si les loups te dévorent, le premier loup à ta gauche mourra la nuit suivante.',
  singe:
    'Une seule nuit, celle de ton choix, tu découvres les cartes d’autant de joueurs que tu veux. Si tu tombes sur un loup, tu meurs.',
  colosse: 'Si les loups te dévorent, tu emportes avec toi le loup de ton choix.',
  marionnettiste:
    'La première fois que les loups t’attaquent, ta marionnette meurt à ta place. Ensuite tu ne parles plus, mais tu votes encore.',
  artificier:
    'Les nuits 2 et 3, tu poses une bombe chez un joueur. Quand tu meurs, elles explosent et les joueurs piégés meurent aussi.',
  corbeau: 'Chaque nuit, tu peux désigner un joueur : il aura deux voix contre lui au prochain vote.',
  pyromane: 'Une seule fois dans la partie, la nuit, tu peux incendier un bâtiment.',
  gitane: 'La nuit, tu peux désigner un joueur. Le lendemain, il posera une question aux morts.',
  voleur: 'Cette première nuit, tu peux échanger ta carte contre l’une des deux cartes posées au centre.',
  comedien: 'Trois cartes sont exposées. Chaque nuit, tu en choisis une et tu utilises son pouvoir.',
  chienloup: 'Cette première nuit, tu choisis ton camp pour toute la partie : villageois ou loup.',
  enfant:
    'Cette première nuit, tu choisis un modèle. Tu es villageois tant qu’il est en vie. S’il meurt, tu deviens loup.',
  servante:
    'Quand le village élimine un joueur, tu peux te montrer avant que sa carte soit retournée et prendre son rôle.',
  flute: 'Chaque nuit, tu charmes deux joueurs. Tu gagnes seul si tous les survivants sont charmés.',
  ange: 'Tu gagnes tout de suite si tu es éliminé dès le premier tour, par le vote, les loups ou le poison. Sinon, tu deviens simple villageois.',
  sectaire: 'Le village est divisé en deux groupes. Tu gagnes si tous ceux du groupe opposé au tien sont éliminés.',
};
