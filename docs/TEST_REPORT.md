# Rapport de recette

| Test | Méthode | Résultat | Preuve |
|---|---|---|---|
| Audit des branches | API GitHub | RÉUSSI | Branche main existante ; branche de travail créée |
| Audit des ressources | Inventaire GitHub | RÉUSSI | Aucun dossier assets/ ni docs/ sur main |
| Démarrage Render | Journaux Render | RÉUSSI | Serveur à l'écoute sur le port 10000 |
| Installation, lockfile et syntaxe | GitHub Actions : génération package-lock, npm ci, npm run check | RÉUSSI | Workflow quality checks, commit 5d53a9877a20b07c89980e6cd1acec6a9eae9aa1 |
| Audit dépendances production | npm audit --omit=dev dans GitHub Actions | RÉUSSI | Workflow quality checks, commit 5d53a9877a20b07c89980e6cd1acec6a9eae9aa1 |
| Connexion Neon | Journaux Render | ÉCHEC | PostgreSQL 28P01, authentification refusée |
| Formulaire WhatsApp | Validation navigateur et ouverture wa.me | À TESTER | Aucun enregistrement serveur ni e-mail ; le visiteur envoie le message depuis WhatsApp |
| Quatre langues et pages | Navigateur de production | NON EXÉCUTÉ | Déploiement de cette branche pas encore effectué |
| Logo et galerie réels | Inspection visuelle | NON EXÉCUTÉ | Fichiers originaux absents |
| Thèmes et confort visuel | Tests navigateur | NON EXÉCUTÉ | Réglages à compléter |
| Viewports 360, 390, 768, 1024, 1440 | Tests navigateur | NON EXÉCUTÉ | À effectuer après déploiement |
| Chrome, Firefox, Safari/WebKit | Navigateurs | NON EXÉCUTÉ | À effectuer après déploiement |
| Headers, rafale API, charges SQL/XSS | curl et tests | NON EXÉCUTÉ | À effectuer après déploiement |
| Lighthouse et axe | Audit navigateur | NON EXÉCUTÉ | À effectuer après déploiement |

Contrôle CI sur le commit 5d53a9877a20b07c89980e6cd1acec6a9eae9aa1 : génération du package-lock, npm ci, npm run check et npm audit --omit=dev terminés avec succès. Le fichier package-lock.json est présent dans la branche.

Aucun test non exécuté n'est déclaré réussi.


Le formulaire est désormais un transfert volontaire vers WhatsApp. Le bon fonctionnement final dépend de la disponibilité de WhatsApp et de la confirmation du numéro destinataire. Aucune demande n'est enregistrée automatiquement par le site.
