'use strict';

const rateLimit = require('express-rate-limit');
const config = require('../config');

/**
 * Limitation de débit globale (toutes les routes).
 */
const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'RATE_LIMIT' },
  // Ne pas compter les fichiers statiques
  skip: (req) => req.path.startsWith('/assets') || req.path.startsWith('/images'),
});

/**
 * Limitation de débit renforcée sur la soumission du formulaire.
 */
const formLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.formMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'RATE_LIMIT' },
  keyGenerator: (req) => req.ip,
});

module.exports = { globalLimiter, formLimiter };
