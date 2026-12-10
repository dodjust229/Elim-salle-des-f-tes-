'use strict';

/**
 * Données structurées Schema.org (JSON-LD) — source unique.
 *
 * Le même graphe est publié dans les quatre langues : seule la description
 * suit la langue de la page. Nom, adresse et site officiel sont ceux fournis
 * par l'établissement ; les autres valeurs (téléphone, e-mail, Facebook,
 * photos, capacité, tarifs) proviennent des données déjà publiées sur le site.
 */

const config = require('./config');
const catalog = require('./catalog');
const images = require('./images');
const { BUSINESS } = require('./business');

const OFFICIAL = {
  name: 'Elim salle des fêtes',
  streetAddress: 'Rue 1140A',
  addressLocality: 'Cotonou',
  addressCountry: 'BJ',
  homeLang: 'fr',
};

const LANGS = ['fr', 'en', 'de', 'es'];

function absolute(path) {
  return `${config.siteUrl}${path}`;
}

function priceRange() {
  const prices = catalog.SPACES.flatMap((s) => s.formulas.map((f) => f.price));
  // Format unique pour les quatre langues : les données restent identiques.
  return `${catalog.formatAmount(Math.min(...prices), 'fr')} – ${catalog.formatAmount(Math.max(...prices), 'fr')}`;
}

function venueGraph(description) {
  const venueId = absolute('/#venue');
  const imageList = [images.og && images.og.url, images.src('batiment-facade'), images.src('rdc-salle'), images.src('etage-perspective')]
    .filter(Boolean)
    .map(absolute);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['EventVenue', 'LocalBusiness'],
        '@id': venueId,
        name: OFFICIAL.name,
        description,
        url: absolute(`/${OFFICIAL.homeLang}/`),
        image: [...new Set(imageList)],
        logo: absolute('/images/logo-480.png'),
        telephone: BUSINESS.phones.primary.tel,
        email: BUSINESS.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: OFFICIAL.streetAddress,
          addressLocality: OFFICIAL.addressLocality,
          addressCountry: OFFICIAL.addressCountry,
        },
        maximumAttendeeCapacity: Math.max(...catalog.SPACES.map((s) => s.capacity.max)),
        priceRange: priceRange(),
        sameAs: [BUSINESS.facebook],
      },
      {
        '@type': 'WebSite',
        '@id': absolute('/#website'),
        name: OFFICIAL.name,
        url: absolute(`/${OFFICIAL.homeLang}/`),
        inLanguage: LANGS,
        publisher: { '@id': venueId },
      },
    ],
  };
}

module.exports = { OFFICIAL, venueGraph };
