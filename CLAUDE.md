# Carnet du meneur

Appli de téléphone, en français, pour le **meneur** d'une partie de Loup-Garou : elle remplace son papier et son crayon.
Page unique sans serveur ni bibliothèque, en ligne sur https://molefax.github.io/Carnet-du-meneur/ (GitHub Pages, branche `main`,
racine du dépôt), installable et utilisable hors ligne.

## Travailler

```
python3 outils/construire.py            source/ + img/  ->  index.html, sw.js, manifest.webmanifest (à la racine)
python3 outils/tout.py [--vite]         construit, relit, teste : à lancer avant chaque envoi (3 min, ou 1 min)
node outils/forme.js                    met le code en forme (à faire après avoir écrit des lignes serrées)
node outils/verifie.js                  noms inconnus ou inutilisés, boutons sans action, styles inutilisés
```

- **On modifie `source/`, jamais `index.html`** : il est fabriqué. `construit/` n'est pas dans le dépôt : `construit/essai/` est la
  version lisible pour les tests (`window.__e(code)` exécute du code dans la page), `construit/artefact/index.html` celle de claude.ai.
- Envoyer : `outils/tout.py`, commit en français sur `main`, push. Puis, si la conversation a l'artefact claude.ai « Carnet du
  meneur », le mettre à jour avec `construit/artefact/index.html` et les images changées (`img/…`).
- Rien à installer : Python + Playwright pour les tests. esbuild, prettier, eslint et acorn sont cherchés dans `/opt/*` ;
  sans eux, la page est seulement plus lourde et la relecture plus courte.
- Un écran a changé volontairement : `python3 tests/hasard.py --contre DOSSIER` montre la différence avec une autre version
  (`git worktree add /tmp/avant HEAD`), puis `--note` enregistre la nouvelle référence. Pareil avec `tests/scenarios.py --note NOM`.
- Voir un écran : `python3 tests/scenarios.py --captures /tmp/captures page-du-jour`. Les titres y ont une police de secours : la vraie
  (Grenze Gotisch) vient de Google Fonts, souvent bloqué ici.

## Habitudes du projet

- Pour le meneur seulement ; un joueur ne voit que les écrans qu'on lui tend, ouverts par **un bouton, sans aperçu**.
- Une chose par écran, gros boutons, joueurs **en cercle** à leur place. Pas de phrases à réciter. Tutoiement.
- Chaque modification demandée part directement sur `main`. **Exception : tout changement visuel (illustration, décor, fond,
  animation) se montre d'abord**, et s'installe après accord.
- Style des cartes : peinture sombre et détaillée ; style des décors : léger, silhouettes et aplats (`dessins/`). Ne pas les mélanger.
- Les textes destinés à Gemini se donnent complets, en un seul bloc à copier.

## Le code : `source/js/`

Les fichiers sont mis bout à bout **dans l'ordre de leur numéro, dans un même bloc** : tout se voit partout, sans import. Une
valeur calculée tout de suite (pas dans une fonction) ne peut lire que ce qui la précède.

| Numéros | Contenu |
| --- | --- |
| 01 à 07 | outils, rôles (`R0`), textes des règles (`RG`), des variantes (`VAR`), du Tambour (`EV`), de l'aide (`AIDE`), images |
| 10, 11 | la partie en cours `S`, l'annulation `H`, l'historique `hist` |
| 20 à 26 | règles du jeu, sans affichage : ordre des appels, nuit, aube, victoire, récit, variantes |
| 30 à 33 | composants (`btn`, `cercle`, `grid`, `sec`, `fen`, `note`), images, écrans secrets (`MSG`), victoires animées (`ANIM`) |
| 40 à 65 | un fichier par écran ou par page ; `V[phase]()` rend l'écran, `N[rôle]()` le tour d'un rôle, `Q[t](q)` une suite de mort |
| 70 | `draw()` redessine tout, `F[phase]` est le bouton du bas |
| 80 à 90 | actions `A.<nom>(valeur)`, appelées par `data-a="<nom>" data-v="<valeur>"` ; écoute des appuis et démarrage |

Un appui → `A.x(v)` → `mut(() => …)` : note l'annulation, change `S`, enregistre, `draw()`. Ce qui n'est pas dans `S`
(`sel`, `tab`, `vue`, `home`…) n'est ni enregistré ni annulé : appeler `draw()` soi-même.

### `S`, la partie

