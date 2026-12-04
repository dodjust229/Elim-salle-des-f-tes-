'use strict';

/**
 * Catalogue de la galerie.
 *
 * Les identifiants correspondent aux visuels ORIGINAUX fournis par
 * l'établissement et traités par `scripts/build-images.js` (voir
 * public/images/manifest.json). Aucune image n'est générée ni empruntée :
 * chaque entrée décrit une photographie réelle de la salle.
 *
 * Chaque entrée :
 *   id       : identifiant du manifeste (nom de fichier de base)
 *   category : venue | decorations | events
 *   altKey   : clé de traduction de la description (locales/*.json → gallery.items)
 *   available: true uniquement si le fichier optimisé existe réellement
 */

const { has } = require('./images');

const items = [
  // --- La salle / l'établissement ---
  { id: 'facade-cour', category: 'venue', altKey: 'gallery.items.facadeCour', available: has('facade-cour') },
  { id: 'facade-enseigne', category: 'venue', altKey: 'gallery.items.facadeEnseigne', available: has('facade-enseigne') },
  { id: 'facade-entree', category: 'venue', altKey: 'gallery.items.facadeEntree', available: has('facade-entree') },

  // --- Décorations ---
  { id: 'salle-blanc-or', category: 'decorations', altKey: 'gallery.items.salleBlancOr', available: has('salle-blanc-or') },
  { id: 'salle-bleu-blanc', category: 'decorations', altKey: 'gallery.items.salleBleuBlanc', available: has('salle-bleu-blanc') },
  { id: 'salle-rose-bleu-ciel', category: 'decorations', altKey: 'gallery.items.salleRoseBleuCiel', available: has('salle-rose-bleu-ciel') },
  { id: 'table-honneur-argent-or', category: 'decorations', altKey: 'gallery.items.tableHonneur', available: has('table-honneur-argent-or') },
];

/**
 * Retourne uniquement les éléments réellement disponibles.
 */
function getAvailableItems() {
  return items.filter((i) => i.available);
}

module.exports = { items, getAvailableItems };
