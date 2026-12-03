# Décisions de réalisation

- Conservation de Node, Express, Neon PostgreSQL et du service Render existant.
- Modifications isolées dans feat/gpt-site-complet ; aucune modification directe de main.
- Aucun tarif, capacité, horaire, équipement, service supplémentaire ou témoignage inventé.
- Pas de photo générique ou générée : les fichiers originaux n'ont pas été trouvés dans le dépôt.
- Pas de reproduction graphique du logo absent ; le site utilise le nom ELIM en typographie. Les accents CSS sont provisoirement neutres et ne prétendent pas reprendre les couleurs du logo.
- Les couleurs exactes du logo seront extraites après réception du fichier original.
- Les quatre langues utilisent des URL distinctes.
- Le formulaire est une demande, jamais une confirmation de réservation.
- La notification utilise Resend si RESEND_API_KEY et RESEND_FROM sont définies. L'enregistrement en base reste indépendant de l'envoi e-mail.
- Durée de conservation et identité légale complète laissées à confirmer.

- Le formulaire de réservation ne contacte plus une API, Neon ou un service e-mail : il valide les champs dans le navigateur et prépare un message WhatsApp vers le +229 67 67 46 81. Le visiteur vérifie puis envoie lui-même le message. Aucune réservation n'est confirmée automatiquement.
- Le backend est désormais statique ; Neon, la table de demandes et Resend ne sont pas requis pour le parcours de réservation WhatsApp.
- Le numéro WhatsApp principal utilisé dans le lien est le +229 67 67 46 81, sous réserve de confirmation qu'il reçoit bien les messages WhatsApp.
