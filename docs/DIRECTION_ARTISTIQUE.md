# Direction artistique — diagnostic et mise en œuvre

**Mise à jour du 9 décembre 2026 — branche `claude/epic-goodall-dvl2wq`.** La direction artistique décrite ici est **appliquée** dans `public/css/styles.css` et `public/js/pro.js` : voir la section 9 pour ce qui a été réalisé. Les sections 1 à 8 conservent le diagnostic initial (fait sur le commit 67cc1a7, avant mise en œuvre) ; leurs numéros de ligne `css:<ligne>` renvoient à cet état antérieur de la feuille.

Références : `public/css/styles.css` (noté `css:<ligne>`), `public/js/main.js`, `public/js/pro.js`, vues `src/views/**`.

---

## 1. Ce que dit le logo

Analyse des pixels de `assets/brand/elim-logo-transparent.png` (pixels colorés uniquement) :

| Couleur | Valeur mesurée | Part | Rôle dans le logo |
|---|---|---|---|
| Rouge ELIM | `#CF2B2F` | ≈ 70 % | Lettrage « Elim » : couleur dominante |
| Vert ELIM | `#2E904F` | ≈ 25 % | Couronne, « i » et « SALLE DES FÊTES » |
| Gris ardoise | `#6A6B6A` | ≈ 5 % | « Cotonou » |

Le logo ne contient **ni or, ni crème, ni brun**.

Lisibilité (contraste WCAG mesuré) :

| Usage | Contraste | Verdict |
|---|---|---|
| Rouge `#CF2B2F` sur crème `#F6F1E7` | 4,62 | Texte courant OK (limite) |
| Blanc sur rouge `#CF2B2F` | 5,20 | Bouton OK |
| Blanc sur rouge foncé `#A8202A` | 7,23 | Bouton très lisible |
| Vert `#2E904F` sur crème | 3,57 | **Insuffisant pour du texte** : grand texte, icônes, décor seulement |
| Vert foncé `#23733F` sur crème | 5,19 | Texte et liens OK |
| Rouge `#CF2B2F` sur fond sombre `#14110D` | 3,62 | **Insuffisant** : à éclaircir en mode sombre |
| Rouge éclairci `#E2575A` sur fond sombre | 5,15 | OK |
| Vert éclairci `#5CB87A` sur fond sombre | 7,70 | OK |

## 2. Écart principal : la palette du site n'est pas celle du logo

- `css:1-6` annonce une « palette construite autour de l'identité » faite d'« encre profonde, or chaud, crème ». Ce n'est pas le cas : l'or (`--gold #8a6522`, `css:20-23`) est la couleur d'accent de tout le site, alors qu'il est absent du logo.
- Le rouge et le vert du logo n'apparaissent **nulle part** dans l'interface. Les seules teintes proches sont des couleurs d'état sans lien avec la marque : `--danger #a8321f` et `--success #2f6b46` (`css:29-30`).
- `--focus #1f5fbf` (`css:28`) est un bleu étranger à l'identité. Garder un focus très visible reste nécessaire, mais il peut être construit sur la palette.
- Des ors codés en dur contournent les jetons : `#c9a24a`, `#e0bb67` et `#ecd49c` dans le bandeau CTA (`css:794-804`). L'interface a ainsi **deux ors différents** pour le même rôle de bouton principal.
- Résultat visible : la seule touche de rouge et de vert de la page est le logo lui-même. Il paraît « posé » sur un site d'une autre marque, et la plaque crème du pied de page sombre (`css:941`) accentue cet effet.

**À corriger :** reconstruire les jetons autour du rouge et du vert ELIM, avec des neutres complémentaires. Le rouge devient l'action principale et l'accent rare ; le vert sert aux confirmations, aux icônes et aux détails ; les neutres occupent l'essentiel de la surface. L'or disparaît ou ne garde qu'un rôle de filet très ponctuel. Il faudra aussi distinguer clairement l'erreur (`--danger`) du rouge de marque : icône + texte, et une teinte plus orangée.

