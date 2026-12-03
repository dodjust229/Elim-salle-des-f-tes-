# État du projet — 3 décembre 2026

## Infrastructure auditée
- Dépôt : dodjust229/Elim-salle-des-f-tes-.
- Branche : feat/gpt-site-complet ; PR brouillon : https://github.com/dodjust229/Elim-salle-des-f-tes-/pull/1.
- Render : service Node actif, plan Free, région Frankfurt, auto-deploy sur main.
- URL : https://elim-salles-des-fetes.onrender.com
- Neon : DATABASE_URL présente dans Render ; journaux avec PostgreSQL 28P01 (authentification refusée).
- Le service public reste sur main ; aucun déploiement de cette branche n'a été déclenché.

## Construction
- Site multilingue FR/EN/DE/ES avec pages distinctes, ressources de langue, thèmes clair/sombre et réglage de confort.
- Pages : accueil, lieu, événements, décorations, galerie, réservation, contact, mentions légales, confidentialité et 404.
- Formulaire Neon restauré : validation serveur, consentement, honeypot, délai minimal, Origin strict, limitation de débit, SQL paramétré et notification Resend conditionnelle.
- WhatsApp est conservé comme canal de contact direct complémentaire ; il ne remplace pas l'enregistrement Neon.
- CI précédente : npm ci, contrôle syntaxique, smoke HTTP et npm audit --omit=dev réussis avant la réintégration de pg. Une nouvelle exécution est requise sur le code actuel.

## Ressources
- Sept photographies distinctes et le logo ont été inventoriés depuis les aperçus fournis.
- Les fichiers binaires ne sont pas dans assets/originals/ ; il reste à les téléverser.
- Une huitième photo distincte est attendue pour correspondre à l'inventaire initial.

## Bloqueurs
1. Corriger le mot de passe Neon et mettre à jour DATABASE_URL dans Render ; créer un rôle applicatif à privilèges minimaux.
2. Configurer RESEND_API_KEY et RESEND_FROM avec un expéditeur vérifié.
3. Téléverser le logo et les photographies originales dans assets/originals/.
4. Confirmer la durée de conservation des demandes.
5. Confirmer l'identité juridique complète de l'éditeur du site.
6. Confirmer que le +229 67 67 46 81 reçoit bien les messages WhatsApp.

## Prochaine action
Valider la CI du backend restauré, corriger Neon et configurer l'e-mail avant le test complet du formulaire.
