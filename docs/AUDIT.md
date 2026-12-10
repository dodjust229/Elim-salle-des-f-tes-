# Audit et plan — ELIM Salle des Fêtes

**9 décembre 2026 — base auditée : `main` @ 7e8711c ; corrections sur `claude/epic-goodall-dvl2wq`**

## 1. Architecture

Node 20 / Express 4 / EJS, servi par `src/server.js` → `src/app.js`. i18n JSON (`locales/*.json`, repli FR), URLs par langue (`/fr/…`). Réservation : validation serveur puis redirection 303 vers `wa.me` ; aucune base (le dossier `db/` est un schéma ancien non branché). Render déploie `main` automatiquement.

Constat à l'audit : deux applications coexistaient. Un ancien `server.js` racine, `public/index.html`, `public/app.js` et des locales JS n'étaient plus servis mais restaient dans le dépôt, avec d'anciens numéros. Le workflow CI pointait vers ces fichiers et vers une commande `npm run check` inexistante.

## 2. Ce qui fonctionnait

Rendu des 9 pages en 4 langues, thèmes clair/sombre et 3 niveaux de confort, CSRF double-cookie, honeypot, délai anti-robot, rate limiting, helmet, échappement EJS, 28 tests verts, 0 vulnérabilité en production.

## 3–6. Constats par sujet et corrections

| Sujet | Constat | Correction |
|---|---|---|
| Catalogue | Pas de page catalogue : capacités et prix absents | `/venue` (alias `/catalogue` en 301) : 3 espaces, formules « à partir de », inclusions, tableau comparatif empilé sur mobile, mention « conditions négociables », CTA pré-remplissant l'espace |
| Galerie | 7 images, façade utilisée comme photo de salle, filtres inopérants | 25 photos réelles recadrées (filigranes et logos retirés), 5 catégories réelles, filtres `?cat=` rendus côté serveur et partageables, lightbox |
| Cartes d'événements | Non cliquables | Cartes cliquables : galerie filtrée « fêtes familiales » quand des photos existent, sinon galerie générale |
| Contacts | Anciens numéros dans les vues, locales, JSON-LD, logo (gravés dans l'image) | Source unique `src/business.js` ; logo recadré ; test qui interdit les anciens numéros dans toutes les pages |
| Formulaire | Pas de champ espace ; libellé « (facultatif) » en double | Champ espace (validé), pré-remplissage, étapes expliquées, rappel « une demande n'est pas une réservation confirmée » |

## 7. Sécurité

| Gravité | Constat | État |
|---|---|---|
| Moyenne | CSP `form-action 'self'` : Chrome bloque la redirection 303 vers WhatsApp → envoi du formulaire impossible | Corrigé (`wa.me`, `api.whatsapp.com`) |
| Moyenne | `/venue-images` servait tout `assets/originals/`, dont le logo avec anciens numéros | Route supprimée ; seules les images générées sont servies |
| Faible | `style-src 'unsafe-inline'` | Retiré, styles inline supprimés des vues |
| Faible | JSON-LD injecté sans échapper `<` | Échappé (`<`) |
| Faible | Corps JSON accepté sans usage, limite de 100 ko | `express.json` retiré ; urlencoded limité à 16 ko / 30 champs |
| Info | `SITE_URL` absent en production → canonicals faux | Repli sur https://elimevents.com avec avertissement ; URL invalide refusée au démarrage |

Aucun secret trouvé dans le dépôt.

## 8. Performance et SEO

WebP responsive (`srcset`, dimensions explicites, lazy loading), version des assets par hash, cache long sur polices et images. Sitemap 40 URLs avec hreflang, canonicals cohérents, OG image 1200×630 dédiée, JSON-LD `EventVenue` (adresse, téléphones, capacité, fourchette de prix) — sans avis ni note.

## 9. Questions pour le propriétaire

1. **Numéro secondaire** +229 01 67 67 46 81 : il est barré sur le prospectus mais figure dans la passation. Il est affiché ; à confirmer.
2. **WhatsApp** : les messages vont au +229 01 92 08 65 48. Confirmer que ce numéro a WhatsApp.
3. **Conditions 7 h / 50 000 FCFA l'heure supplémentaire** : reprises du prospectus. À confirmer ou retirer.
4. **Esplanade** : aucune photo reçue (bloc « photos à venir »).
5. **Photos d'événements** : seules des photos de fêtes familiales (première communion) existent ; les autres cartes mènent à la galerie générale.
6. **Photos émeraude / cœurs** : étage inconnu, classées en « décorations ».
7. **Mentions légales** : identité juridique de l'éditeur à fournir.
8. **Render** : vérifier que `SITE_URL` est défini.

## 10. Suite proposée

Recette sur la branche (ou un environnement de prévisualisation), puis fusion dans `main` uniquement avec votre accord, ce qui déclenchera le déploiement Render. Retour arrière possible : redéployer le commit 7e8711c.
