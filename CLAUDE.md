# Notes de travail : Fiches RP

Site public des personnages de Nono : https://nonomisu.github.io/fiches-rp/ (GitHub Pages, branche `main`). Une seule page, `index.html`, une `<div class="fiche" data-char="…">` par personnage.

- **Nono modifie ses fiches lui-même depuis le site** : `index.html` et les images peuvent changer à tout moment sur `main`. Toujours `git pull` juste avant de modifier et avant de pousser, ne jamais écraser une fiche. Ne changer le contenu des fiches que s'il le demande.
- **Mode modification** (`modifier.js`, `modifier.css`, chargés seulement à l'appui sur « Modifier ») : le formulaire lit la dernière version sur GitHub, réécrit seulement les rubriques changées et enregistre textes et images en un seul commit sur `main`.
  Clé GitHub « fine-grained » limitée à ce dépôt (Contents : Read and write), créée par Nono et gardée dans le navigateur de chaque appareil. **Jamais de clé dans le dépôt.** Commits signés avec l'adresse masquée de GitHub.
- Le formulaire et « Reprendre ma fiche RP » (Iloh Khurdan, `fpReadRP`) lisent tous deux la structure de la page : garder les titres de rubriques, les classes et les tracés des icônes. Nouvelle rubrique ou icône : l'ajouter dans `modifier.js` et dans Iloh Khurdan. Les malus ont aussi une icône au choix (facultative), placée avant leur nom.
- **Titres** (`{lettre}-titres`, clé `titres`) : rubrique pliable au-dessus de « Fiche de jeu », seulement sur Tamachag, Khokkutsai, Ankhbayar, Tengis et Davaajav (demande de Nono). Reprise par Iloh Khurdan. `opt` dans `LISTS` : une fiche sans cette rubrique reste modifiable.
- **Bonus des fiches de jeu** (`REGLE` dans `modifier.js`, code commun avec Iloh Khurdan et Chasse aux Yokais, à modifier partout à la fois) : aptitude +50 par point ; compétence et arme +100, +200 ou +300 selon le niveau ; résistance (+) +100, (++) +300 ; malus −300. Le formulaire demande les points ou le niveau, le bonus est calculé. Toute compétence, arme et résistance de la page porte son niveau dans `<small>` (résistance : `<small class="niv">`, affiché à côté du nom).
- Âge : `data-born` (« AAAA-MM-JJ », ou « AAAA-MM- » si le jour est inconnu) le fait avancer d'un an à chaque anniversaire (`calculerAges`, `ageDe`), comme `fpYears` dans Iloh Khurdan. Un âge en toutes lettres reste fixe.
- `data-iloh="non"` sur une image de galerie : moment de couple, jamais repris dans Iloh Khurdan.
- `<meta name="build">` : date de la version (AAAAMMJJhhmmss, UTC), à avancer à chaque changement de la page ou du formulaire ; elle déclenche le bouton « Nouvelle version ».
- Tests : `python3 -m http.server 8766`, puis `node dev/tests/modifier.js 420` et `1280` (faux GitHub en mémoire, dépôt khurdan à côté).
