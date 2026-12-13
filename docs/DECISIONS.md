# Décisions de réalisation

- Conserver le dépôt, l'architecture Express/EJS et le service Render existants. Pas de nouvelle application.
- Réservation : validation serveur puis redirection WhatsApp vers le +229 01 67 67 46 81 (numéro des réservations, décision du 13/12/2026 ; le 01 92 08 65 48 reste affiché pour les appels au gérant). Aucune demande stockée, aucun e-mail automatique, jamais présenté comme une réservation confirmée.
- Coordonnées centralisées dans `src/business.js` ; aucune vue ne contient de numéro en dur.
- Prix affichés « à partir de », avec la formule supérieure en complément et une mention « conditions négociables ». Les conditions 7 h / 50 000 FCFA l'heure supplémentaire viennent du prospectus fourni.
- Photos : uniquement les photos réelles reçues. Pas d'image de façade pour illustrer une salle ou l'esplanade ; l'esplanade affiche « photos à venir ». Photos avec invités identifiables, personnel ou doublons écartées. Filigranes (« Galaxy A16 ») et logos incrustés retirés par recadrage.
- Le logo est extrait de l'original en retirant la bande qui portait les anciens numéros.
- Les dérivés d'images sont committés : Render n'installe pas `sharp` (dépendance de développement) et n'a aucune étape de build.
- Catégories de galerie limitées à celles qui ont des photos ; une carte d'événement ne pointe vers un filtre que si ce filtre existe.
- CSP stricte : pas de style inline, `form-action` limité au site et à WhatsApp.
- Le dossier `db/` et les dossiers/archives de référence à la racine ne sont pas utilisés par le site et ont été laissés en place.

## Refonte v2 (décembre 2026)
- Avis : carte Google intégrée (note et nombre d'avis affichés par Google en direct), boutons « Lire les avis » et « Laisser un avis » sur la fiche (Place ID ChIJlbQD-d6qPBAR9O0FbgzPdWQ). Aucune note ni aucun chiffre écrit en dur.
- Témoignages : fichier `data/testimonials.json`, affichés seulement avec l'accord du client (voir docs/AVIS.md). Section masquée tant que le fichier est vide.
- Simulateur 3 questions (événement, invités, date) : propose l'espace et le prix de départ puis ouvre WhatsApp avec un message prérempli. Fonctionne aussi sans JavaScript.
- Bulle d'aide : réponses tirées des données du site uniquement, aucune IA ni appel réseau ; renvoie vers WhatsApp quand elle ne sait pas.
- Planifier une visite : `/:lang/visit` redirige vers WhatsApp avec le jour et le moment choisis.
- Brochure PDF générée à partir du catalogue : `/:lang/brochure.pdf`.
- Champs à remplir par la salle, masqués tant qu'ils sont vides : surface et capacités par disposition (`src/catalog.js`, `sheet`), équipements chiffrés (`EQUIPMENT`), contact nommé (`src/business.js`, `contactPerson`).
- Version précédente conservée sur la branche `sauvegarde/prod-avant-refonte-2026-12-13` (commit 620a2c8).
