'use strict';

/**
 * Coordonnées officielles d'ELIM Salle des Fêtes — source unique.
 * Toute page, tout lien d'appel, tout lien WhatsApp et les données
 * structurées lisent ces valeurs : ne jamais recopier un numéro ailleurs.
 */

function phone(display) {
  const digits = display.replace(/[^0-9]/g, '');
  // Espaces insécables : le numéro ne se coupe jamais en fin de ligne.
  return { display: display.replace(/ /g, '\u00a0'), tel: `+${digits}`, digits };
}

const PHONES = {
  primary: phone('+229 01 92 08 65 48'),
  secondary: phone('+229 01 67 67 46 81'),
};

const GOOGLE = {
  placeId: 'ChIJlbQD-d6qPBAR9O0FbgzPdWQ',
  query: 'Elim - Salle Des Fêtes, Cotonou',
  plusCode: '9F6H+W2 Cotonou',
  lat: 6.362309,
  lng: 2.4775541,
};
// Fiche Google : la note et le nombre d'avis s'affichent en direct dans la carte intégrée,
// jamais recopiés dans le site (ils changeraient sans que la page suive).
GOOGLE.placeUrl = `https://www.google.com/maps/place/?q=place_id:${GOOGLE.placeId}`;
GOOGLE.reviewUrl = `https://search.google.com/local/writereview?placeid=${GOOGLE.placeId}`;
GOOGLE.reviewsUrl = `https://search.google.com/local/reviews?placeid=${GOOGLE.placeId}`;
GOOGLE.embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(GOOGLE.query)}&ll=${GOOGLE.lat},${GOOGLE.lng}&z=16&output=embed`;

const BUSINESS = {
  name: 'ELIM Salle des Fêtes',
  phones: PHONES,
  // Destinataire des messages WhatsApp (liens directs, formulaire, simulateur,
  // visites, bulle d'aide). Choix de l'établissement (déc. 2026) : le 01 67 67 46 81
  // reçoit les commandes ; le 01 92 08 65 48 reste joignable par téléphone.
  whatsapp: PHONES.secondary.digits,
  whatsappDisplay: PHONES.secondary.display,
  email: 'elimsalles@gmail.com',
  // Interlocuteur nommé : à compléter par l'établissement (masqué tant que name vaut null).
  contactPerson: { name: null, role: null },
  facebook: 'https://www.facebook.com/elimsalles',
  address: {
    street: 'Rue SOBETEX, avant-dernière rue avant la plage',
    locality: 'Cotonou',
    country: 'BJ',
  },
  // Fiche Google « Elim - Salle Des Fêtes » (adresse Google : Rue 1140A, plus code 9F6H+W2).
  google: GOOGLE,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(GOOGLE.query)}&query_place_id=${GOOGLE.placeId}`,
};

function whatsappUrl(text) {
  const base = `https://wa.me/${BUSINESS.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

module.exports = { BUSINESS, whatsappUrl };
