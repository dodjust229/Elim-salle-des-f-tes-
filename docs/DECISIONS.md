# Décisions de réalisation

- Conserver le dépôt GitHub et le service Render existants ; intégrer la branche de livraison à main après les contrôles.
- Le formulaire de réservation ne déclenche aucune requête serveur : validation côté navigateur et message prérempli envoyé vers WhatsApp au +229 67 67 46 81. Le visiteur vérifie puis appuie lui-même sur Envoyer.
- Aucune demande n'est enregistrée par le site et aucun e-mail automatique n'est envoyé. Le message précise qu'il s'agit d'une demande et non d'une réservation confirmée.
- Neon, PostgreSQL et Resend ne sont pas requis pour le parcours de réservation. Le serveur Express sert les pages et les ressources statiques.
- Utiliser uniquement les photos et le logo réels reçus. Pas de visuel générique ou généré.
- Les fichiers originaux restent dans assets/originals ; le script sharp produit les dérivés WebP/AVIF, favicon, image Open Graph et extrait les couleurs de la marque.
- Ne pas modifier le dessin ni les couleurs du logo original.
- Ne pas afficher de prix, capacité, horaires, équipements, prestations supplémentaires ou témoignages non confirmés.
- Les quatre langues utilisent des URL distinctes et des ressources séparées.
- Le propriétaire doit confirmer que +229 67 67 46 81 est actif sur WhatsApp.
- Les mentions légales doivent être complétées avec l'identité juridique officielle de l'éditeur.
