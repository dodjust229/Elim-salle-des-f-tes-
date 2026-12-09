'use strict';

/**
 * Manifeste unique des photographies du site.
 *
 * Chaque entrée décrit une photographie RÉELLE d'ELIM fournie par
 * l'établissement (dossier `ELIM-Photos-et-identite/` ou `assets/originals/`).
 * `scripts/build-images.js` lit ce manifeste, applique le recadrage indiqué
 * (pour retirer les filigranes d'appareil ou les logos superposés) et produit
 * les dérivés WebP dans `public/images/`. Les dimensions finales sont écrites
 * dans `public/images/manifest.json`, lu par `src/images.js`.
 *
 *   id        identifiant stable (nom des fichiers générés)
 *   source    chemin du fichier original, relatif à la racine du dépôt
 *   crop      fractions [gauche, haut, droite, bas] à conserver (optionnel)
 *   space     espace réellement visible : ground | first | null (inconnu)
 *   gallery   catégories de la galerie (vide = hors galerie)
 *   altKey    clé de traduction de la description (media.<altKey>)
 *
 * Règles : aucune photo d'un espace n'est attribuée à un autre espace ;
 * aucune photo de façade n'illustre un espace intérieur ou l'esplanade ;
 * les photos où des invités sont identifiables ne sont pas retenues.
 */

const P = 'ELIM-Photos-et-identite/Photos';
const RDC = `${P}/Photos rez de chaussée`;
const ETAGE = `${P}/Photos 1er étage`;
const DIVERS = `${P}/divers galeries position`;
const BAT = `${P}/photos elim bâtiment`;
const ORIG = 'assets/originals';

// Filigrane « Galaxy A16 » en bas à gauche des photos prises au téléphone.
const NO_CAMERA_MARK = [0, 0, 1, 0.9];

