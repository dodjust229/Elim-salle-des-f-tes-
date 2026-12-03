# Rapport de recette

| Test | Méthode | Résultat | Preuve |
|---|---|---|---|
| Audit du dépôt et branches | API GitHub | RÉUSSI | Branche feat/gpt-site-complet et PR #1 |
| Inventaire des originaux | GitHub assets/originals | RÉUSSI | 7 photos distinctes + logo ; preview (9) doublon de preview (5) |
| Génération des dérivés | scripts/optimize-images.js avec sharp | EN ATTENTE | Nouvelle CI après ajout de sharp |
| Installation et lockfile | npm ci | EN ATTENTE | Revalider après réintégration de pg et sharp |
| Syntaxe serveur, application et locales | node --check | EN ATTENTE | Revalider après restauration du backend |
| Smoke HTTP et ressources statiques | Démarrage Node, pages, locales, images et 404 | EN ATTENTE | Nouvelle CI en cours |
| Audit des dépendances | npm audit | EN ATTENTE | Revalider après ajout de pg et sharp |
| Connexion Neon | Journaux Render / GET /api/health | ÉCHEC | PostgreSQL 28P01 : mot de passe refusé |
| Formulaire en production | Soumission, ligne DB, e-mail reçu | NON EXÉCUTÉ | Neon inaccessible ; Resend non configuré |
| Quatre langues sur chaque page | Navigateur | NON EXÉCUTÉ | Branche non déployée |
| Galerie et lightbox | Clavier, Échap, focus, tactile | NON EXÉCUTÉ | À exécuter après déploiement |
| Thèmes et confort visuel | Navigateur | NON EXÉCUTÉ | À exécuter après déploiement |
| Viewports 360, 390, 768, 1024, 1440 | Navigateur | NON EXÉCUTÉ | À exécuter après déploiement |
| Chrome, Firefox, Safari/WebKit | Navigateurs | NON EXÉCUTÉ | À exécuter après déploiement |
| Headers, rafale API, charges SQL/XSS | curl et tests | NON EXÉCUTÉ | À exécuter après déploiement |
| Lighthouse et axe | Audit navigateur | NON EXÉCUTÉ | À exécuter après déploiement |

Aucun test non exécuté n'est déclaré réussi. La recette de production attend la correction de Neon, la configuration Resend et la confirmation des ressources manquantes.
