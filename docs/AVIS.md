# Ajouter un témoignage client

Les témoignages s'affichent sur la page d'accueil, sous la carte Google, seulement si le fichier `data/testimonials.json` en contient au moins un avec `"consent": true`.

Règle : uniquement des témoignages réels, avec l'accord écrit du client pour la publication. Ne jamais recopier un avis Google sans cet accord.

Exemple d'entrée :

```json
[
  {
    "name": "Prénom N.",
    "event": "wedding",
    "date": "2026-11",
    "lang": "fr",
    "text": "Le texte exact du client.",
    "source": "whatsapp",
    "consent": true
  }
]
```

`source` : whatsapp, email ou direct.

Valeurs possibles pour `event` : wedding, birthday, baptism, gala, conference, corporate, other.

Après modification : commit sur `main`, Render redéploie tout seul.
