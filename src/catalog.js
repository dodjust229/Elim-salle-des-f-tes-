'use strict';

/**
 * Catalogue commercial des espaces — source unique des capacités, formules
 * et tarifs de départ (grille tarifaire ELIM, version annotée de décembre 2026).
 *
 * Les montants sont des tarifs « à partir de » : les modalités restent
 * discutées selon l'événement. Modifier un prix ici le met à jour sur
 * l'ensemble du site (cartes, tableau comparatif, données structurées).
 */

const CURRENCY = 'FCFA';

// Clés des prestations (libellés dans locales/*.json → catalogue.inclusions).
const INCLUSIONS = ['linens', 'sound', 'lighting', 'tableware'];

const SPACES = [
  {
    id: 'ground',
    photo: 'rdc-salle',
    photos: ['rdc-perspective', 'rdc-table-noir-or', 'rdc-table-marine'],
    capacity: { min: 200, max: 200 },
    airConditioned: true,
    outdoor: false,
    formulas: [
      { id: 'essential', price: 500000, inclusions: ['linens', 'sound'] },
      { id: 'complete', price: 550000, inclusions: ['linens', 'sound', 'lighting', 'tableware'] },
    ],
  },
  {
    id: 'first',
    photo: 'etage-perspective',
    photos: ['etage-salle', 'etage-table-charite', 'etage-communion'],
    capacity: { min: 150, max: 150 },
    airConditioned: true,
    outdoor: false,
    formulas: [
      { id: 'essential', price: 400000, inclusions: ['linens', 'sound'] },
      { id: 'complete', price: 450000, inclusions: ['linens', 'sound', 'lighting', 'tableware'] },
    ],
  },
  {
    id: 'esplanade',
    photo: null, // Aucune photographie de l'esplanade fournie : pas d'illustration de substitution.
    photos: [],
    capacity: { min: 200, max: 300 },
    airConditioned: false,
    outdoor: true,
    formulas: [{ id: 'single', price: 300000, inclusions: ['linens'] }],
  },
];

// Conditions communes figurant sur la grille tarifaire.
const CONDITIONS = { standardHours: 7, extraHourPrice: 50000 };

const SPACE_IDS = SPACES.map((s) => s.id);

const LOCALES = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES' };

function formatAmount(amount, lang) {
  const n = new Intl.NumberFormat(LOCALES[lang] || 'fr-FR', { maximumFractionDigits: 0 }).format(amount);
  // Espace insécable entre le montant et la devise.
  return `${n} ${CURRENCY}`;
}

function startingPrice(space) {
  return Math.min(...space.formulas.map((f) => f.price));
}

function capacityLabel(space) {
  const { min, max } = space.capacity;
  return min === max ? String(max) : `${min}–${max}`;
}

function getSpace(id) {
  return SPACES.find((s) => s.id === id) || null;
}

module.exports = { SPACES, SPACE_IDS, INCLUSIONS, CONDITIONS, CURRENCY, formatAmount, startingPrice, capacityLabel, getSpace };
