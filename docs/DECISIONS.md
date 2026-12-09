# Décisions de réalisation

- Conserver le dépôt, l'architecture Express/EJS et le service Render existants. Pas de nouvelle application.
- Réservation : validation serveur puis redirection WhatsApp vers le numéro principal +229 01 92 08 65 48. Aucune demande stockée, aucun e-mail automatique, jamais présenté comme une réservation confirmée.
- Coordonnées centralisées dans `src/business.js` ; aucune vue ne contient de numéro en dur.
- Prix affichés « à partir de », avec la formule supérieure en complément et une mention « conditions négociables ». Les conditions 7 h / 50 000 FCFA l'heure supplémentaire viennent du prospectus fourni.
- Photos : uniquement les photos réelles reçues. Pas d'image de façade pour illustrer une salle ou l'esplanade ; l'esplanade affiche « photos à venir ». Photos avec invités identifiables, personnel ou doublons écartées. Filigranes (« Galaxy A16 ») et logos incrustés retirés par recadrage.
- Le logo est extrait de l'original en retirant la bande qui portait les anciens numéros.
- Les dérivés d'images sont committés : Render n'installe pas `sharp` (dépendance de développement) et n'a aucune étape de build.
- Catégories de galerie limitées à celles qui ont des photos ; une carte d'événement ne pointe vers un filtre que si ce filtre existe.
- CSP stricte : pas de style inline, `form-action` limité au site et à WhatsApp.
- Le dossier `db/` et les dossiers/archives de référence à la racine ne sont pas utilisés par le site et ont été laissés en place.
