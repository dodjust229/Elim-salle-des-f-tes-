# État du projet — 3 décembre 2026

## Infrastructure auditée
- Dépôt : dodjust229/Elim-salle-des-f-tes-.
- Branche de travail créée : feat/gpt-site-complet ; main conservée.
- Render : service Node actif, plan Free, région Frankfurt, déploiement automatique sur main.
- URL : https://elim-salles-des-fetes.onrender.com
- Neon : DATABASE_URL configurée, mais les journaux Render indiquent PostgreSQL 28P01 (échec d'authentification).
- Aucun dossier assets/ ni fichier logo/photo original n'a été trouvé dans la racine ou public.

## Stack
Node.js, Express, Helmet, compression, express-rate-limit, pg, HTML/CSS/JavaScript. Infrastructure conservée.

## Construction
- Pull request brouillon ouverte : https://github.com/dodjust229/Elim-salle-des-f-tes-/pull/1.
- CI GitHub Actions : package-lock généré, npm ci, contrôle de syntaxe et npm audit --omit=dev réussis sur le commit b00e7f410d071a075b52e4e491445d2b1c457f46 ; smoke test HTTP et ressources statiques réussis.
- Le déploiement Render reste volontairement sur main ; aucune modification de production n'a été faite.

## Construction
- Refonte front-end avec routes distinctes FR/EN/DE/ES.
- Pages : accueil, lieu, événements, décorations, galerie, réservation, contact, mentions légales, confidentialité.
- Formulaire avec validation serveur, consentement, honeypot, délai minimal, Origin strict, limitation de débit, requêtes SQL paramétrées.
- Notification Resend conditionnelle à la configuration des variables.
- Tests et recette de production à exécuter après correction des accès.

## Bloqueurs
1. Corriger le mot de passe Neon et mettre à jour DATABASE_URL dans Render.
2. Fournir RESEND_API_KEY et RESEND_FROM (expéditeur vérifié).
3. Ajouter logo original et huit photos dans assets/originals/.
4. Confirmer la durée de conservation des demandes.
5. Confirmer les mentions d'identification légale de l'éditeur.

## Prochaine action
Revue des fichiers et tests de build, puis configuration des secrets et ressources originaux avant la recette de production.
