# État du projet — 3 décembre 2026

## Infrastructure
- Dépôt : dodjust229/Elim-salle-des-f-tes-.
- Branche de livraison : feat/gpt-site-complet ; PR #1 vers main.
- Render : service Node `elim-salles-des-fetes`, plan Free, région Frankfurt, auto-deploy sur `main`.
- URL : https://elim-salles-des-fetes.onrender.com.
- Le site public n'est pas remplacé tant que la PR n'est pas fusionnée et le déploiement Render terminé.

## Site livré dans la branche
- Pages FR/EN/DE/ES : accueil, lieu, événements, décorations, galerie, réservation, contact, mentions légales, confidentialité et 404.
- Contrôles de thème clair/sombre et confort visuel.
- Photographies et logo originaux fournis dans `assets/originals/` (aperçus nommés preview (1) à preview (9)); preview (9) est un doublon de preview (5).
- Galerie et pages lieu/décorations raccordées aux images.
- Formulaire de demande : validation HTML côté navigateur puis préparation du message WhatsApp vers +229 67 67 46 81. Le visiteur relit et envoie lui-même le message. Aucun stockage, API, base de données ni e-mail n'est déclenché.
- Le formulaire ne confirme jamais une réservation.

## Décisions techniques
- Architecture statique Express ; dépendances PostgreSQL et Resend retirées du parcours.
- Neon n'est plus nécessaire pour le formulaire.
- Le numéro WhatsApp doit être confirmé comme actif par le propriétaire.

## Contrôles
- Vérification GitHub : fichiers images présents dans `assets/originals/`.
- Vérification de cohérence : aucun appel frontend à `/api/reservations`, backend sans pool PostgreSQL.
- Contrôle syntaxique Node via GitHub Actions : en attente sur le dernier commit.
- Parcours WhatsApp réel, navigation multi-navigateurs, Lighthouse, axe et mesure de performance : NON EXÉCUTÉS ici.

## Points à confirmer par ELIM
- Confirmer que +229 67 67 46 81 reçoit les messages WhatsApp.
- Confirmer l'identité juridique complète de l'éditeur et la durée de conservation des données ; le site ne collecte plus de données via serveur, mais le propriétaire doit valider les mentions.
- Confirmer l'adresse et les coordonnées affichées.

