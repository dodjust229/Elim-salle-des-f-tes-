'use strict';

/**
 * Source unique des données commerciales d'ELIM Salle des Fêtes.
 * Les prix provisoires (provisional: true) sont centralisés ici pour pouvoir
 * être ajustés facilement après confirmation par l'établissement.
 */

const COMMON_CONDITIONS = {
  currency: 'FCFA',
  standardDurationHours: 7,
  extraHourPrice: 50000,
};

const SPACES = [
  {
    id: 'ground-floor',
    key: 'groundFloor',
    capacityMin: 200,
    capacityMax: 200,
    capacityDisplay: '200',
    climateControl: 'to_confirm', // Climatisation du rez-de-chaussée à confirmer
    outdoor: false,
    startingPrice: 500000,
    photosStatus: 'unassigned', // Ne pas attribuer de photo incertaine à un étage précis
    options: [
      {
        id: 'rdc-opt-1',
        key: 'option1',
        price: 550000,
        provisional: false,
        includedKeys: ['linensAndChairs', 'plates', 'cutlery', 'lighting', 'fullSound'],
      },
      {
        id: 'rdc-opt-2',
        key: 'option2',
        price: 500000,
        provisional: true, // Tarif provisoire à confirmer
        includedKeys: ['linensAndChairs', 'fullSound'],
      },
    ],
  },
  {
    id: 'first-floor',
    key: 'firstFloor',
    capacityMin: 150,
    capacityMax: 150,
    capacityDisplay: '150',
    climateControl: 'included', // Espace climatisé
    outdoor: false,
    startingPrice: 400000,
    photosStatus: 'unassigned',
    options: [
      {
        id: 'etage1-opt-1',
        key: 'option1',
        price: 450000,
        provisional: false,
        includedKeys: ['linensAndChairs', 'sound', 'lighting', 'plates', 'cutlery'],
      },
      {
        id: 'etage1-opt-2',
        key: 'option2',
        price: 400000,
        provisional: true, // Tarif provisoire à confirmer
        includedKeys: ['linensAndChairs', 'fullSound'],
      },
    ],
  },
  {
    id: 'esplanade',
    key: 'esplanade',
    capacityMin: 200,
    capacityMax: 300,
    capacityDisplay: '200 – 300',
    climateControl: 'outdoor', // Espace extérieur
    outdoor: true,
    startingPrice: 300000,
    photosStatus: 'coming_soon', // Aucune photographie disponible : "Photos à venir"
    options: [
      {
        id: 'esplanade-unique',
        key: 'unique',
        price: 300000,
        provisional: false,
        // Uniquement nappes et housses de chaises (pas de sonorisation ni d'éclairage)
        includedKeys: ['linensAndChairs'],
      },
    ],
  },
];

const SPACE_IDS = SPACES.map((s) => s.id);

const ALL_OPTIONS = SPACES.flatMap((space) =>
  space.options.map((opt) => ({
    ...opt,
    spaceId: space.id,
    spaceKey: space.key,
  }))
);

const OPTION_IDS = ALL_OPTIONS.map((o) => o.id);

function formatPrice(amount, lang = 'fr') {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '';
  const sep = lang === 'en' ? ',' : '\u202f';
  const formatted = String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return `${formatted} ${COMMON_CONDITIONS.currency}`;
}

function getSpaceById(spaceId) {
  return SPACES.find((s) => s.id === spaceId) || null;
}

function getOptionById(optionId) {
  return ALL_OPTIONS.find((o) => o.id === optionId) || null;
}

module.exports = {
  COMMON_CONDITIONS,
  SPACES,
  SPACE_IDS,
  ALL_OPTIONS,
  OPTION_IDS,
  formatPrice,
  getSpaceById,
  getOptionById,
};
