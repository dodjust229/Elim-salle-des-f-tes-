# ELIM Salle des Fêtes — Cotonou

Site vitrine multilingue (FR / EN / DE / ES) pour ELIM Salle des Fêtes à Cotonou.

- **Stack** : Node.js 20+, Express 4, EJS, CSS et JavaScript natifs.
- **Pages** : accueil, lieu, événements, décorations, galerie, demande de réservation, contact, mentions légales et confidentialité — en quatre langues.
- **Réservation** : validation côté serveur puis redirection vers WhatsApp avec un message prérempli au +229 67 67 46 81. Le visiteur vérifie le message et appuie lui-même sur Envoyer. Le site ne stocke pas les demandes et ne confirme pas une réservation.
- **Images** : les originaux autorisés sont conservés dans `assets/originals/` et servis directement ; aucun service externe ni génération d'images n'est requis au déploiement.

## Installation

```bash
npm install
cp .env.example .env
npm start
```

Le site écoute sur le port fourni par l'hébergeur (3000 par défaut). La racine `/` redirige vers la langue détectée.

## Configuration

Variables utilisées en production :

| Variable | Rôle |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Port fourni par Render |
| `SITE_URL` | URL canonique du site |
| `TRUST_PROXY` | `1` derrière Render |

**Aucune base PostgreSQL/Neon, aucun compte SMTP et aucune clé d'e-mail ne sont nécessaires** pour le parcours de réservation WhatsApp.

## Tests

```bash
npm test
```

La suite couvre la validation des champs, les pages multilingues, les en-têtes de sécurité, le CSRF, le honeypot, le délai anti-robot et la redirection WhatsApp.

## Déploiement Render existant

- Dépôt : `https://github.com/dodjust229/Elim-salle-des-f-tes-` (branche `main`).
- Service : `https://elim-salles-des-fetes.onrender.com`.
- Build : `npm install`.
- Start : `npm start`.

Le service Render existant doit être conservé ; ne pas créer un nouveau service à partir de `render.yaml`.

## Limites et vérifications à effectuer

- Une demande transmise par WhatsApp n'est pas une réservation confirmée.
- Le numéro WhatsApp de réception doit rester actif : +229 67 67 46 81.
- Les mentions légales doivent être complétées par l'identité juridique officielle de l'éditeur.
- Vérifier en production l'affichage des pages, les images et le parcours WhatsApp sur mobile et ordinateur.
