'use strict';

const express = require('express');
const config = require('../config');
const i18n = require('../i18n');
const media = require('../media');
const catalog = require('../catalog');
const { eventCards } = require('../events');
const structuredData = require('../structuredData');
const kit = require('../siteKit');
const { brochure } = require('../brochure');
const { BUSINESS } = require('../business');

const router = express.Router();

// Pages : slug d'URL → vue et clé de contenu. Les slugs historiques sont conservés.
const PAGES = {
  '': { view: 'home', key: 'home' },
  venue: { view: 'venue', key: 'venue' },
  events: { view: 'events', key: 'events' },
  decorations: { view: 'decorations', key: 'decorations' },
  gallery: { view: 'gallery', key: 'gallery' },
  about: { view: 'about', key: 'about' },
  contact: { view: 'contact', key: 'contact' },
  legal: { view: 'legal', key: 'legal' },
  privacy: { view: 'privacy', key: 'privacy' },
};

// Alias lisibles → slug canonique.
const ALIASES = { catalogue: 'venue' };

function buildAlternates(pagePath) {
  const alternates = i18n.SUPPORTED.map((code) => ({ lang: code, href: `${config.siteUrl}/${code}/${pagePath}` }));
  alternates.push({ lang: 'x-default', href: `${config.siteUrl}/${i18n.DEFAULT_LANG}/${pagePath}` });
  return alternates;
}

function resolveLang(req, res, next) {
  const { lang } = req.params;
  if (!i18n.isSupported(lang)) return next();
  req.lang = lang;
  req.t = i18n.createTranslator(lang);
  next();
}

// Redirections de commodité (sans préfixe de langue).
for (const slug of [...Object.keys(PAGES).filter(Boolean), 'booking']) {
  router.get(`/${slug}`, (req, res) => res.redirect(301, `/${i18n.DEFAULT_LANG}/${slug}`));
}

router.get('/:lang', (req, res, next) => {
  // Le routage non strict fait aussi correspondre « /fr/ » : seule « /fr » est redirigée.
  if (!i18n.isSupported(req.params.lang) || req.path.endsWith('/')) return next();
  res.redirect(301, `/${req.params.lang}/`);
});

router.get('/:lang/', resolveLang, (req, res) => renderPage(req, res, ''));

// Planifier une visite : le formulaire (sans JavaScript aussi) arrive ici, puis
// WhatsApp s'ouvre avec le jour et le moment choisis.
router.get('/:lang/visit', resolveLang, (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.redirect(303, kit.visitUrl(req.t, req.lang, req.query));
});

// Brochure PDF générée à partir des données du site.
router.get('/:lang/brochure.pdf', resolveLang, async (req, res, next) => {
  try {
    const pdf = await brochure(req.t, req.lang);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="ELIM-salle-des-fetes-${req.lang}.pdf"`,
      'Cache-Control': 'public, max-age=3600',
    });
    res.send(pdf);
  } catch (err) {
    next(err);
  }
});

router.get('/:lang/:page', resolveLang, (req, res, next) => {
  const { page } = req.params;
  if (ALIASES[page]) return res.redirect(301, `/${req.lang}/${ALIASES[page]}`);
  if (!Object.prototype.hasOwnProperty.call(PAGES, page) || page === '') return next();
  return renderPage(req, res, page);
});

function catalogueData(t, lang) {
  return catalog.SPACES.map((space) => ({
    ...space,
    name: t(`venue.spaces.${space.id}.name`),
    photoAlt: space.photo ? media.getPhoto(space.photo).altKey : null,
    photos: space.photos.map((id) => media.getPhoto(id)).filter(Boolean),
    capacityLabel: catalog.capacityLabel(space),
    startingPrice: catalog.formatAmount(catalog.startingPrice(space), lang),
    startingPriceEur: catalog.formatEur(catalog.startingPrice(space), lang),
    // Fiche technique : seules les valeurs renseignées sont transmises à la vue.
    sheetRows: [
      space.sheet.area ? { key: 'area', value: space.sheet.area } : null,
      ...['banquet', 'cocktail', 'theatre'].map((k) => (space.sheet.layouts[k] ? { key: k, value: space.sheet.layouts[k] } : null)),
    ].filter(Boolean),
    formulas: space.formulas.map((f) => ({ ...f, priceLabel: catalog.formatAmount(f.price, lang) })),
    // Prestations proposées par au moins une formule, et par toutes les formules.
    anyInclusions: catalog.INCLUSIONS.filter((k) => space.formulas.some((f) => f.inclusions.includes(k))),
    allInclusions: catalog.INCLUSIONS.filter((k) => space.formulas.every((f) => f.inclusions.includes(k))),
  }));
}

function renderPage(req, res, slug) {
  const { lang, t } = req;
  const page = PAGES[slug];
  const pagePath = slug;
  const data = {
    t,
    lang,
    page: page.key,
    meta: {
      title: t(`${page.key}.metaTitle`),
      description: t(`${page.key}.metaDescription`),
      canonical: `${config.siteUrl}/${lang}/${pagePath}`,
      alternates: buildAlternates(pagePath),
    },
  };

  if (page.key === 'home' || page.key === 'venue' || page.key === 'about') {
    data.spaces = catalogueData(t, lang);
    data.conditions = {
      hours: catalog.CONDITIONS.standardHours,
      extraHour: catalog.formatAmount(catalog.CONDITIONS.extraHourPrice, lang),
    };
    data.inclusionKeys = catalog.INCLUSIONS;
  }

  // Données structurées de l'établissement : accueil et contact, identiques dans les quatre langues.
  if (page.key === 'home' || page.key === 'contact') {
    data.jsonLd = structuredData.venueGraph(t('meta.defaultDescription'));
  }

  if (page.key === 'home') {
    data.faq = kit.faq(t, lang);
    data.eventOptions = kit.eventOptions(t);
    data.simulator = kit.simulatorData(t, lang);
    data.testimonials = kit.testimonialsData(t);
    data.today = new Date().toISOString().slice(0, 10);
    data.simQuery = {
      event: typeof req.query.event === 'string' ? req.query.event : '',
      guests: typeof req.query.guests === 'string' ? req.query.guests : '',
      date: typeof req.query.date === 'string' ? req.query.date : '',
    };
    // Repli sans JavaScript : le simulateur soumet ses réponses en GET sur l'accueil.
    data.estimate = data.simQuery.guests ? kit.estimate(t, lang, data.simQuery) : null;
    if (data.simQuery.guests) data.meta.noindex = true;
  }

  if (page.key === 'contact') {
    data.contactPerson = BUSINESS.contactPerson.name ? BUSINESS.contactPerson : null;
  }

  if (page.key === 'venue') {
    data.equipment = catalog.EQUIPMENT.filter((e) => Number.isFinite(e.count));
  }

  if (page.key === 'home' || page.key === 'events') {
    data.events = eventCards(t, lang);
  }

  if (page.key === 'gallery') {
    const requested = typeof req.query.cat === 'string' ? req.query.cat : '';
    const active = media.isGalleryCategory(requested) ? requested : 'all';
    data.galleryCategories = media.GALLERY_CATEGORIES.map((id) => ({ id, count: media.galleryPhotos(id).length }))
      .filter((c) => c.count > 0);
    data.galleryPhotos = media.galleryPhotos();
    data.activeCategory = active;
  }

  res.render(`pages/${page.view}`, data);
}

module.exports = router;
module.exports.PAGE_SLUGS = [...Object.keys(PAGES), 'booking'];
