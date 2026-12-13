'use strict';

const express = require('express');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const config = require('./config');
const i18n = require('./i18n');
const siteKit = require('./siteKit');
const images = require('./images');
const { BUSINESS, whatsappUrl } = require('./business');
const { securityHeaders, permissionsPolicy } = require('./middleware/security');
const { csrfProtection } = require('./middleware/csrf');
const { globalLimiter } = require('./middleware/rateLimit');
const pagesRouter = require('./routes/pages');
const bookingRouter = require('./routes/booking');
const seoRouter = require('./routes/seo');

// Version des feuilles de style et scripts : empreinte du contenu, recalculée au démarrage.
function assetVersion() {
  const hash = crypto.createHash('sha1');
  for (const dir of ['css', 'js']) {
    const full = path.join(config.paths.public, dir);
    for (const file of fs.readdirSync(full).sort()) hash.update(fs.readFileSync(path.join(full, file)));
  }
  return hash.digest('hex').slice(0, 10);
}

function staticOptions(maxAge) {
  return { maxAge: config.isProd ? maxAge : 0, index: false, fallthrough: true };
}

function createApp() {
  const app = express();
  const version = assetVersion();

  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);

  app.set('view engine', 'ejs');
  app.set('views', config.paths.views);

  app.use(securityHeaders());
  app.use(permissionsPolicy);
  app.use(compression());

  // Fichiers statiques (servis avant la limitation de débit et le CSRF).
  app.use('/assets', express.static(path.join(config.paths.public, 'css'), staticOptions('30d')));
  app.use('/assets', express.static(path.join(config.paths.public, 'js'), staticOptions('30d')));
  app.use('/images', express.static(path.join(config.paths.public, 'images'), staticOptions('7d')));
  app.use('/fonts', express.static(path.join(config.paths.public, 'fonts'), { ...staticOptions('365d'), immutable: config.isProd }));
  app.get('/favicon.svg', (req, res) => res.sendFile(path.join(config.paths.public, 'favicon.svg'), { maxAge: config.isProd ? '30d' : 0 }));
  app.get('/favicon.ico', (req, res) => res.redirect(301, '/favicon.svg'));

  // Corps de requête limités.
  app.use(express.urlencoded({ extended: false, limit: '16kb', parameterLimit: 30 }));
  app.use(cookieParser());

  app.use(globalLimiter);
  app.use(csrfProtection);

  // Variables communes à toutes les vues.
  app.use((req, res, next) => {
    res.locals.siteUrl = config.siteUrl;
    res.locals.currentYear = new Date().getFullYear();
    res.locals.supportedLangs = i18n.SUPPORTED;
    res.locals.dictionaries = i18n.dictionaries;
    res.locals.assetVersion = version;
    res.locals.business = BUSINESS;
    res.locals.whatsappUrl = whatsappUrl;
    res.locals.img = images.picture;
    res.locals.imgSrc = images.src;
    res.locals.hasImage = images.has;
    res.locals.logo = images.logo;
    res.locals.ogImage = images.og;
    // Chemin sans le préfixe de langue (sélecteur de langue de l'en-tête).
    const seg = req.path.split('/').filter(Boolean);
    res.locals.pathAfterLang = i18n.isSupported(seg[0]) ? seg.slice(1).join('/') : '';
    res.locals.assistantFor = siteKit.assistantData;
    res.locals.currentQuery = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    next();
  });

  app.get('/', (req, res) => {
    res.set('Vary', 'Accept-Language');
    res.redirect(302, `/${i18n.detectFromHeader(req.get('accept-language'))}/`);
  });

  app.use(seoRouter);
  app.use(bookingRouter);
  app.use(pagesRouter);

  function langOf(req) {
    if (req.lang) return req.lang;
    const first = req.path.split('/')[1];
    return i18n.isSupported(first) ? first : i18n.DEFAULT_LANG;
  }

  app.use((req, res) => {
    const lang = langOf(req);
    const t = i18n.createTranslator(lang);
    res.status(404).render('pages/404', {
      t,
      lang,
      page: '404',
      meta: { title: t('notFound.metaTitle'), description: t('notFound.metaDescription'), canonical: `${config.siteUrl}/${lang}/`, noindex: true },
    });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const lang = langOf(req);
    const t = i18n.createTranslator(lang);
    let status = Number(err.status || err.statusCode) || 500;
    if (status < 400 || status > 599) status = 500;
    if (status >= 500) console.error('[error]', req.method, req.path, err.message);
    else if (err.code === 'CSRF') console.warn('[csrf] jeton invalide', req.method, req.path);

    if (res.headersSent) return undefined;
    res.set('Cache-Control', 'no-store');
    return res.status(status).render('pages/error', {
      t,
      lang,
      page: 'error',
      status,
      reason: err.code === 'CSRF' ? 'csrf' : status >= 500 ? 'server' : 'request',
      meta: { title: t('errorPage.metaTitle'), description: t('notFound.metaDescription'), canonical: `${config.siteUrl}/${lang}/`, noindex: true },
    });
  });

  return app;
}

module.exports = { createApp };
