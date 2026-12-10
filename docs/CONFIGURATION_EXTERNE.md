# Configuration externe — ELIM Salle des Fêtes

## Réservation WhatsApp

Le formulaire est validé côté serveur puis redirige vers `https://wa.me/2290192086548` avec les informations préremplies. Le visiteur relit et appuie lui-même sur **Envoyer**. Aucune base de données, aucun SMTP ; une demande n'est jamais une réservation confirmée.

## Variables Render

- `NODE_ENV=production`
- `SITE_URL=https://elimevents.com`
- `TRUST_PROXY=1`

Le port est fourni par Render. Si `SITE_URL` manque en production, le site utilise `https://elimevents.com` et écrit un avertissement dans les journaux.

## Infrastructure

- GitHub : `dodjust229/Elim-salle-des-f-tes-`, branche `main` (déployée automatiquement).
- Render : service existant `elim-salles-des-fetes`. Ne pas créer de second service depuis `render.yaml`.
- Domaine : `elimevents.com` et `www.elimevents.com`, enregistrements CNAME dans Cloudflare en mode « DNS only » vers Render.
