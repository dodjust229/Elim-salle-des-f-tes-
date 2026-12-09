# État du projet — ELIM Salle des Fêtes

**Mise à jour : 9 décembre 2026** (branche `claude/epic-goodall-dvl2wq`, non déployée)

## Contenu

- Site Express/EJS en 4 langues (FR référence, EN, DE, ES).
- Pages : accueil, catalogue, événements, décorations, galerie (filtres `?cat=`), à propos, demande de réservation, contact, mentions légales, confidentialité, 404 et page d'erreur.
- Catalogue : rez-de-chaussée (200 pers., dès 500 000 FCFA), premier étage (150 pers., dès 400 000 FCFA), esplanade (200–300 pers., dès 300 000 FCFA), tableau comparatif, mention « conditions négociables ».
- Galerie : 25 photos réelles recadrées (filigranes et logos retirés), 5 catégories.
- Contacts : +229 01 92 08 65 48 (principal, WhatsApp), +229 01 67 67 46 81, elimsalles@gmail.com, facebook.com/elimsalles.

## Contrôles sur cette révision

- `npm test` : 40/40.
- `npm run check` : tous les contrôles statiques passent.
- Rendu vérifié par captures Playwright (bureau 1366 px, mobile 390 px), sans erreur console.

## Infrastructure (inchangée)

- GitHub `dodjust229/Elim-salle-des-f-tes-`, Render `elim-salles-des-fetes` (auto-deploy sur `main`).

## Points ouverts

Voir `docs/AUDIT.md`, section « Questions pour le propriétaire ».
