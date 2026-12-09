# Images de production

- Sources : `ELIM-Photos-et-identite/` (photos WhatsApp) et `assets/originals/` (aperçus décoration, logo).
- Manifeste : `src/media.js` — pour chaque photo : identifiant, source, recadrage `[gauche, haut, droite, bas]` en fractions, espace (`ground`, `first`, `building`…), catégories de galerie, clé du texte alternatif (`media.*` dans les locales).
- Génération : `npm run images:build` (sharp) → `public/images/<id>-<largeur>.webp` (480/960/1600 px max), logo WebP/PNG, image Open Graph 1200×630, `public/images/manifest.json`.
- Logo : `assets/brand/elim-logo-transparent.png`, extrait de `preview (7).webp` sans la bande d'anciens numéros, fond rendu transparent.

## Photos écartées

| Source | Raison |
|---|---|
| WA0050 | Invités identifiables |
| WA0032 | Personnel au premier plan |
| WA0065, WA0018 | Doublons |
| WA0051 | Qualité insuffisante |
| Capture voiture, prospectus | Pas des photos du lieu |
| Vidéo 360×640 | Non utilisée (résolution faible) |

## Manques

- Aucune photo de l'esplanade extérieure.
- Aucune photo de mariage, anniversaire, gala, conférence ou événement d'entreprise identifiable comme tel.
