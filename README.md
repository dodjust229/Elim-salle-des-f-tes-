# ELIM Salle des Fêtes Cotonou

Site vitrine multilingue (français, anglais, allemand, espagnol), construit avec Node.js, Express, HTML, CSS et JavaScript.

## Installation et lancement
```bash
npm ci
npm start
```
Le script `postinstall` génère les variantes d'images, le favicon, l'image Open Graph et les couleurs de marque. Pour relancer manuellement : `npm run images:build`. Contrôle de syntaxe : `npm run check`.

## Réservation
Le formulaire valide les champs dans le navigateur puis prépare un message WhatsApp au +229 67 67 46 81. Le visiteur relit le message et l'envoie lui-même. Le site ne stocke aucune donnée, n'envoie aucun e-mail et ne confirme pas une réservation. Aucune variable Neon, PostgreSQL ou Resend n'est nécessaire.

## Ressources
Les photos et le logo originaux sont conservés dans `assets/originals/`. Le script `scripts/optimize-images.js` génère les dérivés AVIF/WebP, le favicon, l'image Open Graph et les couleurs extraites du logo. Sept photos distinctes et le logo sont présents ; le dernier aperçu est un doublon de la photo blanc et doré.

## Infrastructure
Render : https://elim-salles-des-fetes.onrender.com
Dépôt : https://github.com/dodjust229/Elim-salle-des-f-tes-
