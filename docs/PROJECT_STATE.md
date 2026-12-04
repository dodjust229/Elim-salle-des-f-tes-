# État du projet — ELIM Salle des Fêtes

**Mise à jour : 4 décembre 2026**

## Version destinée à la production

- Site Express/EJS multilingue : français, anglais, allemand et espagnol.
- Pages : accueil, lieu, événements, décorations, galerie, demande de réservation, contact, mentions légales, confidentialité et 404.
- Logo et sept photographies distinctes déjà présents dans `assets/originals/` du dépôt GitHub ; les images sont servies directement depuis ces originaux.
- Thèmes clair/sombre, confort visuel, galerie et lightbox.
- Formulaire validé côté serveur puis redirigé vers WhatsApp au +229 67 67 46 81. Le visiteur doit vérifier et envoyer lui-même le message.
- Aucune demande n'est enregistrée par le site ; aucune base de données, SMTP ou clé d'e-mail n'est nécessaire.

## Infrastructure conservée

- GitHub : `dodjust229/Elim-salle-des-f-tes-`, branche `main`.
- Render : service existant `elim-salles-des-fetes`, URL `https://elim-salles-des-fetes.onrender.com`.
- Plan existant : Free, région Frankfurt, auto-deploy sur `main`.

## Contrôles effectués sur cette révision

- Syntaxe JavaScript : vérifiée.
- Fichiers JSON des quatre langues : valides ; clés `booking` cohérentes.
- Tests unitaires de validation : 14/14 réussis.
- Tests HTTP complets : non exécutés dans l'environnement courant, car les dépendances npm n'ont pas pu être installées avant expiration du délai réseau.
- Test de bout en bout WhatsApp : ajouté à `tests/integration.test.js`, à exécuter après installation des dépendances.

## Points restant à vérifier après déploiement

1. Pages et ressources statiques sur les quatre langues.
2. Chargement du logo et des sept photos depuis `assets/originals/`.
3. Soumission d'une demande et redirection WhatsApp sur mobile et ordinateur.
4. Confirmation que le numéro +229 67 67 46 81 reçoit bien les messages.
5. Identité juridique complète de l'éditeur à ajouter aux mentions légales.