| Champ | Sens |
| --- | --- |
| `phase` | `cartes` `joueurs` `pret` `roles` `centre` `nuit0` `election` `nuit` `aube` `jour` `fin` |
| `n`, `step`, `z` | numéro de la nuit ou du jour ; rôle appelé la nuit ; carte notée en nuit 0 |
| `players` | dans l'ordre des places. `role`, `dead` (cause) `nuit` `quand`, `turned` devenu loup (`inf` : `1` infecté, `t` Tambour ou potion, `d` carte cachée) `nl` nuit où il l'est devenu, `hit` première attaque encaissée, `nul` pouvoir perdu, `model` `choice` (Enfant Sauvage, Chien-Loup), `charmed` `bomb` `fasc`, `graced` `noVote` `banned` `pacte`, `pris` carte prise par la Servante, `ex` ancienne Servante, `vo` ancien Voleur, `neuf` nuit où elle rejoue la nuit 0, `f` joueur fictif |
| `a` | choix de la nuit, par rôle : `a.loups`, `a.salvateur`, `a.soin`, `a.poison`, `a.infect`, `a.colosse`… remis à `{}` chaque nuit |
| `comp`, `custom`, `va` | compo `{rôle: nombre}`, rôles maison, variante |
| `used`, `comU`, `plus`, `noPow` | pouvoirs utilisés, cartes jouées par le Comédien, potions en plus, Ancien tué par les siens |
| `q` | suites à régler après une mort (`chasseur`, `colosse`, `cap`, `tamb`, `bouc`, `serv`, `role`, `ipl`, `bour`), une par une |
| `dawn` | morts et infos de l'aube, avant d'être appliquées par `A.apply()` |
| `lovers` `tri` `cap` `tamb` `capW` `tambW` `corbeau` `rust` `sect` `sectT` `mid` `center` `com3` `hors` | amoureux, trompé, Capitaine, Tambour (`W` : successeur au prochain réveil), corbeau, loup contaminé par le Chevalier, groupe du Sectaire, cartes du centre d'origine et actuelles, cartes du Comédien, cartes sorties du jeu |
| `ev` | cartes du Tambour jouées : `{id, s: jour d'effet, who, off, fait}` |
| `acc` `voted` `cond` `ban` | accusations et voix, vote passé, condamnés du jour, privés de vote par le Bouc |
| `log` | le récit : `{w: 'Nuit 2', t: phrase, d: précision, m: 1 au réveil}` |

Fiche d'une partie finie : `fiche()` dans 11. Stockage du téléphone : `carnet-meneur-1` et `-hist`, `-perso`, `-reg`, `-plis`, `-ph-<rôle>`.
**Ne jamais renommer ces clés ni un champ enregistré** : des parties existent déjà. Un ancien format se rattrape dans `old()` ou `relire()`.

### Pour ajouter…

- **un rôle** : `R0` (02), `RG` (03), `AIDE` (06), `img/<id>.webp` ; s'il agit la nuit : `ORDER` et `ORD0` (20), `N` (50), effet dans `dawn()`
  (22), phrases `DIT` et `RIEN` (24), décors `t-` et `c-` ; son poids dans `POIDS` (40)
- **une carte du Tambour** : `EV` (05), rappels `RAP`, joueurs concernés `QUI`, écran `effet()` (51)
- **une variante** : `VAR` et `VAJ` (04), effets dans 26 et là où `estVa('id')` est lu
- **une cause de mort** : `TUE` et `FINS` (24)
- **une image** : la poser dans `img/`, elle est trouvée toute seule. Carte : `dessins/carte.py`. Décor : `dessins/decor.py`
- **une section qui se réduit** : `sec(clé, titre, contenu, { n, res, def })` ; son état est retenu sous `clé`
- **un bouton** : `btn(action, texte, valeur, classes, attributs)` et l'action dans 81 à 84

## Règles choisies par la table (elles priment sur les livrets)

- Ordre : Salvateur en premier ; loups spéciaux un par un puis toute la meute en nuit 0 ; toute la meute ensemble les autres nuits.
- Un rôle vivant sans pouvoir, ou une carte restée au centre, est **quand même appelé**, sans effet, pour ne rien trahir.
- Infection perdue si le Salvateur protège, ou si l'Ancien ou le Marionnettiste encaisse sa première attaque.
- Ancien protégé : ne perd pas de vie. Chevalier sauvé : ne contamine pas. Le loup contaminé joue sans savoir que son pouvoir est sans effet.
- Le Salvateur protège aussi de la seconde victime du Grand Méchant Loup ; celui-ci la perd seulement si un loup est mort.
- Colosse dévoré : il emporte un loup tout de suite, loups éveillés ; la Sorcière ne peut sauver aucun des deux.
- Ange : gagne s'il meurt au premier tour (vote, loups, poison), sans vote d'ouverture ; amoureux, il est simple villageois.
- Capitaine élu après la nuit 0 ; mort de jour, son successeur est désigné au réveil suivant. Il nomme le Tambour.
- À sa mort, on annonce : infecté ou non, Enfant Sauvage transformé ou non, choix du Chien-Loup.
- Loups à égalité avec les autres : la partie continue, un bouton permet d'arrêter.
- Pas tranché : ce qui tue le Singe Savant (aujourd'hui : cartes Loup, Enfant Sauvage transformé, Chien-Loup côté loups ; pas un infecté).

## Pièges

- Les écrans sont des chaînes HTML : tout texte saisi passe par `esc()`. Dans le récit, un prénom passe par `G()` (gras) et la phrase par `dit()`.
- Apostrophes `’` et espaces insécables dans les textes affichés ; les tests comparent au caractère près.
- `content-visibility` cache les longues listes aux captures pleine page.
- Tests : avec un hasard fixé, V8 change parfois l'ordre des tirages ; `hasard.py` coupe donc son compilateur. Dans
  `hors_ligne.py`, ne pas utiliser `route()` : Playwright réinstallerait `sw.js` à chaque page.
- `sw.js` range chaque image avec son empreinte : seules les images changées sont retéléchargées. Ne pas ajouter de version à la main.
