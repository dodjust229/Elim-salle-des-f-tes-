'use strict';

const express = require('express');
const config = require('../config');
const i18n = require('../i18n');
const { getAvailableItems } = require('../gallery');

const router = express.Router();

// Pages statiques : slug → clé de contenu
const PAGES = {
  '': { view: 'home', key: 'home', path: '' },
  venue: { view: 'venue', key: 'venue', path: 'venue' },
  events: { view: 'events', key: 'events', path: 'events' },
  decorations: { view: 'decorations', key: 'decorations', path: 'decorations' },
  gallery: { view: 'gallery', key: 'gallery', path: 'gallery' },
  booking: { view: 'booking', key: 'booking', path: 'booking' },
  contact: { view: 'contact', key: 'contact', path: 'contact' },
  legal: { view: 'legal', key: 'legal', path: 'legal' },
  privacy: { view: 'privacy', key: 'privacy', path: 'privacy' },
};

/**
 * Construit les alternates hreflang pour une page donnée.
 */
function buildAlternates(lang, pagePath) {
  const alternates = i18n.SUPPORTED.map((code) => ({
    lang: code,
    href: `${config.siteUrl}/${code}/${pagePath}`.replace(/\/$/, '/'),
  }));
  alternates.push({
    lang: 'x-default',
    href: `${config.siteUrl}/${i18n.DEFAULT_LANG}/${pagePath}`.replace(/\/$/, '/'),
  });
  return alternates;
}

/**
 * Middleware : résout la langue depuis le préfixe d'URL.
 */
function resolveLang(req, res, next) {
  const lang = req.params.lang;
  if (!i18n.isSupported(lang)) {
    return res.redirect(302, `/${i18n.DEFAULT_LANG}/${req.params[0] || ''}`);
  }
  req.lang = lang;
  req.t = i18n.createTranslator(lang);
  res.locals.lang = lang;
  res.locals.t = req.t;
  next();
}

// Redirections de commodité (sans préfixe) vers le français
router.get('/venue', (req, res) => res.redirect(301, '/fr/venue'));
router.get('/events', (req, res) => res.redirect(301, '/fr/events'));
router.get('/decorations', (req, res) => res.redirect(301, '/fr/decorations'));
router.get('/gallery', (req, res) => res.redirect(301, '/fr/gallery'));
router.get('/booking', (req, res) => res.redirect(301, '/fr/booking'));
router.get('/contact', (req, res) => res.redirect(301, '/fr/contact'));
router.get('/legal', (req, res) => res.redirect(301, '/fr/legal'));
router.get('/privacy', (req, res) => res.redirect(301, '/fr/privacy'));

// Route principale : /:lang/ et /:lang/:page
router.get('/:lang/', resolveLang, (req, res) => {
  renderPage(req, res, PAGES['']);
});

router.get('/:lang/:page', resolveLang, (req, res, next) => {
  const page = PAGES[req.params.page];
  if (!page) return next();
  renderPage(req, res, page);
});

function renderPage(req, res, page) {
  const { lang, t } = req;
  const pagePath = page.path ? `${page.path}/` : '';
  const canonical = `${config.siteUrl}/${lang}/${pagePath}`.replace(/\/$/, '/');

  const meta = {
    title: t(`${page.key}.metaTitle`),
    description: t(`${page.key}.metaDescription`),
    canonical,
    alternates: buildAlternates(lang, pagePath),
    ogImage: `${config.siteUrl}/venue-images/preview%20(6).webp`,
  };

  const data = {
    t,
    lang,
    page: page.key,
    meta,
    galleryItems: page.key === 'gallery' ? getAvailableItems() : [],
    eventTypes: [
      'wedding',
      'birthday',
      'baptism',
      'gala',
      'conference',
      'corporate',
      'other',
    ],
    today: new Date().toISOString().slice(0, 10),
  };

  res.render(`pages/${page.view}`, data);
}

module.exports = router;
