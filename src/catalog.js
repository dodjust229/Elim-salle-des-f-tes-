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

// Fiche technique : valeurs à fournir par l'établissement. Tant qu'une valeur vaut
// null, elle n'apparaît nulle part sur le site (aucune estimation n'est affichée).
//   area      surface en m²
//   layouts   capacité par disposition : banquet (tables rondes), cocktail (debout),
//             theatre (rangées de chaises)
function sheet() {
  return { area: null, layouts: { banquet: null, cocktail: null, theatre: null } };
}

const SPACES = [
  {
    id: 'ground',
    photo: 'rdc-salle',
    photos: ['rdc-perspective', 'rdc-table-noir-or', 'rdc-table-marine'],
    capacity: { min: 200, max: 200 },
    airConditioned: true,
    outdoor: false,
    sheet: sheet(),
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
    sheet: sheet(),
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
    sheet: sheet(),
    formulas: [{ id: 'single', price: 300000, inclusions: ['linens'] }],
  },
];

// Conditions communes figurant sur la grille tarifaire.
const CONDITIONS = { standardHours: 7, extraHourPrice: 50000 };

// Équipements en chiffres : à compléter par l'établissement (null = non affiché).
// Les clés renvoient à locales/*.json → equipment.items.
const EQUIPMENT = [
  { id: 'chairs', count: null },
  { id: 'tables', count: null },
  { id: 'speakers', count: null },
  { id: 'airConditioners', count: null },
];

// Parité fixe du franc CFA (UEMOA) : 1 € = 655,957 FCFA.
const EUR_RATE = 655.957;
const EUR_LOCALES = { fr: 'fr-FR', en: 'en-IE', de: 'de-DE', es: 'es-ES' };

function formatEur(amount, lang) {
  return new Intl.NumberFormat(EUR_LOCALES[lang] || 'fr-FR', {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
  }).format(Math.round(amount / EUR_RATE));
}

/** Espaces pouvant accueillir `guests` invités, du plus petit au plus grand. */
function spacesFor(guests) {
  const n = Number(guests);
  if (!Number.isFinite(n) || n <= 0) return [];
  return SPACES.filter((s) => s.capacity.max >= n).sort((a, b) => a.capacity.max - b.capacity.max || startingPrice(a) - startingPrice(b));
}

function maxCapacity() {
  return Math.max(...SPACES.map((s) => s.capacity.max));
}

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

module.exports = {
  SPACES, SPACE_IDS, INCLUSIONS, CONDITIONS, EQUIPMENT, CURRENCY, EUR_RATE,
  formatAmount, formatEur, startingPrice, capacityLabel, getSpace, spacesFor, maxCapacity,
};
