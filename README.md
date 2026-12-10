# ELIM Salle des Fêtes — Cotonou

Site vitrine multilingue (FR / EN / DE / ES) pour ELIM Salle des Fêtes à Cotonou.

- **Stack** : Node.js 20+, Express 4, EJS, CSS et JavaScript natifs (aucun framework front).
- **Pages** : accueil, catalogue (`/venue`), événements, décorations, galerie, à propos, demande de réservation, contact, mentions légales, confidentialité — en quatre langues (`/fr/…`, `/en/…`, `/de/…`, `/es/…`).
- **Réservation** : validation côté serveur, puis redirection vers WhatsApp (numéro principal +229 01 92 08 65 48) avec un message prérempli. Le visiteur relit et appuie lui-même sur Envoyer. Le site ne stocke aucune demande et ne confirme jamais une réservation.
- **Images** : dérivés WebP générés à partir des photos réelles et committés dans `public/images/` ; aucun traitement d'image n'est fait au déploiement.

## Où modifier quoi

| Sujet | Fichier |
|---|---|
| Téléphones, e-mail, Facebook, adresse, WhatsApp | `src/business.js` |
| Espaces, capacités, formules, prix « à partir de », conditions | `src/catalog.js` |
| Photos (source, recadrage, espace, catégories de galerie, texte alternatif) | `src/media.js` |
| Cartes d'événements et lien vers la galerie | `src/events.js` |
| Textes des quatre langues | `locales/*.json` (le français fait référence) |

Après un changement dans `src/media.js` ou l'ajout de photos :

```bash
npm install
```

```bash
npm run images:build
```

Puis committer `public/images/`.

## Installation locale

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm start
```

Le site écoute sur `PORT` (3000 par défaut). La racine `/` redirige vers la langue détectée.

## Configuration

| Variable | Rôle |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Fourni par Render |
| `SITE_URL` | URL canonique : `https://elimevents.com` (même valeur utilisée en repli si absente, avec avertissement) |
| `TRUST_PROXY` | `1` derrière Render |

Aucune base de données, aucun SMTP et aucune clé d'API ne sont nécessaires. Le dossier `db/` est un ancien schéma non utilisé.

## Contrôles

```bash
npm test
```

```bash
npm run check
```

`npm test` couvre la validation, les 10 pages × 4 langues, le catalogue, les filtres de galerie, les cartes d'événements, l'absence d'anciens numéros, les en-têtes de sécurité, CSRF, honeypot, délai anti-robot, la redirection WhatsApp, la parité des traductions et le SEO technique (`tests/seo.test.js` : titres et descriptions uniques, canonicals, hreflang, données structurées, sitemap et robots.txt). `npm run check` fait des contrôles statiques (anciens numéros, JSON, syntaxe JS/CSS, images du manifeste).

## Déploiement

- Render déploie automatiquement la branche `main` du dépôt. Domaine principal : `https://elimevents.com` (et `www.elimevents.com`, redirigé vers le domaine principal) ; DNS gérés dans Cloudflare en mode « DNS only » vers Render.
- Build : `npm install` ; start : `npm start`. `render.yaml` est indicatif : ne pas créer un second service.
- Le travail se fait sur des branches `claude/…` ; une fusion dans `main` vaut mise en production.

## Limites

- Une demande transmise par WhatsApp n'est pas une réservation confirmée.
- Les mentions légales doivent être complétées par l'identité juridique officielle de l'éditeur.
- Voir `docs/AUDIT.md` pour le diagnostic complet et les points ouverts.
