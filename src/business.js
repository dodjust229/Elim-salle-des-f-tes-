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

const BUSINESS = {
  name: 'ELIM Salle des Fêtes',
  phones: PHONES,
  // Destinataire des messages WhatsApp (liens directs et formulaire de demande).
  whatsapp: PHONES.primary.digits,
  email: 'elimsalles@gmail.com',
  facebook: 'https://www.facebook.com/elimsalles',
  address: {
    street: 'Rue SOBETEX, avant-dernière rue avant la plage',
    locality: 'Cotonou',
    country: 'BJ',
  },
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('ELIM Salle des Fêtes, rue SOBETEX, Cotonou, Bénin')}`,
};

function whatsappUrl(text) {
  const base = `https://wa.me/${BUSINESS.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

module.exports = { BUSINESS, whatsappUrl };