## 3. Liquid Glass : quasi absent, et désactivé sur mobile

| Emplacement | État actuel | Écart |
|---|---|---|
| En-tête bureau (`css:224-229`, `css:701`) | Fond crème à 88-92 % + `blur(12px)` sur toute la largeur | Effet « barre floutée » générique : pas de bordure fine lumineuse, pas de reflet, pas de profondeur |
| En-tête mobile (`css:714-715`) | `backdrop-filter: none` | **Aucun verre sur téléphone.** Le flou avait été retiré parce qu'il cassait le menu plein écran (il crée un bloc conteneur pour `position: fixed`) |
| Bouton `.btn-glass` (`css:677-678`) | Blanc à 10 % + bordure blanche, sans flou | Transparent, pas « verre » |
| Panneau Réglages (`css:632`) | Opaque (`--bg-elev`) | Candidat naturel au verre |
| Barre d'actions mobile `.quickbar` (`css:866-878`) | Opaque à 96 %, collée au bord | Candidat idéal : pastille flottante en verre |
| Étiquettes photo (`css:966`, `css:1101`) | Noir à 70 % + `blur(6px)` | Correct, mais style isolé, non relié à un système |
| Visionneuse (`css:370`) | Fond noir à 94 % | Les commandes pourraient être en verre |

Il manque aussi un système commun : aucun jeton `--glass-*` (fond, bordure, reflet, flou), aucun repli `@supports not (backdrop-filter)`, et aucune prise en compte de `prefers-reduced-transparency` ou du confort « contraste élevé » (le verre doit y redevenir opaque).

**À corriger :**
- Créer des jetons de verre.
- Appliquer le verre à quatre familles seulement : navigation (pastille flottante au-dessus du hero), panneau Réglages, barre d'actions mobile et boutons secondaires posés sur photo.
- Sur mobile, placer le flou sur un pseudo-élément de l'en-tête et non sur l'en-tête lui-même : le menu plein écran reste fonctionnel.
- Garder toutes les sections de contenu en surfaces pleines.

## 4. Boutons : hiérarchie correcte, identité absente, définitions dispersées

- Le composant `.btn` est défini **trois fois** : base (`css:201-221`), « couche premium » (`css:671-678`) et surcharges locales (`css:802-803` pour le bandeau CTA, `css:877` pour la barre mobile). Le rendu d'un bouton dépend donc de l'endroit où il se trouve.
- Le bouton principal est or (`--accent`) ; dans le bandeau CTA, il est d'un autre or (`#c9a24a`).
- États : survol = assombrissement + `translateY(-1px)`, clic = `scale(.975)`. Aucun état spécifique au clavier sur les boutons : seul le `:focus-visible` global (`css:195`) s'applique.
- Le bouton WhatsApp n'a pas de traitement propre. Il est rendu tantôt « outline », tantôt « glass » selon les pages (`home.ejs`, `venue.ejs:163`, `contact.ejs`).

**À corriger :**
- Une seule définition des boutons, avec trois niveaux :
  - principal : rouge ELIM plein, léger reflet intérieur, ombre teintée ;
  - secondaire : verre ou contour neutre ;
  - tertiaire : lien texte souligné en vert.
- Des états survol, appui, focus et désactivé travaillés, avec la même courbe de mouvement partout.
- Le bouton WhatsApp en secondaire cohérent sur toutes les pages.

## 5. Motion design : base saine, sans système

Ce qui existe et peut être gardé :
- l'apparition au défilement (`pro.js` ; `css:886-896`), limitée aux éléments sous la ligne de flottaison ;
- la séquence d'ouverture du titre (`seq-in`) ;
- le léger zoom du hero (`css:759`, 22 s, une seule fois) ;
- les entrées échelonnées du menu mobile (`css:731-737`) ;
- le respect de `prefers-reduced-motion` (`css:891`).

