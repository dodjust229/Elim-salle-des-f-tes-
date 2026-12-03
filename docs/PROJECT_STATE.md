# État du projet — 3 décembre 2026

## Infrastructure
- Dépôt : dodjust229/Elim-salle-des-f-tes-.
- Branche : feat/gpt-site-complet ; PR brouillon : https://github.com/dodjust229/Elim-salle-des-f-tes-/pull/1.
- Render : service Node actif, plan Free, région Frankfurt, auto-deploy sur main.
- URL : https://elim-salles-des-fetes.onrender.com.
- Le site public reste sur main ; aucune mise en production de cette branche n'a été effectuée.
- Neon : DATABASE_URL est présente dans Render mais l'authentification échoue (PostgreSQL 28P01).

## Construction dans la branche
- Pages FR/EN/DE/ES : accueil, lieu, événements, décorations, galerie, réservation, contact, mentions légales, confidentialité et 404.
- Ressources de traduction séparées, sélecteur de langue, canonical/hreflang et métadonnées.
- Thèmes clair/sombre, réglage de confort à trois niveaux, respect de prefers-reduced-motion.
- Sept photos distinctes et le logo original sont présents dans assets/originals/. preview (9) est un doublon de preview (5). Une huitième photo distincte manque.
- scripts/optimize-images.js génère AVIF/WebP responsives, dimensions, srcset, favicon, image Open Graph et palette extraite du logo.
- Galerie avec lightbox clavier, Échap et balayage tactile.
- Formulaire connecté à l'API Neon : validation serveur, honeypot, délai minimal, contrôle Origin, limitation de débit, SQL paramétré, consentement enregistré et notification Resend conditionnelle.
- WhatsApp reste un canal de contact direct, pas un système de réservation alternatif.

## Contrôles
- Contrôles CI antérieurs réussis sur l'ancienne variante statique ; une nouvelle exécution est requise après restauration du backend Neon et ajout de sharp/pg.
- Connexion Neon en échec 28P01 ; aucun test de formulaire réel, d'e-mail ou de ligne en base n'a été exécuté.
- Tests navigateurs, responsive, Lighthouse, axe, headers et attaques API restent à exécuter après déploiement contrôlé.

## Bloqueurs
1. Corriger le mot de passe Neon et mettre à jour DATABASE_URL dans Render ; créer un rôle applicatif à privilèges minimaux.
2. Configurer RESEND_API_KEY et RESEND_FROM avec un expéditeur vérifié.
3. Fournir une huitième photo distincte.
4. Confirmer la durée de conservation des demandes.
5. Confirmer l'identité juridique complète de l'éditeur.
6. Confirmer que +229 67 67 46 81 reçoit bien les messages WhatsApp.

## Prochaine action
Valider la CI complète (optimisation images, npm ci, syntaxe, smoke HTTP et audit dépendances), puis corriger Neon et configurer Resend avant la recette de production.
