# 🐍 SPLIT SNAKE

Snake avancé en HTML/CSS/JS, **sans dépendance ni build**. Deux serpents, split/fusion,
vol avec carburant, terrains à effets, mode survie volcanique, 30 succès, skins importables,
classement local.

## Sommaire
1. [Contexte](#1-contexte) · 2. [Lancement](#2-lancement) · 3. [Arborescence](#3-arborescence)
4. [Blocs → fichiers](#4-blocs--fichiers) · 5. [Conventions](#5-conventions)
6. [Où modifier quoi](#6-où-modifier-quoi) · 7. [Modèle de données](#7-modèle-de-données)
8. [Boucle de jeu](#8-boucle-de-jeu) · 9. [Ajouter du contenu](#9-ajouter-du-contenu)
10. [Pièges](#10-pièges)

## 1. Contexte
| Élément | Valeur |
|---|---|
| Stack | HTML5 Canvas 2D, CSS3, JS ES2020 (scripts classiques, pas de modules) |
| Build | aucun |
| Dépendances | aucune (Google Fonts optionnel) |
| Persistance | `localStorage` (succès, stats, records, skins, audio) |
| Langue | français |

Règle en une phrase : le serpent vert (flèches) peut se scinder (`Espace`) en un serpent rose
(WASD) ; chacun vole (`Q`/`E`) en consommant du carburant ; le terrain porte des cases à effets ;
la carte Volcan impose de survivre 2 minutes à une éruption qui modifie la grille en direct.

## 2. Lancement
```bash
python3 -m http.server 8000   # → http://localhost:8000
```
GitHub Pages : `Settings → Pages → Source: main / root`.

## 3. Arborescence
```
index.html · README.md · .gitignore
css/01-theme · 02-background · 03-menu-shell · 04-components · 05-achievements · 06-game-view · 07-responsive
js/03-config · 04-state · 05-audio · 06-background · 07-skins · 08-achievements · 09-mapgen
   10-terrain · 11-snakes · 12-volcano · 13-render · 14-loop · 15-menu-ui · 16-events · 17-boot
```

## 4. Blocs → fichiers
| Bloc | Fichier | Rôle |
|---|---|---|
| 1.1 → 1.7 | `css/01` → `css/07` | thème, fond, menu, composants, succès, vue de jeu, responsive |
| 2.1 → 2.3 | `index.html` | DOM et tous les `id` référencés par le JS |
| 3 | `js/03-config.js` | **constantes d'équilibrage**, terrains, catalogue de cartes |
| 4 | `js/04-state.js` | helpers `$`/`on`, PRNG, état global, accès grille |
| 5 | `js/05-audio.js` | table `SOUNDS`, volumes, musique |
| 6 | `js/06-background.js` | serpents décoratifs du fond |
| 7 | `js/07-skins.js` | couleurs, skins image, planche 3 cases, aperçu |
| 8 | `js/08-achievements.js` | 30 succès, stats, records pondérés |
| 9 | `js/09-mapgen.js` | génération procédurale des 6 cartes |
| 10 | `js/10-terrain.js` | mise à l'échelle et rendu du terrain en cache |
| 11 | `js/11-snakes.js` | move, split, vol, fusion, collisions, tick |
| 12 | `js/12-volcano.js` | événements du mode survie |
| 13 | `js/13-render.js` | lissage, décor, serpents, scène |
| 14 | `js/14-loop.js` | HUD, `loop`, `prepare`, `launch`, pause |
| 15 | `js/15-menu-ui.js` | construction et synchro du menu |
| 16 | `js/16-events.js` | tous les `addEventListener` |
| 17 | `js/17-boot.js` | `boot()` et démarrage |

## 5. Conventions
- Scripts **classiques** : les `const`/`let` de premier niveau sont partagés entre fichiers.
  L'ordre des `<script>` dans `index.html` est **contractuel** (03 → 17), sans `defer`/`async`.
- Scripts en fin de `<body>` : `04-state.js` accède au DOM dès son exécution.
- Un fichier = un bloc ; conserver les commentaires `/* 9.4c */`.
- Trois couches canvas : terrain statique `tC`, dynamique volcan `dC`, scène `cv`.
- Aléatoire **déterministe** : gameplay via `rnd()` (mulberry32 semé par la graine).
  `Math.random()` réservé au décoratif.

## 6. Où modifier quoi
| Je veux… | Fichier | Repère |
|---|---|---|
| vitesse, durée de survie, carburant | `js/03-config.js` | 3.1 / 3.2 |
| ajouter un terrain | `03-config` (3.4) + `10-terrain` (10.3) + `11-snakes` (11.6) | constante, dessin, effet |
| ajouter une carte | `03-config` (`MAPS`) + `09-mapgen` (9.8) + `index.html` | + option `boardMapSel` |
| ajouter un succès | `js/08-achievements.js` | `ACHS` puis `unlock("id")` |
| brancher des sons | `js/05-audio.js` | 5.1 : remplacer `null` par un chemin |
| look du serpent | `js/13-render.js` | 13.3 |
| HUD | `js/14-loop.js` (14.2) + `index.html` | ids `uS`, `uC`, `uV`… |
| raccourcis clavier | `js/16-events.js` | 16.6 |
| score / records | `js/08-achievements.js` | 8.5 |
| mobile | `css/07-responsive.css` | |

## 7. Modèle de données
`grid` = `Uint8Array(COLS*ROWS)` ; valeurs `NONE|WALL|SAND|LAVA|ICE|BOOST|POIS|UPDR|WATER` ;
index `ix(x,y)` ; lecture **toujours** via `at(x,y)` (intègre la couche dynamique `dyn`).

Serpent (`sn[0]` vert, `sn[1]` rose) : `b` (cellules, `b[0]` = tête), `alt` (0 sol / 1 vol),
`curH` (altitude visuelle lissée), `d`/`nd` (direction), `fuel` (ms), `cd` (ticks avant
déplacement), `boostUntil`/`freeUntil`, `pts` (positions lissées du rendu).

Phases : `menu` → `ready` → `play` → `over`, plus `paused`.

## 8. Boucle de jeu
```
loop(now)                        [14.3]
 ├─ fuel(dt) / easeVisuals(dt)   [11.5]
 ├─ volc(now)  si survie         [12.1]
 ├─ tick(now)  tous les STEP ms  [11.8] → move() [11.6] puis hit() [11.7]
 ├─ draw(now)                    [13.4]
 └─ hud(now)                     [14.2]
```

## 9. Ajouter du contenu
**Carte** : entrée dans `MAPS` → fonction `mMaCarte()` + branche dans `genMap()` →
`<option>` dans `#boardMapSel` → texte de briefing dans `prepare()`.
**Succès** : objet dans `ACHS` (`h:1` = caché) → appel `unlock("mon-id")` au bon endroit.

## 10. Pièges
- Réordonner les `<script>` → `ReferenceError`.
- Déclarer deux fois le même `const` dans deux fichiers → erreur globale.
- Lire `grid[ix(x,y)]` en mode volcan au lieu de `at(x,y)`.
- `Math.random()` dans la génération → casse la reproductibilité par graine.
- Changer `COLS`/`ROWS` sans `fit()` puis `renderTer()`.
- Oublier `dDirty = true` après un `setD()`.





## Publication

- mkdir split-snake && cd split-snake

créer les fichiers ci-dessus

- git init && git add . && git commit -m "feat: Split Snake modulaire (blocs 1-17)"

- gh repo create split-snake --public --source=. --push

sans GitHub CLI :

-git remote add origin https://github.com/<user>/split-snake.git

-git branch -M main && git push -u origin main
