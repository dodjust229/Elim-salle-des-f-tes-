# ELIM Salle des Fêtes Cotonou

Site vitrine multilingue (français, anglais, allemand, espagnol) construit avec Node.js, Express, HTML, CSS et JavaScript.

## Exécution locale
```bash
npm install
DATABASE_URL="postgresql://..." npm start
```
Contrôle de syntaxe : `npm run check`.

## Variables Render
- `DATABASE_URL` : chaîne PostgreSQL Neon, à conserver secrète.
- `RESEND_API_KEY` : clé API Resend pour les notifications.
- `RESEND_FROM` : adresse expéditrice validée chez Resend.
- `PORT` : fourni par Render.

Le formulaire enregistre les demandes dans `reservation_requests`. Les notifications sont envoyées à elimsalles@gmail.com lorsque Resend est configuré. Un échec d'e-mail ne supprime pas la demande stockée.

## Routes
Pour chaque langue : accueil, lieu, événements, décorations, galerie, réservation, contact, mentions légales et confidentialité. Les chemins traduits sont gérés dans `public/app.js`.

## Infrastructure existante
Render : https://elim-salles-des-fetes.onrender.com
Neon PostgreSQL : connexion configurée dans Render. Le mot de passe actuellement déployé doit être corrigé avant de valider le formulaire en production.

## Ressources nécessaires avant livraison finale
Placer le logo original et les huit photographies dans `assets/originals/`. Aucune image générique ne doit être utilisée comme photo du lieu. Confirmer les mentions d'identification légale et la durée de conservation des demandes.
