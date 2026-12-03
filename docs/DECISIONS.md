# Décisions de réalisation

- Conserver Node.js, Express, Neon PostgreSQL et le service Render existant.
- Développer sur feat/gpt-site-complet ; ne pas pousser directement sur main.
- Le formulaire de réservation reste connecté à Neon PostgreSQL. Le passage WhatsApp-only n'est pas retenu : il contredit le cahier des charges et n'a pas été approuvé par le propriétaire.
- WhatsApp est un moyen de contact direct complémentaire, pas le système d'enregistrement des demandes.
- Chaque demande doit être validée côté serveur, enregistrée dans reservation_requests, puis notifier elimsalles@gmail.com par Resend lorsque les clés sont configurées. Un échec d'e-mail ne supprime pas la demande.
- La connexion PostgreSQL utilise TLS avec vérification du certificat. Le rôle applicatif doit disposer de privilèges minimaux ; ce rôle reste à créer/configurer dans Neon.
- Ne pas afficher de tarif, capacité, horaire, équipement, service supplémentaire ou témoignage non confirmé.
- Ne pas utiliser de photo générique ou générée. Les aperçus des ressources ont été inventoriés, mais les fichiers binaires originaux ne sont pas encore présents dans le dépôt.
- Le logo doit rester intact. Extraire les couleurs exactes du logo et créer les dérivés seulement après téléversement du fichier original.
- Les quatre langues utilisent des URL distinctes et des fichiers de ressources séparés.
- Les informations légales complètes et la durée de conservation des demandes restent à confirmer.