Écarts :
- **Pas de jetons de mouvement.** Les durées sont éparpillées (220 ms, 0,3 s, 0,32 s, 0,35 s, 0,38 s, 0,5 s, 0,7 s, 0,9 s, 0,95 s), avec deux courbes. Le mouvement ne « sonne » donc pas d'une seule voix.
- **Changement d'état de l'en-tête abrupt :** `main.js:133` bascule `.is-scrolled` à 24 px et le fond change d'un coup (`css:701`). Il n'y a ni transition du fond ni rétrécissement.
- **Aucune transition entre pages.** Les View Transitions entre documents (`@view-transition { navigation: auto; }`, sans JavaScript) permettraient un fondu enchaîné discret, ignoré par les navigateurs qui ne le gèrent pas.
- **Images peu vivantes :** seul `.mosaic-item` zoome au survol (`css:1100`). Les photos du catalogue, de la galerie et des cartes d'espaces sont statiques, et rien n'accompagne leur apparition.
- **Micro-interactions inégales :** les cartes d'événements et d'espaces se soulèvent au survol (`css:1061`, `css:1080`), mais les cartes de contact et les cellules de galerie ne réagissent pas de la même façon.

**À corriger :**
- Deux ou trois durées et une courbe principale, définies en jetons.
- Un en-tête qui passe en douceur de transparent à verre.
- Un fondu entre pages.
- Une apparition des photos par léger dévoilement (masque et échelle de 1,04 à 1), une seule fois.
- Des réactions de survol homogènes, désactivées au toucher et en mouvement réduit.

## 6. Cohérence d'ensemble

- **Dette de structure :** `styles.css` (1 170 lignes) empile trois couches qui se corrigent l'une l'autre : base `css:1-654`, « couche premium » `css:655-919`, « couche 2026-12 » `css:920-1170`. On y trouve aussi 8 `!important`. Ajouter une quatrième couche « direction artistique » rendrait l'ensemble incohérent. Il faut au contraire **réécrire les jetons et les composants à leur place** et supprimer les doublons.
- **Pages :** les écarts ci-dessus touchent toutes les pages de la même façon, puisque toutes partagent l'en-tête, les boutons, les cartes et le pied de page. Points propres à certaines pages :
  - Accueil : le dégradé noir sous l'en-tête transparent (`css:697-700`) est à remplacer par la pastille de verre.
  - Catalogue : le bloc « photos à venir » de l'esplanade est un aplat sombre doré, à refaire avec la nouvelle palette.
  - Galerie : la barre de filtres collante est un bon candidat au verre léger.
  - Réservation : le bouton d'envoi et les étapes numérotées sont en or.
  - Pied de page sombre : la plaque crème derrière le logo est à revoir pour que le rouge et le vert lisent bien sans « étiquette ».
- **Typographie :** Fraunces (titres) et Manrope (texte) sont auto-hébergées et conviennent à un lieu de réception haut de gamme. À garder ; seuls des réglages de graisse et d'interlignage seraient utiles.
- **Ce qui respecte déjà la direction et doit être conservé :** la place donnée aux photos, les respirations entre sections, l'alternance de fonds clairs et sombres, les thèmes clair/sombre et les 3 conforts, et l'absence de dégradés criards ou de formes fantaisistes.

---

## 7. Proposition de palette (à valider avant mise en œuvre)

