# Configuration externe — ELIM Salle des Fêtes

## Réservation WhatsApp

Le formulaire est validé côté serveur puis redirige vers WhatsApp au +229 67 67 46 81 avec les informations saisies préremplies. Le visiteur relit le message et appuie lui-même sur **Envoyer**.

- Aucune base PostgreSQL ou Neon n'est requise.
- Aucun service SMTP ou e-mail transactionnel n'est requis.
- Le site ne conserve pas les demandes.
- Une demande ne constitue jamais une réservation confirmée.

## Variables Render

Configurer uniquement :

- `NODE_ENV=production`
- `SITE_URL=https://elim-salles-des-fetes.onrender.com`
- `TRUST_PROXY=1`

Le port est fourni automatiquement par Render.

## Infrastructure

- GitHub : `dodjust229/Elim-salle-des-f-tes-`, branche `main`.
- Render : service existant `elim-salles-des-fetes`.
- URL : `https://elim-salles-des-fetes.onrender.com`.

Ne pas créer de nouveau service Blueprint à partir de `render.yaml` : conserver le service existant et son plan actuel.
