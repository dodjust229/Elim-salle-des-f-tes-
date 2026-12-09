'use strict';

/**
 * Cartes événementielles. L'ordre suit locales/*.json → events.items.
 * `gallery` : catégorie de la galerie montrant ce type d'événement, seulement
 * si des photographies réelles existent (sinon la carte ouvre la galerie
 * complète, jamais un filtre vide).
 */

const { galleryPhotos } = require('./media');

const EVENTS = [
  { key: 'wedding', gallery: null },
  { key: 'birthday', gallery: null },
  { key: 'baptism', gallery: 'family' },
  { key: 'gala', gallery: null },
  { key: 'conference', gallery: null },
  { key: 'corporate', gallery: null },
];

/** Associe chaque carte à son texte traduit et à sa destination réelle. */
function eventCards(t, lang) {
  const items = t('events.items');
  return EVENTS.map((ev, i) => {
    const category = ev.gallery && galleryPhotos(ev.gallery).length ? ev.gallery : null;
    return {
      key: ev.key,
      title: items[i].title,
      text: items[i].text,
      category,
      href: category ? `/${lang}/gallery?cat=${category}` : `/${lang}/gallery`,
    };
  });
}

module.exports = { EVENTS, eventCards };
