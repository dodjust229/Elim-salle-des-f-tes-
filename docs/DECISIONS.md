# Décisions de réalisation

- Conserver Node.js, Express, Neon PostgreSQL et le service Render existant.
- Développer sur feat/gpt-site-complet ; fusionner vers main seulement après revue et recette.
- Le formulaire de réservation reste connecté à Neon PostgreSQL. Le remplacement WhatsApp-only est refusé car il contredit le cahier des charges et n'a pas été approuvé.
- WhatsApp est un canal de contact complémentaire ; il ne remplace ni l'enregistrement des demandes ni la notification e-mail.
- Chaque demande est validée côté serveur, enregistrée dans reservation_requests, puis notifiée à elimsalles@gmail.com via Resend lorsque RESEND_API_KEY et RESEND_FROM sont configurées. Un échec d'e-mail ne supprime pas la demande.
- Connexion Neon par TLS avec vérification du certificat. Un rôle applicatif à privilèges minimaux doit être configuré ; le mot de passe actuellement déployé échoue avec PostgreSQL 28P01.
- Les originaux du logo et des sept photos distinctes disponibles sont conservés dans assets/originals/. Une huitième photo distincte reste attendue.
- Aucun visuel générique ou généré. Le script sharp produit les dérivés AVIF/WebP, favicon, image Open Graph et palette à partir des originaux sans les modifier.
- Les quatre langues utilisent des URL distinctes et des fichiers de ressources séparés.
- Ne pas afficher de tarif, capacité, horaire, équipement, service supplémentaire ou témoignage non confirmé.
- L'identité juridique complète de l'éditeur et la durée de conservation des demandes restent à confirmer.
