# ELIM Salle des Fêtes Cotonou

Site vitrine multilingue (français, anglais, allemand, espagnol), construit avec Node.js, Express, HTML, CSS et JavaScript.

## Installation et lancement
```bash
npm ci
npm run images:build
DATABASE_URL="postgresql://..." npm start
```
Contrôle de syntaxe : `npm run check`.

## Variables Render
- `DATABASE_URL` : connexion PostgreSQL Neon avec SSL.
- `RESEND_API_KEY` : clé API Resend pour les notifications.
- `RESEND_FROM` : adresse expéditrice vérifiée chez Resend.
- `PORT` : fourni par Render.

Le formulaire enregistre les demandes dans `reservation_requests` et envoie une notification à elimsalles@gmail.com lorsque Resend est configuré. Un échec d'e-mail ne supprime pas la demande.

## Ressources
Les originaux sont conservés dans `assets/originals/`. Le script `scripts/optimize-images.js` génère les dérivés AVIF/WebP, le favicon, l'image Open Graph et les couleurs de marque. Sept photos distinctes et le logo sont actuellement présents ; une huitième photo distincte reste à fournir.

## Infrastructure
Render : https://elim-salles-des-fetes.onrender.com
Dépôt : https://github.com/dodjust229/Elim-salle-des-f-tes-

Neon : le mot de passe actuellement configuré dans Render échoue avec PostgreSQL 28P01 ; le formulaire ne sera validé en production qu'après correction.
