# Décisions de réalisation

- Conserver le dépôt GitHub, le service Render et le domaine public existants.
- Développer sur feat/gpt-site-complet puis intégrer à main après contrôle.
- Le formulaire de réservation est volontairement sans backend : validation HTML côté navigateur, message prérempli vers WhatsApp au +229 67 67 46 81 ; le visiteur vérifie puis envoie lui-même le message.
- Aucune demande n'est enregistrée dans une base de données et aucun e-mail n'est envoyé par le site. Aucun formulaire ne confirme une réservation.
- Neon, PostgreSQL, Resend et leurs variables d'environnement ne sont pas requis pour ce parcours ; le serveur sert les pages statiques avec Express et Helmet.
- Ne pas afficher de tarif, capacité, horaire, équipement, service supplémentaire ou témoignage non confirmé.
- Utiliser uniquement les photographies et le logo reçus ; aucune photo générique ou générée.
- Le logo original est utilisé dans l'en-tête et le pied de page ; ne pas le redessiner.
- Les aperçus fournis sont conservés sous leurs noms d'origine dans assets/originals. preview (9) est un doublon de preview (5), non utilisé comme photo distincte.
- Les quatre langues ont des URL distinctes et des ressources séparées.
- L'identité juridique complète de l'éditeur et les mentions légales finales restent à confirmer par ELIM.
