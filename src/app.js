'use strict';

const express = require('express');
const path = require('path');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const config = require('./config');
const i18n = require('./i18n');
const images = require('./images');
const { securityHeaders, permissionsPolicy } = require('./middleware/security');
const { csrfProtection } = require('./middleware/csrf');
const { globalLimiter } = require('./middleware/rateLimit');
const pagesRouter = require('./routes/pages');
const bookingRouter = require('./routes/booking');
const seoRouter = require('./routes/seo');

function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);

  app.set('view engine', 'ejs');
  app.set('views', config.paths.views);

  // Sécurité
  app.use(securityHeaders());
  app.use(permissionsPolicy);

  // Compression
  app.use(compression());

  // Corps de requête (limité)
  app.use(express.urlencoded({ extended: false, limit: '32kb' }));
  app.use(express.json({ limit: '32kb' }));
  app.use(cookieParser());

  // Fichiers statiques (cache long pour les assets versionnés)
  app.use('/venue-images', express.static(path.join(config.paths.root, 'assets', 'originals'), { maxAge: config.isProd ? '30d' : 0 }));
  app.use(
    '/assets',
    express.static(path.join(config.paths.public, 'css'), { maxAge: config.isProd ? '7d' : 0 })
  );
  app.use(
    '/assets',
    express.static(path.join(config.paths.public, 'js'), { maxAge: config.isProd ? '7d' : 0 })
  );
  app.use(
    '/images',
    express.static(path.join(config.paths.public, 'images'), {
      maxAge: config.isProd ? '30d' : 0,
      setHeaders: (res, filePath) => {
        // Certaines versions d'Express ne connaissent pas encore le type AVIF.
        if (filePath.endsWith('.avif')) res.setHeader('Content-Type', 'image/avif');
        else if (filePath.endsWith('.webp')) res.setHeader('Content-Type', 'image/webp');
      },
    })
  );
  app.use(
    '/fonts',
    express.static(path.join(config.paths.public, 'fonts'), { maxAge: config.isProd ? '30d' : 0 })
  );
  app.use('/favicon.svg', express.static(path.join(config.paths.public, 'favicon.svg')));

  // Limitation de débit globale
  app.use(globalLimiter);

  // CSRF (jeton disponible partout, vérifié sur les mutations)
  app.use(csrfProtection);

  // Locals communs à toutes les vues
  app.use((req, res, next) => {
    res.locals.siteUrl = config.siteUrl;
    res.locals.currentYear = new Date().getFullYear();
    res.locals.supportedLangs = i18n.SUPPORTED;
    res.locals.dictionaries = i18n.dictionaries;
    res.locals.img = images.picture;
    res.locals.imgSrc = images.src;
    res.locals.hasImage = images.has;
    next();
  });

  // Redirection racine → langue par défaut
  app.get('/', (req, res) => {
    const lang = i18n.detectFromHeader(req.get('accept-language'));
    res.redirect(302, `/${lang}/`);
  });

  // Routes
  app.use(seoRouter);
  app.use(bookingRouter);
  app.use(pagesRouter);

  // 404
  app.use((req, res) => {
    const lang = req.lang || i18n.DEFAULT_LANG;
    const t = i18n.createTranslator(lang);
    res.status(404).render('pages/404', {
      t,
      lang,
      page: '404',
      meta: {
        title: t('notFound.metaTitle'),
        description: t('notFound.metaDescription'),
        canonical: `${config.siteUrl}/${lang}/404`,
        noindex: true,
      },
    });
  });

  // Gestionnaire d'erreurs
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const lang = req.lang || i18n.DEFAULT_LANG;
    const t = i18n.createTranslator(lang);
    const status = err.status || 500;

    if (status >= 500) {
      console.error('[error]', err.message);
    }

    if (req.accepts('html')) {
      res.status(status).render('pages/error', {
        t,
        lang,
        page: 'error',
        status,
        meta: {
          title: t('notFound.metaTitle'),
          description: t('notFound.metaDescription'),
          canonical: `${config.siteUrl}/${lang}/`,
          noindex: true,
        },
      });
    } else {
      res.status(status).json({ error: status === 403 ? 'FORBIDDEN' : 'SERVER_ERROR' });
    }
  });

  return app;
}

module.exports = { createApp };
