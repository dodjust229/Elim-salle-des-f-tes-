'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config');

/**
 * Limitation de débit globale des pages (les fichiers statiques sont servis
 * avant ce middleware). Les opérateurs mobiles partagent souvent une même
 * adresse IP entre de nombreux abonnés : la limite reste donc large.
 */
const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Trop de requêtes. Merci de réessayer dans quelques minutes.',
});

/**
 * Limitation de débit renforcée sur la soumission du formulaire.
 */
const formLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.formMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Trop de demandes envoyées. Merci de réessayer plus tard ou de nous appeler.',
});

module.exports = { globalLimiter, formLimiter };