| Jeton | Clair | Sombre | Usage |
|---|---|---|---|
| `--brand-red` | `#B3242A` | `#E2575A` | Bouton principal, indicateur de navigation active, prix « à partir de » |
| `--brand-red-strong` | `#8F1C22` | `#EC7A7C` | Survol, appui |
| `--brand-red-tint` | `#F8E6E4` | `#2A1516` | Fonds discrets (pastilles, sélection) |
| `--brand-green` | `#23733F` | `#5CB87A` | Coches « inclus », icônes, liens tertiaires, focus |
| `--brand-green-deco` | `#2E904F` | `#2E904F` | Filets, puces, détails décoratifs (pas de texte) |
| `--brand-green-tint` | `#E5F1E8` | `#13221A` | Fond « inclus », confirmation |
| `--ink` | `#1E1D1B` | `#F3F0EA` | Texte |
| `--slate` | `#5F605F` | `#A9AAA8` | Texte secondaire (dérivé du gris du logo) |
| `--bg` | `#FAF7F2` | `#121110` | Fond : ivoire plus neutre que l'actuel crème jaune, qui jure avec le rouge |
| `--bg-elev` | `#FFFFFF` | `#1B1A18` | Cartes |
| `--bg-sunken` | `#F1ECE4` | `#0C0B0A` | Sections alternées |

Contrastes vérifiés : rouge sur ivoire 6,1 ; blanc sur bouton rouge 6,6 (8,9 au survol) ; vert sur ivoire 5,5 ; gris secondaire 5,9 ; rouge et vert éclaircis sur fond sombre 5,2 et 7,7. En mode sombre, le bouton rouge `#E2575A` porte un texte **sombre** (5,2) : un texte blanc n'y atteindrait que 3,7.

Répartition visée : environ 85 % de neutres, 10 % de rouge (actions et accents rares), 5 % de vert (détails). Ce choix évite un site « aux couleurs du drapeau » tout en restant immédiatement associé au logo.

## 8. Plan de mise en œuvre proposé

1. Jetons couleur, verre et mouvement ; suppression des ors codés en dur.
2. Composant bouton unique, à trois niveaux.
3. En-tête en pastille de verre (bureau et mobile), panneau Réglages et barre mobile en verre.
4. Motion : jetons, en-tête progressif, transitions entre pages, dévoilement des photos, survols homogènes.
5. Passage page par page : accueil, catalogue, galerie, événements, à propos, contact, réservation et pied de page, en FR/EN/DE/ES, clair/sombre et 3 conforts.
6. Fusion des trois couches CSS en une feuille cohérente, sans changement de rendu non voulu.
7. Vérification : tests, captures bureau et mobile, contrastes WCAG, mouvement réduit, navigateurs sans `backdrop-filter`.

---

## 9. Mise en œuvre (9 décembre 2026)

Appliquée dans `public/css/styles.css` et `public/js/pro.js` ; aucun contenu, aucune traduction et aucune route n'ont changé.

- **Palette du logo** : jetons `--brand` (rouge), `--leaf` (vert), neutres ivoire / anthracite et gris du logo. Les anciens jetons or sont supprimés et chaque composant a reçu un rôle : rouge pour l'action principale, les prix, le lien actif, les numéros ; vert pour les icônes, les coches, les étapes, les liens texte et le focus ; neutres partout ailleurs. Seules les pastilles « couleurs de décoration » gardent l'or, car elles décrivent des décors réels.
- **Verre** : jetons `--glass-*` ; en-tête en pastille flottante (sombre sur la photo d'accueil, claire après défilement), panneau Préférences, barre d'actions mobile flottante, barre de filtres de la galerie, boutons secondaires. Les sections de contenu restent pleines. Repli opaque sans `backdrop-filter`, avec `prefers-reduced-transparency` et en confort « contraste élevé ».
- **Boutons** : une seule définition à trois niveaux (principal rouge, secondaire verre/contour, tertiaire lien vert), états survol, appui, focus et désactivé ; doublons et surcharges locales supprimés.
- **Mouvement** : jetons `--dur-1/2/3`, apparition progressive au défilement étendue à la galerie, dévoilement discret des photos (échelle 1,06 → 1), filet d'accroche qui se trace, en-tête qui passe en douceur au verre, fondu entre pages (View Transitions), micro-interactions homogènes. Tout est désactivé avec `prefers-reduced-motion` ; survols neutralisés sur écrans tactiles.
