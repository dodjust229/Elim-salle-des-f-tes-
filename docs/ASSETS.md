# Manifeste des ressources visuelles

## Fichiers originaux présents
Les originaux ci-dessous sont stockés sans modification dans assets/originals/. Les aperçus preview (1) à preview (8) ont été inspectés visuellement. preview (9) est un doublon exact de preview (5) et n'est pas utilisé.

| Fichier original | ID | Contenu visible | Usage |
|---|---|---|---|
| preview (1).webp | EXT-01 | Façade avant, entrée rouge, vue verticale depuis la rue | Le lieu / accès |
| preview (2).webp | INT-01 | Salle aménagée en bleu et blanc, tables rondes et chaises | Décorations |
| preview (3).webp | INT-02 | Salle décorée en rose et bleu ciel | Décorations |
| preview (4).webp | INT-03 | Table dressée, décoration argentée et dorée, chandelier | Galerie |
| preview (5).webp | INT-04 | Salle claire, blanc et doré, tables rondes et chaises | Accueil / décorations |
| preview (6).webp | EXT-02 | Vue large de la façade et du bâtiment ELIM | Hero de l'accueil |
| preview (7).webp | LOGO | Logo ELIM rouge et vert, coordonnées et adresse sur fond gris clair | En-tête, favicon, Open Graph |
| preview (8).webp | EXT-03 | Façade et entrée rouge, vue verticale rapprochée | Le lieu / galerie |

## Ressource manquante
Le cahier des charges prévoit huit photographies distinctes. Sept photos distinctes sont actuellement disponibles ; une huitième photo différente de salle ou du lieu reste à fournir. preview (9) n'est pas une nouvelle photo.

## Optimisation
- Les originaux restent intacts.
- scripts/optimize-images.js génère AVIF et WebP aux largeurs 480, 800, 1280 et 1920 px, sans agrandir au-delà de la largeur source.
- Les dimensions, srcset et tailles sont générés dans public/image-manifest.js.
- Le logo fournit la palette CSS, le favicon et le visuel Open Graph. Les couleurs extraites sont utilisées comme couleurs d'accent de l'interface.
- Le hero utilise la vue large de façade ; les vues avec marque tierce restent secondaires et ne sont pas utilisées en position dominante.