const PHOTOS = [
  // --- Bâtiment ---
  { id: 'batiment-facade', source: `${BAT}/IMG-20261203-WA6554.jpg`, space: null, gallery: ['building'], altKey: 'batimentFacade' },
  { id: 'batiment-entree', source: `${BAT}/IMG-20261203-WA7757.jpg`, space: null, gallery: ['building'], altKey: 'batimentEntree' },

  // --- Rez-de-chaussée ---
  { id: 'rdc-salle', source: `${RDC}/IMG-20261207-WA0016.jpg`, crop: [0, 0, 1, 0.88], space: 'ground', gallery: ['ground'], altKey: 'rdcSalle' },
  { id: 'rdc-perspective', source: `${RDC}/IMG-20261207-WA0017.jpg`, crop: NO_CAMERA_MARK, space: 'ground', gallery: ['ground'], altKey: 'rdcPerspective' },
  { id: 'rdc-scene', source: `${RDC}/IMG-20261207-WA0015.jpg`, crop: NO_CAMERA_MARK, space: 'ground', gallery: ['ground'], altKey: 'rdcScene' },
  { id: 'rdc-table-marine', source: `${RDC}/IMG-20261207-WA0041.jpg`, crop: NO_CAMERA_MARK, space: 'ground', gallery: ['ground'], altKey: 'rdcTableMarine' },
  { id: 'rdc-table-noir-or', source: `${RDC}/IMG-20261207-WA0053.jpg`, crop: NO_CAMERA_MARK, space: 'ground', gallery: ['ground'], altKey: 'rdcTableNoirOr' },

  // --- Premier étage (décor bleu d'une fête de première communion) ---
  { id: 'etage-salle', source: `${ETAGE}/IMG-20261207-WA0033.jpg`, crop: [0, 0.2, 1, 1], space: 'first', gallery: ['first'], altKey: 'etageSalle' },
  { id: 'etage-perspective', source: `${ETAGE}/IMG-20261207-WA0043.jpg`, space: 'first', gallery: ['first'], altKey: 'etagePerspective' },
  { id: 'etage-communion', source: `${ETAGE}/IMG-20261207-WA0055.jpg`, space: 'first', gallery: ['first', 'family'], altKey: 'etageCommunion' },
  { id: 'etage-table-honneur', source: `${ETAGE}/IMG-20261207-WA0044.jpg`, space: 'first', gallery: ['first', 'family'], altKey: 'etageTableHonneur' },
  { id: 'etage-table-charite', source: `${ETAGE}/IMG-20261207-WA0038.jpg`, crop: [0, 0.16, 1, 1], space: 'first', gallery: ['first', 'family'], altKey: 'etageTableCharite' },
  { id: 'etage-table-bleue', source: `${ETAGE}/IMG-20261207-WA0034.jpg`, space: 'first', gallery: ['first', 'family'], altKey: 'etageTableBleue' },
  { id: 'etage-table-lumiere', source: `${ETAGE}/IMG-20261207-WA0031.jpg`, space: 'first', gallery: ['first', 'family'], altKey: 'etageTableLumiere' },
  { id: 'etage-vue', source: `${ETAGE}/IMG-20261207-WA0048.jpg`, space: 'first', gallery: ['first'], altKey: 'etageVue' },

  // --- Réceptions et décorations (étage non identifié avec certitude) ---
  { id: 'reception-emeraude-salle', source: `${DIVERS}/IMG-20261207-WA0036.jpg`, space: null, gallery: ['decorations'], altKey: 'receptionEmeraudeSalle' },
  { id: 'reception-emeraude-table', source: `${DIVERS}/IMG-20261207-WA0060.jpg`, space: null, gallery: ['decorations'], altKey: 'receptionEmeraudeTable' },
  { id: 'reception-emeraude-fleurs', source: `${DIVERS}/IMG-20261207-WA0052.jpg`, space: null, gallery: ['decorations'], altKey: 'receptionEmeraudeFleurs' },
  { id: 'reception-buffet', source: `${DIVERS}/IMG-20261207-WA0014.jpg`, crop: NO_CAMERA_MARK, space: null, gallery: ['decorations'], altKey: 'receptionBuffet' },
  { id: 'reception-coeurs', source: `${DIVERS}/IMG-20261207-WA0027.jpg`, crop: [0, 0.17, 1, 1], space: null, gallery: ['decorations'], altKey: 'receptionCoeurs' },
  { id: 'reception-coeurs-table', source: `${DIVERS}/IMG-20261207-WA0024.jpg`, crop: [0, 0.19, 0.9, 1], space: null, gallery: ['decorations'], altKey: 'receptionCoeursTable' },
  { id: 'deco-blanc-or', source: `${ORIG}/preview (5).webp`, space: null, gallery: ['decorations'], altKey: 'decoBlancOr' },
  { id: 'deco-bleu-blanc', source: `${ORIG}/preview (2).webp`, space: null, gallery: ['decorations'], altKey: 'decoBleuBlanc' },
  { id: 'deco-rose-bleu-ciel', source: `${ORIG}/preview (3).webp`, space: null, gallery: ['decorations'], altKey: 'decoRoseBleuCiel' },
  { id: 'deco-argent-or', source: `${ORIG}/preview (4).webp`, space: null, gallery: ['decorations'], altKey: 'decoArgentOr' },
];

/** Catégories de la galerie, dans l'ordre d'affichage des filtres. */
const GALLERY_CATEGORIES = ['ground', 'first', 'decorations', 'family', 'building'];

/** Identité visuelle (logo détouré, sans les anciens numéros de l'original). */
const BRAND = {
  logo: { id: 'logo', source: 'assets/brand/elim-logo-transparent.png' },
  // Marque seule (sans « Salle des fêtes · Cotonou ») pour l'en-tête.
  logoMark: { id: 'logo-mark', source: 'assets/brand/elim-logo-transparent.png', crop: [0, 0, 1, 0.755] },
};

/** Image de partage (Open Graph), 1200 × 630. */
const OG_IMAGE = { id: 'og-elim', source: `${BAT}/IMG-20261203-WA6554.jpg`, width: 1200, height: 630 };

function getPhoto(id) {
  return PHOTOS.find((p) => p.id === id) || null;
}

function galleryPhotos(category) {
  return PHOTOS.filter((p) => p.gallery.length && (!category || p.gallery.includes(category)));
}

function isGalleryCategory(value) {
  return GALLERY_CATEGORIES.includes(value);
}

module.exports = { PHOTOS, GALLERY_CATEGORIES, BRAND, OG_IMAGE, getPhoto, galleryPhotos, isGalleryCategory };
